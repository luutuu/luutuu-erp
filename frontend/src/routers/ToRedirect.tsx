import { selectAuth } from '@/redux/auth';
import { useAppSelector } from '@/redux/store';
import { Navigate } from 'react-router';

export interface LoginRedirectProps {}

const ToRedirect = ({}: LoginRedirectProps) => {
  // 这里假设使用 Redux 获取登录信息，按需修改
  const {
    login: { isLoggedIn, user },
  } = useAppSelector(selectAuth);
  if (isLoggedIn && user) {
    return <Navigate to="/app" replace />;
  }
  return <Navigate to="/login" replace />;
};

export default ToRedirect;
