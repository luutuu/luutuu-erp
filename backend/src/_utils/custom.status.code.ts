export enum CustomStatusCode {
  // =============== 101 - base ===============
  INVALID_OPERTION = 10100, // 操作无效

  // =============== 102 - login ===============
  USER_ALARDY_EXISTS = 10201, // 用户已存在
  USER_NOTFOUND = 10202, // 用户不存在
  WRONG_PASSWORD = 10203, // 密码错误
  LOGIN_EXPIRED = 10204, // 登录过期
  LOGIN_ELSE_WHERE = 10205, // 在其他地方登录

  // =============== 103 - setting ===============
}
