import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { MenuSchemaNamespace } from './menu.schema';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate } from 'src/_utils/schema.operation';
import { MenuLists, MenuUpdateParamsDto, MenuRemoveParamsDto } from './menu.interface';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Types as MongooseTypes } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';
import { TenantPlanTypeEnum, TenantSchemaNamespace } from 'src/tenant/tenant.schema';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

export const MenuCachePrefix = 'MENU';

@Injectable()
export class MenuService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    @InjectModel(MenuSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly menuModel: Model<MenuSchemaNamespace.Data>,
    @Inject(CACHE_MANAGER)
    private cacheManager: CacheManager
  ) {}

  async insert(params: MenuSchemaNamespace.Meta): Promise<MenuSchemaNamespace.Data> {
    const insertData = await this.menuModel.insertOne(DBFactoryAdd<MenuSchemaNamespace.SchemaTypedef>(params));
    // this.recursionComputeMenuAndParentSession(insertData._id.toString());
    return insertData;
  }

  async update(params: MenuUpdateParamsDto & { updateUser: MongooseTypes.ObjectId }) {
    const updateData = await this.menuModel.findByIdAndUpdate(
      params._id,
      DBFactoryUpdate<MenuSchemaNamespace.SchemaTypedef>(params)
    );
    // if (updateData)
    //   this.recursionComputeMenuAndParentSession(updateData._id.toString());
    return updateData;
  }

  async remove(params: MenuRemoveParamsDto, user: UserSessionData) {
    const updateData = await this.menuModel.findByIdAndUpdate(
      params._id,
      DBFactoryRemove<MenuSchemaNamespace.SchemaTypedef>(params)
    );
    if (updateData) {
      try {
        this.recursionRemoveLeafNode(updateData._id.toString(), user);
        // this.recursionComputeMenuAndParentSession(updateData._id.toString());
      } catch (e) {
        this.logger.error('Delete subsequent operations error.');
      }
    }
    return updateData;
  }

  async recursionRemoveLeafNode(pid: string, user: UserSessionData) {
    return Promise.all(
      (await this.menuModel.find({ pid: pid })).map((item) =>
        this.remove(
          {
            _id: item._id,
          },
          user
        )
      )
    );
  }

  async recursionSearchMenuById(
    id: string,
    extraCondition?: Partial<MenuSchemaNamespace.Meta & SchemaNamespace.DefaultSchemaClass>
  ): Promise<MenuLists[]> {
    const items = await this.menuModel
      .find({ ...(extraCondition || {}), pid: id, deleteFlag: false })
      .sort({ index: 1, createtime: 1 });
    if (items.length) {
      return await Promise.all(
        items.map(async (item) => {
          const returnItme = item.toObject();
          return {
            ...returnItme,
            children: await this.recursionSearchMenuById(item._id.toString(), extraCondition),
          };
        })
      );
    } else {
      return [];
    }
  }

  sortMenuList = (a: MenuLists, b: MenuLists) => {
    if (a.index !== b.index) {
      return a.index - b.index;
    }
    return b.createtime - a.createtime;
  };

  /**
   * 递归去重菜单列表
   * 该函数通过递归的方式对菜单列表进行去重处理，同时合并具有相同ID的项的子列表
   *
   * @param targetItems 待处理的菜单列表数组
   * @returns 返回去重并合并子列表后的菜单列表数组
   */
  recursionDeduplication = (targetItems: MenuLists[]): MenuLists[] => {
    const seen = new Map<string, MenuLists>();
    targetItems.forEach((item) => {
      // 使用ID作为键值进行去重
      const key = item['_id'].toString();
      if (seen.has(key)) {
        // 如果已存在相同ID的项，则合并它们的子列表
        const original = seen.get(key);
        if (original) {
          seen.set(key, {
            ...original,
            children: this.recursionDeduplication([...original.children, ...item.children]),
          });
        }
      } else {
        // 如果是新ID，则将该项添加到已处理列表中
        seen.set(key, {
          ...item,
          children: this.recursionDeduplication(item.children),
        });
      }
    });
    // 将处理后的项转换为数组并排序后返回
    return Array.from(seen.values()).sort(this.sortMenuList);
  };

  async recursionFindParentNodeByItems(
    targetItems: MenuLists[],
    parentsNodeMap: { [key: string]: MenuLists },
    result: MenuLists[]
  ): Promise<MenuLists[]> {
    const allPid = new Set();
    const needProcessChilds: MenuLists[] = [];
    for (const targetItem of targetItems) {
      if (targetItem.pid === '0') {
        result.push(targetItem);
      } else if (parentsNodeMap[targetItem.pid]) {
        parentsNodeMap[targetItem.pid].children.push(targetItem);
      } else {
        parentsNodeMap[targetItem['_id'].toString()] = targetItem;
        needProcessChilds.push(targetItem);
        allPid.add(targetItem.pid);
      }
    }
    if (allPid.size) {
      const parentsNodes = await this.menuModel.find({
        _id: {
          $in: Array.from(allPid),
        },
      });
      const noGoalNodes = parentsNodes
        .map((parentItem) => {
          const itemResult = {
            ...parentItem.toObject(),
            children: needProcessChilds.filter((item) => item.pid === parentItem['_id'].toString()),
          };
          if (itemResult.pid === '0') {
            result.push(itemResult);
          } else if (parentsNodeMap[itemResult.pid]) {
            parentsNodeMap[itemResult.pid].children.push(itemResult);
          } else {
            parentsNodeMap[itemResult['_id'].toString()] = itemResult;
            return itemResult;
          }
        })
        .filter((item) => item !== undefined);
      if (noGoalNodes.length) {
        return this.recursionFindParentNodeByItems(noGoalNodes, parentsNodeMap, result);
      }
    }
    return this.recursionDeduplication(result);
  }

  /**
   * 递归搜索菜单列表
   *
   * 此函数根据额外的条件递归地搜索菜单项它首先根据给定的额外条件和未删除的状态
   * 从数据库中查找菜单项，然后通过递归查找父节点来构建完整的菜单树结构
   *
   * @param extraCondition 额外的查询条件，用于过滤菜单项
   * @returns 返回一个Promise，解析为菜单列表数组
   */
  async recursionSearchMenuByCondition(
    extraCondition: Partial<MenuSchemaNamespace.Meta & SchemaNamespace.DefaultSchemaClass>
  ): Promise<MenuLists[]> {
    // 查询未删除的菜单项，并应用额外的查询条件
    const items = await this.menuModel.find({
      ...extraCondition,
      deleteFlag: false,
    });

    // 将查询结果转换为菜单对象数组，并初始化children属性为空数组
    // 然后递归地查找每个项的父节点，以构建完整的菜单树
    return this.recursionFindParentNodeByItems(
      items.map((item) => ({ ...item.toObject(), children: [] })),
      {},
      []
    );
  }

  // 递归查询用户菜单
  async recursionQueryUserMenuById(menuId: string, tenant: TenantSchemaNamespace.Data): Promise<MenuLists[]> {
    // 查询是否在缓存中，如果缓存中有数据，则直接返回缓存中的数据
    const menuResultInSession = await this.getMenuSession(tenant._id.toString(), menuId);
    if (menuResultInSession) return menuResultInSession;

    const menuMap = new Map<string, MenuSchemaNamespace.Data>(); // 菜单对象
    const root = '0';

    // 向上查询父节点
    const recursionQueryParentMenu = async (pids: string[]) => {
      if (!pids.length) return;
      const menuList = await this.menuModel.find({
        _id: {
          $in: pids.filter((item) => !menuMap.has(item)).map((item) => new MongooseTypes.ObjectId(item)),
        },
        planAble: tenant.plan,
        enable: true,
        deleteFlag: false,
      });
      if (!menuList.length) return;

      const parentIds = new Set<string>();
      menuList.forEach((item) => {
        menuMap.set(item._id.toString(), item.toObject());
        if (item.pid !== '0') {
          parentIds.add(item.pid);
        }
      });
      // 如果查询结果中还存在父级(pid不为"0"),则继续递归查询
      if (parentIds.size > -1) {
        await recursionQueryParentMenu(Array.from(parentIds));
      }
    };
    // 向下查询子节点
    const recursionQueryChildMenu = async (ids: string[]) => {
      if (!ids.length) return;
      const menuList = await this.menuModel.find({
        pid: { $in: ids },
        planAble: tenant.plan,
        enable: true,
        deleteFlag: false,
      });
      if (!menuList.length) return;

      const menuIds = new Set<string>();
      menuList.forEach((item) => {
        if (menuMap.has(item._id.toString())) {
          // map中已经存在该菜单,则不处理，说明子级也已经被查询过，也不用处理查询子级
          return;
        }
        menuMap.set(item._id.toString(), item.toObject());
        menuIds.add(item._id.toString());
      });

      // 如果查询结果中还存在子级,则继续递归查询
      if (menuIds.size > -1) {
        await recursionQueryChildMenu(Array.from(menuIds));
      }
    };

    if (menuId === root) {
      await recursionQueryChildMenu(['0']);
    } else {
      const menuList = await this.menuModel.find({
        _id: new MongooseTypes.ObjectId(menuId),
        planAble: tenant.plan,
        enable: true,
        deleteFlag: false,
      });

      const parentIds = new Set<string>();
      menuList.forEach((item) => {
        menuMap.set(item._id.toString(), item.toObject());
        if (item.pid !== '0') {
          parentIds.add(item.pid);
        }
      });

      // 执行递归查询
      await Promise.all([recursionQueryParentMenu(Array.from(parentIds)), recursionQueryChildMenu([menuId])]);
    }

    // 序列化结果, 生成树状结构
    const recursionComputedMenuList = (pid: string): MenuLists[] => {
      const result: MenuLists[] = [];
      menuMap.forEach((item, key) => {
        if (item.pid === pid) {
          result.push({
            ...item,
            children: recursionComputedMenuList(key),
          });
        }
      });
      return result;
    };
    const menuResult = recursionComputedMenuList('0');

    // 设置当前租户下的查询的当前菜单Id缓存
    await this.setMenuSession(tenant._id.toString(), menuId, menuResult);

    return menuResult;
  }

  /**
   * 合并多个菜单树为一个菜单树
   * @param menuTree 菜单树数组，每个元素是一个菜单树
   * @returns 返回合并后的菜单树
   */
  menuTreeMerge(menuTree: MenuLists[][]): MenuLists[] {
    // 创建一个映射，用于存储所有菜单节点，便于快速查找和合并
    const nodeMap = new Map<string, MenuLists>();

    /**
     * 构建节点映射（深度优先遍历）
     * @param nodes 节点数组
     */
    const buildNodeMap = (nodes: MenuLists[]) => {
      for (const node of nodes) {
        const nodeId = node._id.toString();

        // 如果节点未被处理过
        if (!nodeMap.has(nodeId)) {
          // 创建新节点并保留原始数据
          nodeMap.set(nodeId, {
            ...node,
            children: [],
          });
        }

        // 递归处理子节点
        if (node.children?.length) {
          buildNodeMap(node.children);
        }
      }
    };

    // 初始化节点映射
    for (const subtree of menuTree) {
      buildNodeMap(subtree);
    }

    /**
     * 构建树结构
     * @param pid 父节点ID，默认为'0'，表示根节点
     * @returns 返回以指定父节点ID为根的子树
     */
    const buildTree = (pid: string = '0'): MenuLists[] => {
      const result: MenuLists[] = [];
      nodeMap.forEach((node, key) => {
        if (node.pid === pid) {
          result.push({
            ...node,
            children: buildTree(key),
          });
        }
      });
      return result;
    };

    // 返回构建的树结构
    return buildTree();
  }

  async removeAllMenuSession() {
    const keyv = this.cacheManager.stores[0];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const redisClient = (keyv.store as { client: any }).client;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access,@typescript-eslint/no-unsafe-assignment
    const stream = await redisClient.keys(`${MenuCachePrefix}:*`);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await keyv.deleteMany(stream);
    return true;
  }

  async getMenuSession(tenantId: string, menuId: string): Promise<MenuLists[] | null> {
    return await this.cacheManager.get<MenuLists[]>(this.getTenantMenuSessionKey(tenantId, menuId));
  }

  async setMenuSession(tenantId: string, menuId: string, value: MenuLists[]): Promise<MenuLists[] | null> {
    return await this.cacheManager.set(this.getTenantMenuSessionKey(tenantId, menuId), value);
  }

  getTenantMenuSessionKey(tenantId: string, menuId: string) {
    return `${MenuCachePrefix}:${tenantId}:${menuId}`;
  }
}
