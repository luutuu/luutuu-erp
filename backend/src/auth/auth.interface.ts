import { UserSessionData } from 'src/login/login.interface';

export interface Auth {}

export enum CheckTokenStatusEnum {
  SUCCESS,
  EXPIRED,
  LOGIN_ELSE_WHERE,
  ERROR,
}

export interface AuthMiddlewareRequest {
  _user: UserSessionData;
  headers: {
    authorization?: string;
  };
}
