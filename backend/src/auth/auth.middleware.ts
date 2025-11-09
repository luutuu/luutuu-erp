import { HttpException, HttpStatus, Inject, Injectable, NestMiddleware } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CheckTokenStatusEnum } from './auth.interface';
import { CustomStatusCode } from 'src/_utils/custom.status.code';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly authService: AuthService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger
  ) {}
  async use(req: any, res: any, next: () => void) {
    const authorization = req.headers['authorization'];
    if (!authorization) throw new HttpException('Unauthorized', 401);
    const token = authorization && authorization.split(' ')[1];
    const checkTokenResult = await this.authService.checkToken(token);
    if (checkTokenResult.status === CheckTokenStatusEnum.SUCCESS) {
      const expiresIn = this.authService.generateRedisExpiresIn(checkTokenResult.sessionData.remember);
      // 检查是否需要续期token
      // 条件1: 距离token过期时间小于6小时
      // 条件2: 当前session中没有renewToken（避免重复生成）
      // 注意：即使满足条件，在高并发情况下也可能由其他请求处理了token续期
      if (
        Date.now() - checkTokenResult.tokenData.loginTime > expiresIn - 21600000 &&
        !checkTokenResult.sessionData.renewToken
      ) {
        // 如果距离token过期时间小于6小时，则续期token
        const newToken = await this.authService.refreshToken(checkTokenResult.sessionData);
        // 检查是否成功生成了新的token（在并发情况下可能返回已存在的token）
        if (newToken) {
          // 将新的token返回给前端
          res.setHeader('X-Refresh-Token', `Bearer ${newToken}`);
          this.logger.info(`User ${checkTokenResult.sessionData.phone} token renewed.`);
        }
      }
      req._user = checkTokenResult.sessionData;
      next();
    } else if (checkTokenResult.status === CheckTokenStatusEnum.EXPIRED) {
      throw new HttpException(
        {
          message: 'The login has expired.',
          code: CustomStatusCode.LOGIN_EXPIRED,
        },
        HttpStatus.UNAUTHORIZED
      );
    } else if (checkTokenResult.status === CheckTokenStatusEnum.LOGIN_ELSE_WHERE) {
      throw new HttpException(
        {
          message: 'User logged in elsewhere.',
          code: CustomStatusCode.LOGIN_ELSE_WHERE,
        },
        HttpStatus.UNAUTHORIZED
      );
    } else {
      throw new HttpException('Unauthorized', 401);
    }
  }
}
