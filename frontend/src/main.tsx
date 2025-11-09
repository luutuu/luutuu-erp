import '@ant-design/v5-patch-for-react-19';

import { Suspense, lazy } from 'react';
import { Provider } from 'react-redux';
import { createRoot } from 'react-dom/client';
import PageLoader from './components/PageLoader/index.tsx';
import store from './redux/store.ts';
import { ConfigProvider } from 'antd';
import zh_CN from 'antd/lib/locale/zh_CN';
import dayjs from 'dayjs';

import 'antd/dist/reset.css';
import './index.css';
import { RouterProvider } from 'react-router';
import { appRouter } from './routers/index.tsx';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <Suspense fallback={<PageLoader />}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1777ff',
            colorLink: '#1777ff',
            borderRadius: 4,
          },
        }}
        locale={zh_CN}
      >
        <RouterProvider router={appRouter} />
      </ConfigProvider>
    </Suspense>
  </Provider>
);
