import { readUserMenu } from '@/apis/setting';
import { getSettingItemByKey } from '@/apis/setting/general';
import { listUserProject } from '@/apis/setting/project';

export type AppBeforeEnterLoaderReturnType = ReturnType<typeof onAppBeforeEnterLoader>;

export const onAppBeforeEnterLoader = async () => {
  return Promise.all([
    readUserMenu().then((response) => response.data),
    listUserProject().then((response) => response.data),
    Promise.all([getSettingItemByKey('company_info')]).then(([company_info]) => {
      try {
        const value = company_info.data
          ? JSON.parse(company_info.data.value.replace(/\n/g, '').replace(/\r/g, ''))
          : '';
        return {
          company_info: value,
        };
      } catch (e) {
        return {};
      }
    }),
  ]);
};
