import { appRouters, systemRouters } from '@/routers';
import { Avatar, Button, Dropdown, Flex, Form, Layout, Menu, MenuProps, Select, Typography } from 'antd';
import {
  memo,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  WheelEvent as WheelEventHandler,
} from 'react';
import { Link, Outlet, RouteObject, useLoaderData, useLocation, useNavigate } from 'react-router';
import { CloseOutlined, PlusOutlined, UserOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { selectMenus, selectProject } from '@/redux/setting';
import { selectAuth } from '@/redux/auth';
import { logoutAction } from '@/redux/auth/login.actions.ts';
import { Content } from 'antd/es/layout/layout';
import { menuActions, MenuListDataType } from '@/redux/setting/menu.slice';
import { projectActions } from '@/redux/setting/project.slice';
import { routerActions, RouterExecuteCommandEnum, RouterItemTypedef, selectRouter } from '@/redux/router/router.slice';
import { generalActions } from '@/redux/setting/general.slice';
import { AppBeforeEnterLoaderReturnType } from '@/routers/utils';
import { _debounce } from '@/utils';
import './appLayout.css';
import defaultLogo from '@/assets/logo.svg';
import defaultTextLogo from '@/assets/logo-text.svg';

const { Sider, Header } = Layout;

type MenuItem = {
  _id: string;
  icon?: ReactNode;
  children?: MenuItem[];
  key: string;
  path: string;
  title: string;
};

const layoutRouterPath = '/app';

const AppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, _setCollapsed] = useState(!!localStorage.getItem('collapsed'));
  const [selectedKeys, setSelectKeys] = useState<string[]>([location.pathname]);
  const { readUserMenuData } = useAppSelector(selectMenus);
  const { activeId, history } = useAppSelector(selectRouter);
  const dispatch = useAppDispatch();
  const {
    login: { user: loginUser },
  } = useAppSelector(selectAuth);
  const [menus, projects, settings] = useLoaderData<Awaited<AppBeforeEnterLoaderReturnType>>();
  const companyInfo = settings.company_info;

  useEffect(() => {
    menus && dispatch(menuActions.onReadUserMenuSuccess({ value: menus }));
    projects && dispatch(projectActions.onReadProjectySuccess({ value: projects || [] }));
    dispatch(generalActions.onReadSettingsSuccess(settings));
  }, [menus, projects, settings]);

  const computedMenuItems = useMemo(() => {
    const routerList: RouterItemTypedef[] = [];
    const recursionGetMenu = (
      menus: RouteObject[],
      parentPath: string,
      originItems: MenuListDataType[]
    ): MenuItem[] => {
      return menus
        .map((localItem) => {
          const originItem = originItems.find((originItem) => originItem.value === localItem.path);
          if (originItem) {
            const itemPath = `${parentPath}/${localItem.path}`;
            if (!localItem.children?.length && !originItem.children?.length) {
              // 不存在children的情况，证明它是 leaf node，单路由
              routerList.push({ _id: originItem._id, name: originItem.name, path: itemPath });
            }
            return {
              _id: originItem._id,
              title: originItem.name,
              label: originItem.name,
              key: itemPath,
              path: itemPath,
              icon: localItem.handle.icon,
              sort: originItem.index,
              children:
                localItem.children?.length && originItem.children?.length
                  ? recursionGetMenu(localItem.children, itemPath, originItem.children)
                  : undefined,
            };
          } else {
            return undefined;
          }
        })
        .filter((item) => item !== undefined)
        .sort((a, b) => a.sort - b.sort);
    };
    return recursionGetMenu(
      loginUser?.isRoot ? [...appRouters, ...systemRouters] : appRouters,
      layoutRouterPath,
      readUserMenuData
    );
  }, [readUserMenuData, loginUser]);

  const computedRouterList = useMemo(() => {
    const routerList: RouterItemTypedef[] = [];
    function recursionGetRouter(router: MenuItem[]) {
      router.forEach((item) => {
        if (item.children) {
          recursionGetRouter(item.children);
        } else {
          routerList.push({ _id: item._id, name: item.title, path: item.path });
        }
      });
      return routerList;
    }
    return recursionGetRouter(computedMenuItems);
  }, [computedMenuItems]);

  const activeMenuItem = useMemo(() => {
    const findActiveItem = (menus: MenuItem[] | undefined): MenuItem | undefined => {
      if (!menus) return undefined;
      for (const item of menus) {
        if (!item) continue;
        if (item.key === location.pathname) {
          return item;
        }
        if ('children' in item && item.children) {
          const found = findActiveItem(item.children);
          if (found) return found;
        }
      }
      return undefined;
    };
    return findActiveItem(computedMenuItems);
  }, [location, computedMenuItems]);

  const navigateToIndex = useCallback(() => {
    const getFirstRouterItem = (routers: MenuItem[]) => {
      if (routers && routers[0]) {
        if (routers[0].children) {
          return getFirstRouterItem(routers[0].children);
        } else {
          return routers[0];
        }
      }
    };
    const item = getFirstRouterItem(computedMenuItems);
    if (item) navigate(item.path);
  }, [computedMenuItems]);

  useEffect(() => {
    // if '/app' path, to redirct dashboard. because '/app' is layout config
    if (location.pathname === layoutRouterPath) {
      if (activeId) {
        const activeItem = history.find((item) => item._id === activeId);
        if (activeItem) {
          navigate(activeItem.path);
        } else {
          navigateToIndex();
        }
      } else {
        navigateToIndex();
      }
    }
    // 这里确保当使用其他路由方式跳转时，左侧菜单能够正确选中，页面上方导航能正常选中并作出动作
    if (activeMenuItem) {
      setSelectKeys([activeMenuItem.path]);
      dispatch(
        routerActions.onRouterChange({ _id: activeMenuItem._id, name: activeMenuItem.title, path: activeMenuItem.path })
      );
    }
  }, [activeMenuItem]);

  useEffect(() => {
    if (!history.length) return;
    history.forEach((item) => {
      if (!computedRouterList.some((routerItem) => item._id === routerItem._id)) {
        dispatch(routerActions.remove({ _id: item._id }));
      }
    });
  }, [history, computedRouterList]);

  useEffect(() => {
    if (!history.length && !activeId && computedMenuItems.length) {
      // 所有的tab都被删除，添加 一个tab， 可以是自定义的用户首页（待完成），也可以是用户第一个有权限的菜单
      navigate(computedMenuItems[0].path);
    }
  }, [history, activeId, computedMenuItems]);

  // const activeRouterItem = useMemo(() => {
  //   return getActiveMenuItem(location.pathname);
  // }, [location.pathname, computedMenuItems]);

  const setCollapsed = (value: boolean) => {
    if (value) {
      localStorage.setItem('collapsed', '1');
    } else {
      localStorage.removeItem('collapsed');
    }
    _setCollapsed(value);
  };

  const onItemSelect: MenuProps['onSelect'] = ({ selectedKeys, key }) => {
    setSelectKeys(selectedKeys);
    navigate(key);
  };

  return (
    <Layout
      style={{
        height: '100%',
        width: '100%',
        overflow: 'hidden',
      }}
    >
      <Sider
        theme="light"
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        width={220}
        className="app-layout-sider"
      >
        <Header className="app-layout-header">
          <Link to="/">
            <div className="app-layout-header-logo-text">
              <img
                style={collapsed ? { width: '60%', height: 'auto' } : undefined}
                src={collapsed ? defaultLogo : defaultTextLogo}
              />
            </div>
          </Link>
        </Header>
        <Menu mode="inline" items={computedMenuItems} selectedKeys={selectedKeys} onSelect={onItemSelect} />
      </Sider>
      <Layout id="app-layout-container">
        <ContentHeader />
        <Content className="app-layout-container-root">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AppLayout;

// 顶部Header
export const ContentHeader = () => {
  const dispatch = useAppDispatch();
  const {
    login: { user: loginUser },
  } = useAppSelector(selectAuth);
  const { data: UserProject, selected: currentProjectId } = useAppSelector(selectProject);

  const onItemClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') {
      dispatch(logoutAction());
    }
  };

  const onProjectChange = (value: string) => {
    dispatch(projectActions.onCurrentProjectChange({ value: value }));
  };

  const currentProject = useMemo(() => {
    const currentProject = UserProject.find((item) => item._id === currentProjectId);
    return currentProject;
  }, [UserProject, currentProjectId]);

  return (
    <Header className="app-layout-content-header">
      <HeaderTabs />
      <Flex align="center" style={{ flexShrink: 0, paddingLeft: '8px' }}>
        <Button
          color="cyan"
          variant="filled"
          target="_blank"
          href="https://www.luutuu.com/erp.html"
          icon={<PlusOutlined />}
        >
          添加更多功能
        </Button>
        <Dropdown
          menu={{
            items: [
              {
                key: 'project',
                label: <span style={{ whiteSpace: 'nowrap' }}>项目 {currentProject?.name || '-'}</span>,
                children: UserProject.map((item) => ({ key: item._id, label: item.name })),
              },
              {
                key: 'contract',
                label: <span style={{ whiteSpace: 'nowrap' }}>联系我们</span>,
                children: [
                  {
                    key: 'mail',
                    label: (
                      <span style={{ whiteSpace: 'nowrap' }}>
                        邮箱：<a href="mailto:lutultd@163.com">lutultd@163.com</a>
                      </span>
                    ),
                  },
                  {
                    key: 'phone',
                    label: (
                      <span style={{ whiteSpace: 'nowrap' }}>
                        手机：<a href="tel:19903975969">19903975969</a>
                      </span>
                    ),
                  },
                ],
              },
              {
                key: 'logout',
                label: <span style={{ whiteSpace: 'nowrap' }}>退出登录</span>,
              },
            ],
            onClick: onItemClick,
          }}
          placement="bottom"
          trigger={['click']}
        >
          <div className="user-avatar">
            <Avatar className="header-avatar" size="default" style={{ cursor: 'pointer' }} icon={<UserOutlined />} />
            <span style={{ marginLeft: 8 }}>Hi~ {loginUser?.name}</span>
          </div>
        </Dropdown>
      </Flex>
    </Header>
  );
};

export const HeaderTabs = () => {
  const navigate = useNavigate();
  const { activeId, history } = useAppSelector(selectRouter);
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const [scrollWidth, setScrollWidth] = useState(0);
  const [clientWidth, setClientWidth] = useState(0);
  const dragStatus = useRef(false);
  const dragStartX = useRef(0);
  const [scrollBarLeft, setScrollBarLeft] = useState(0);

  const onCloseHistory = (e: ReactMouseEvent, item: RouterItemTypedef) => {
    e.stopPropagation();
    e.preventDefault();
    closeHistory(item);
  };
  const closeHistory = (item: RouterItemTypedef) => {
    dispatch(routerActions.remove({ _id: item._id }));
  };
  const executeTabs = (command: RouterExecuteCommandEnum, item: RouterItemTypedef) => {
    dispatch(routerActions.execute({ command, _id: item._id }));
  };
  useEffect(() => {
    if (!scrollRef.current) return;
    const observer = new ResizeObserver((entries) => {
      setScrollWidth(scrollRef.current?.scrollWidth || 0);
      setClientWidth(scrollRef.current?.clientWidth || 0);
    });
    observer.observe(scrollRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setScrollWidth(scrollRef.current?.scrollWidth || 0);
    setClientWidth(scrollRef.current?.clientWidth || 0);
  }, [history]);

  const onDragStop = () => {
    dragStatus.current = false;
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragStop);
  };

  const onDragMove = useCallback(
    (e: MouseEvent) => {
      if (!dragStatus.current || !scrollBarRef.current) return;
      const left = scrollBarLeft + (e.clientX - dragStartX.current);
      setScrollBarLeft(left);
      e.preventDefault();
      e.stopPropagation();
      return false;
    },
    [scrollBarLeft]
  );

  const onMouseDown = (e: ReactMouseEvent) => {
    dragStatus.current = true;
    dragStartX.current = e.clientX;
    document.addEventListener('mousemove', onDragMove, { passive: false });
    document.addEventListener('mouseup', onDragStop);
  };

  const getScrollBarWidth = useCallback(() => {
    if (!scrollBarRef.current) return 0;
    return scrollBarRef.current.getBoundingClientRect().width;
  }, []);

  const _scrollBarLeft = useMemo(() => {
    return Math.max(Math.min(scrollBarLeft, clientWidth - getScrollBarWidth()), 0);
  }, [scrollBarLeft, clientWidth, getScrollBarWidth()]);

  useEffect(() => {
    if (!scrollRef.current || !dragStatus.current) return;
    scrollRef.current.scrollLeft = Math.ceil((_scrollBarLeft / clientWidth) * scrollWidth);
  }, [_scrollBarLeft]);

  /* 鼠标滚轮事件 */
  const onScrollWheel = (e: WheelEventHandler<HTMLDivElement>) => {
    if (!scrollRef.current || !scrollBarRef.current) return;
    scrollRef.current.scrollLeft += e.deltaY;
    setScrollBarLeft((scrollRef.current.scrollLeft / scrollWidth) * clientWidth);
  };

  /* 滚动至激活项 */
  const scrollToActiveElement = () => {
    if (!scrollRef.current || !activeId) return;
    const activeElement = scrollRef.current.getElementsByClassName(`active`);
    if (activeElement.length === 0) return;
    activeElement[0].scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'center',
    });
  };
  useEffect(() => {
    scrollToActiveElement();
  }, [activeId]);

  /* 非拖拽状态下滚动，同步自定义滚动条位置 */
  const onScroll = useMemo(
    () =>
      _debounce(() => {
        if (dragStatus.current || !scrollRef.current || !scrollWidth || !clientWidth) return;
        setScrollBarLeft((scrollRef.current.scrollLeft / scrollWidth) * clientWidth);
      }, 50),
    [scrollWidth, clientWidth]
  );

  return (
    <div className={`layout-header-tabs scroll ${scrollWidth > clientWidth ? 'shadow' : ''}`}>
      <div className="tab-list" ref={scrollRef} onScroll={onScroll} onWheel={onScrollWheel}>
        {history.map((item) => (
          <div className={`tab-item ${activeId === item._id ? 'active' : ''}`} key={item._id}>
            <Dropdown
              trigger={['contextMenu']}
              menu={{
                items: [
                  { key: 'close', label: '关闭', onClick: () => closeHistory(item) },
                  {
                    key: 'closeOther',
                    label: '关闭其他',
                    onClick: () => executeTabs(RouterExecuteCommandEnum.CLOSE_OTHER, item),
                  },
                  {
                    key: 'closeRight',
                    label: '关闭右侧标签页',
                    onClick: () => executeTabs(RouterExecuteCommandEnum.CLOSE_RIGHT, item),
                  },
                  { type: 'divider' },
                  {
                    key: 'closeAll',
                    label: '关闭所有',
                    onClick: () => executeTabs(RouterExecuteCommandEnum.CLOSE_ALL, item),
                  },
                ],
              }}
            >
              <div className="tab-item-inner" onClick={() => navigate(item.path)}>
                <span className="inner-title">{item.name}</span>
                <span className="inner-close">
                  <CloseOutlined onClick={(e) => onCloseHistory(e, item)} className="close-icon" />
                </span>
              </div>
            </Dropdown>
          </div>
        ))}
      </div>
      {scrollWidth > clientWidth && (
        <div
          ref={scrollBarRef}
          className={`scroll-bar`}
          onMouseDown={onMouseDown}
          style={{
            width: `${(clientWidth / scrollWidth) * 100}%`,
            left: `${_scrollBarLeft}px`,
          }}
        ></div>
      )}
    </div>
  );
};
