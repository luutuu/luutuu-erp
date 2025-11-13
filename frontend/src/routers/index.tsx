import { createBrowserRouter, RouteObject, Navigate } from 'react-router';
import NotFound from '../pages/App/NotFound';
import { ComponentType, lazy, LazyExoticComponent, Suspense } from 'react';
import {
  AccountBookOutlined,
  AppstoreAddOutlined,
  ClusterOutlined,
  CreditCardOutlined,
  CrownOutlined,
  DashboardOutlined,
  PushpinOutlined,
  SettingOutlined,
  ShopOutlined,
  SnippetsOutlined,
  TagOutlined,
  TagsOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import ToRedirect from './ToRedirect';
import { onAppBeforeEnterLoader } from './utils';
import PageLoader from '@/components/PageLoader';

let _suspenseKey = 0;
export const LazyImport: React.FC<{ lazy: LazyExoticComponent<ComponentType> }> = ({ lazy: Component }) => {
  _suspenseKey++;
  return (
    <Suspense key={_suspenseKey} fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
};

export const appRouters: RouteObject[] = [
  {
    path: 'dashboard',
    element: <LazyImport lazy={lazy(() => import('@/pages/Dashboard'))} />,
    handle: {
      name: '仪表盘',
      icon: <DashboardOutlined />,
    },
  },
  {
    path: 'order',
    element: <LazyImport lazy={lazy(() => import('@/pages/Order/order'))} />,
    handle: {
      name: '订单',
      icon: <SnippetsOutlined />,
    },
  },
  {
    path: 'payment',
    element: <LazyImport lazy={lazy(() => import('@/pages/Payment'))} />,
    handle: {
      name: '付款',
      icon: <CreditCardOutlined />,
    },
  },
  {
    path: 'customer',
    element: <LazyImport lazy={lazy(() => import('@/pages/Customer/customer'))} />,
    handle: {
      name: '客户',
      icon: <CrownOutlined />,
    },
  },
  {
    path: 'customer_quotation',
    element: <LazyImport lazy={lazy(() => import('@/pages/Quotation/customer'))} />,
    handle: {
      name: '客户报价单',
      icon: <AccountBookOutlined />,
    },
  },
  {
    path: 'customer_potential',
    element: <LazyImport lazy={lazy(() => import('@/pages/Customer/customer.potential'))} />,
    handle: {
      name: '潜在客户',
      icon: <ThunderboltOutlined />,
    },
  },
  {
    path: 'customer_potential_quotation',
    element: <LazyImport lazy={lazy(() => import('@/pages/Quotation/customer.potential'))} />,
    handle: {
      name: '潜在客户报价单',
      icon: <AccountBookOutlined />,
    },
  },
  {
    path: 'customer_tags',
    element: <LazyImport lazy={lazy(() => import('@/pages/Customer/categories'))} />,
    handle: {
      name: '客户标签',
      icon: <PushpinOutlined />,
    },
  },
  {
    path: 'product',
    element: <LazyImport lazy={lazy(() => import('@/pages/Product/product'))} />,
    handle: {
      name: '产品',
      icon: <TagOutlined />,
    },
  },
  {
    path: 'product_categories',
    element: <LazyImport lazy={lazy(() => import('@/pages/Product/categories'))} />,
    handle: {
      name: '产品分类',
      icon: <TagsOutlined />,
    },
  },
  {
    path: 'supplier',
    element: <LazyImport lazy={lazy(() => import('@/pages/Supplier'))} />,
    handle: {
      name: '供应商',
      icon: <ShopOutlined />,
    },
  },
  {
    path: 'setting',
    handle: {
      name: '设置',
      icon: <SettingOutlined />,
    },
    children: [
      {
        path: 'taxes',
        element: <LazyImport lazy={lazy(() => import('@/pages/Setting/Taxes'))} />,
        handle: {
          name: '税费',
        },
      },
      {
        path: 'paymode',
        element: <LazyImport lazy={lazy(() => import('@/pages/Setting/Paymode'))} />,
        handle: {
          name: '付款方式',
        },
      },
      {
        path: 'org',
        element: <LazyImport lazy={lazy(() => import('@/pages/Setting/Org'))} />,
        handle: {
          name: '组织与人员	',
        },
      },
      {
        path: 'general',
        element: <LazyImport lazy={lazy(() => import('@/pages/Setting/General'))} />,
        handle: {
          name: '设置',
        },
      },
      {
        path: 'role',
        element: <LazyImport lazy={lazy(() => import('@/pages/Setting/Role'))} />,
        handle: {
          name: '角色管理',
        },
      },
      {
        path: 'projects',
        element: <LazyImport lazy={lazy(() => import('@/pages/Setting/Projects'))} />,
        handle: {
          name: '多项目管理',
        },
      },
    ],
  },
];

export const systemRouters: RouteObject[] = [
  {
    path: 'menu',
    element: <LazyImport lazy={lazy(() => import('@/pages/System/Menu'))} />,
    handle: {
      name: '菜单设置',
      icon: <AppstoreAddOutlined />,
    },
  },
  {
    path: 'tenant',
    element: <LazyImport lazy={lazy(() => import('@/pages/System/Tenant'))} />,
    handle: {
      name: '租户管理',
      icon: <ClusterOutlined />,
    },
  },
];

export const loginRouters: RouteObject[] = [
  {
    path: '',
    element: <LazyImport lazy={lazy(() => import('@/pages/Auth/login'))} />,
  },
  {
    path: 'register',
    element: <LazyImport lazy={lazy(() => import('@/pages/Auth/register'))} />,
  },
];

const routers: RouteObject[] = [
  {
    path: '/',
    element: <ToRedirect />,
  },
  {
    path: '/app',
    loader: onAppBeforeEnterLoader,
    hydrateFallbackElement: <PageLoader />,
    element: <LazyImport lazy={lazy(() => import('@/pages/App/AppLayout'))} />,
    children: [
      ...appRouters,
      ...systemRouters,
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
  {
    path: '/login',
    element: <LazyImport lazy={lazy(() => import('@/pages/Auth/AuthLayout'))} />,
    children: [
      ...loginRouters,
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
];

export const appRouter = createBrowserRouter(routers);
