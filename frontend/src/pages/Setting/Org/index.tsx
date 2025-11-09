import React, { Key, useCallback, useEffect, useRef, useState } from 'react';
import { selectOrganization } from '@/redux/setting';
import { readOrgAction } from '@/redux/setting/org.actions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Button, Col, Divider, Flex, Popconfirm, Row, Switch, TableColumnsType, Tree, Typography } from 'antd';
import { deleteOrg, ReadOrgResponseData } from '@/apis/setting/org.ts';
import { ModifyComponent, ModifyComponentRefProvideMembers } from './Modify';
import { selectLogin } from '@/redux/auth';
import './index.css';
import { UserModifyComponent, UserModifyComponentRefProvideMembers } from '@/pages/Setting/Org/UserModify.tsx';
import { UserTable, UserTableRefProvideMembers } from '@/pages/Setting/Org/UserTable.tsx';
import { onDeleteUser, UserItemTypedef } from '@/apis/setting/user';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';

const Org: React.FC = () => {
  const dispatch = useAppDispatch();
  const { data: treeData } = useAppSelector(selectOrganization);
  const { user: loginUser } = useAppSelector(selectLogin);
  const [selectNode, setSelectNode] = useState<ReadOrgResponseData | undefined>(undefined);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const userTableRef = useRef<UserTableRefProvideMembers>(null);

  const modifyComponentRef = useRef<ModifyComponentRefProvideMembers>(null);
  const userModifyComponentRef = useRef<UserModifyComponentRefProvideMembers>(null);

  const onSelect = (selectedKeys: Key[], info: any) => {
    const selectNode = info.node.props.data as ReadOrgResponseData;
    setSelectNode(selectNode);
  };

  const onAddOrg = () => {
    if (modifyComponentRef.current && selectNode) {
      modifyComponentRef.current.open(selectNode);
    }
  };

  const onEditOrg = () => {
    if (modifyComponentRef.current && selectNode) {
      modifyComponentRef.current.open(selectNode, true);
    }
  };

  const onDeleteOrg = async () => {
    if (!selectNode) return;
    await deleteOrg({ _id: selectNode?._id });
    setSelectNode(undefined);
    refreshTree();
  };

  const onAddUser = () => {
    if (userModifyComponentRef.current) {
      userModifyComponentRef.current.open(selectNode);
    }
  };

  const refreshTree = useCallback(async () => {
    if (loginUser) {
      return dispatch(readOrgAction(loginUser.tenantId));
    }
  }, [loginUser]);

  const refreshUserList = () => {
    userTableRef.current?.reload();
  };

  const onModifyFinish = () => {
    refreshTree();
    modifyComponentRef.current?.close();
  };

  const onUserModifyFinish = () => {
    refreshUserList();
  };

  const onExpand = (expandedKeys: React.Key[]) => {
    setExpandedKeys(expandedKeys);
  };

  useEffect(() => {
    refreshTree();
  }, [loginUser]);

  useEffect(() => {
    if (treeData.length > 0) {
      const firstNode = treeData[0];
      if (!expandedKeys.includes(firstNode._id)) {
        expandedKeys.push(treeData[0]._id);
        setExpandedKeys([...expandedKeys]);
      }
      // if (!selectNode) {
      //   setSelectNode(firstNode);
      // }
    }
  }, [treeData]);

  const onUserUpdate = (record: UserItemTypedef) => {
    userModifyComponentRef.current?.open(undefined, record);
  };

  const onUserRemove = async (record: UserItemTypedef) => {
    await onDeleteUser({ _id: record._id });
    refreshUserList();
  };

  const userTableColumns: TableColumnsType<UserItemTypedef> = [
    {
      title: '用户名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '是否完成注册',
      dataIndex: 'isRegister',
      key: 'isRegister',
      render(value, record, index) {
        return value ? '是' : '否';
      },
    },
    {
      title: '是否启用',
      dataIndex: 'enable',
      key: 'enable',
      render: (value, record) => <Switch value={value} />,
    },
    {
      title: '操作',
      dataIndex: '_id',
      key: '_id',
      width: 140,
      render: (value, record, index) => {
        return (
          <>
            <Button color="orange" variant="link" style={{ padding: 0 }} onClick={() => onUserUpdate(record)}>
              修改
            </Button>
            <Divider type="vertical" />
            <Popconfirm
              title="警告"
              description={<span>确认删除该用户？</span>}
              onConfirm={() => onUserRemove(record)}
              placement={'topLeft'}
            >
              <Button color="danger" variant="link" style={{ padding: 0 }}>
                删除
              </Button>
            </Popconfirm>
          </>
        );
      },
    },
  ];

  return (
    <Row wrap={false} style={{ minHeight: '100%', padding: '24px' }}>
      <Col flex={'0 1 250px'} className={'hover-block'} style={{ marginRight: '24px', padding: '24px' }}>
        <Typography.Title level={3}>组织</Typography.Title>
        <Tree
          showLine={true}
          onSelect={onSelect}
          treeData={treeData as any}
          expandedKeys={expandedKeys}
          onExpand={onExpand}
          fieldNames={{ title: 'name', key: '_id', children: 'children' }}
        />
      </Col>
      <Col flex={'1'} className={'hover-block'} style={{ padding: '24px' }}>
        <Flex justify="space-between" align="center" style={{ marginBottom: '16px' }}>
          <Typography.Title level={3}>{selectNode?.name || '从左侧组织树中选择查看'}</Typography.Title>
          <Flex gap={12}>
            <>
              {selectNode && [
                <Button onClick={onAddOrg} icon={<PlusOutlined />}>
                  添加组织
                </Button>,
                <Button onClick={onEditOrg} icon={<EditOutlined />}>
                  修改组织
                </Button>,
                <Popconfirm
                  title="删除组织节点"
                  description="是否要删除当前组织节点？"
                  onConfirm={onDeleteOrg}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button danger icon={<DeleteOutlined />}>
                    删除组织
                  </Button>
                </Popconfirm>,
              ]}
              <Button type="primary" icon={<PlusOutlined />} onClick={onAddUser}>
                添加人员
              </Button>
            </>
          </Flex>
        </Flex>
        <UserTable ref={userTableRef} selectOrgId={selectNode?._id} columns={userTableColumns} />
      </Col>

      <UserModifyComponent ref={userModifyComponentRef} onFinish={onUserModifyFinish} />
      <ModifyComponent ref={modifyComponentRef} onFinish={onModifyFinish} />
    </Row>
  );
};
export default Org;
