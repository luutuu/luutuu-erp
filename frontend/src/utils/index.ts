export const onLogout = () => {
  console.log('onLogout');
  localStorage.removeItem('auth');
  localStorage.removeItem('authToken');
  localStorage.removeItem('userMenu');
  localStorage.removeItem('settings');
  localStorage.removeItem('isLogout');
  localStorage.removeItem('currentProject');
  localStorage.removeItem('userProject');
  localStorage.removeItem('history');
  localStorage.removeItem('historyActive');
  window.location.href = '/';
};
// 防抖函数
export function _debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
