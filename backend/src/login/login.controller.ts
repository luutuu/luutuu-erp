import {
  BadRequestException,
  Body,
  Controller,
  forwardRef,
  Get,
  Headers,
  HttpCode,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Query,
} from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import {
  CaptchaParamsDto,
  CaptchaVerifyResult,
  LoginParamsDto,
  RegisterParamsDto,
  UserSessionData,
} from './login.interface';
import { LoginService } from './login.service';
import { CheckTokenStatusEnum } from 'src/auth/auth.interface';
import { AuthService } from 'src/auth/auth.service';
import { CaptchaService } from 'src/captcha/captcha.service';
import { CaptchaResult } from 'src/captcha/captcha.interface';
import { SmsService } from 'src/sms/sms.service';
import { CustomStatusCode } from 'src/_utils/custom.status.code';
import { Throttle } from '@nestjs/throttler';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Controller('login')
export class LoginController {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly loginService: LoginService,
    private readonly authService: AuthService,
    @Inject(forwardRef(() => CaptchaService))
    private readonly captchaService: CaptchaService,
    @Inject(forwardRef(() => SmsService))
    private readonly smsService: SmsService
  ) {}

  @Get('checkToken')
  async onCheckToken(
    @Headers('authorization') authorization: string
  ): Promise<ResponseConvention<{ status: CheckTokenStatusEnum }>> {
    const token = authorization && authorization.split(' ')[1];
    const checkTokenResult = await this.authService.checkToken(token);
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
      data: {
        status: checkTokenResult.status,
      },
    };
  }

  @Get('logout')
  async onLogout(@Headers('authorization') authorization: string): Promise<ResponseConvention<null>> {
    if (!authorization) throw new HttpException('BAD_REQUEST', HttpStatus.BAD_REQUEST);
    const token = authorization && authorization.split(' ')[1];
    try {
      const verified = this.authService.verifyToken(token);
      if (verified && 'id' in verified) {
        await this.authService.expiredSessionByUserId(verified.id);
      }
    } catch (e) {
      this.logger.error('User logout has error, return normal to next step.');
    }
    this.logger.info('User logged out successfully.');
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
    };
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 15000, limit: 3 } })
  async onLogin(@Body() loginParams: LoginParamsDto): Promise<ResponseConvention<UserSessionData>> {
    const userInfo = await this.userService.findOneByPhone(loginParams.phone);
    if (!userInfo) {
      this.logger.warn(`User not found.`);
      throw new BadRequestException({
        code: HttpStatus.BAD_REQUEST,
        message: '用户不存在',
      });
    }
    const loginResult = await this.loginService.verifyUserLogin(userInfo, loginParams);
    if (!loginResult) {
      this.logger.warn(`On user ${loginParams.phone} login, password is wrong!`);
      throw new BadRequestException({
        code: HttpStatus.BAD_REQUEST,
        message: '密码错误',
      });
    }
    this.logger.info(`On user ${loginParams.phone} login success!`);
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
      data: loginResult,
    };
  }

  @Post('register')
  async onRegister(@Body() registerParams: RegisterParamsDto): Promise<
    ResponseConvention<{
      success: boolean;
    }>
  > {
    const user = await this.userService.findOneByPhone(registerParams.phone);
    if (user && user.isRegister) {
      this.logger.warn(`User ${registerParams.phone} has registered.`);
      throw new BadRequestException({
        code: CustomStatusCode.USER_ALARDY_EXISTS,
        message: '用户已存在',
      });
    }
    const verifySMSResult = await this.smsService.verifySMS(registerParams.phone, registerParams.smsCode);
    if (!verifySMSResult) {
      this.logger.warn(`On user ${registerParams.phone} register, sms code is wrong!`);
      throw new BadRequestException({
        code: HttpStatus.BAD_REQUEST,
        message: '验证码错误',
      });
    }
    this.logger.info(`On user ${registerParams.phone} register, name is ${registerParams.name}.`);
    const result =
      user && !user.isRegister && user.tenantId
        ? await this.loginService.addedUserRegistrationLogic(user, registerParams)
        : await this.loginService.userNormalRegistrationLogic(registerParams);
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
      data: {
        success: result.id ? true : false,
      },
    };
  }

  @Get('checkPhone')
  async onCheckPhone(@Query('phone') phone: string): Promise<ResponseConvention<{ success: boolean }>> {
    if (!phone) throw new BadRequestException('手机号不能为空');
    const user = await this.userService.findOneByPhone(phone);
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
      data: {
        success: user && user.isRegister ? false : true,
      },
    };
  }

  @Get('sms/captcha')
  async onGetSmsCaptcha(): Promise<ResponseConvention<CaptchaResult>> {
    const captcha = await this.captchaService.generateCaptcha();
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
      data: captcha,
    };
  }

  @Post('sms/captchaVerify')
  async onSmsCaptchaVerify(@Body() params: CaptchaParamsDto): Promise<ResponseConvention<CaptchaVerifyResult>> {
    const verifyResult = await this.captchaService.verifyCaptcha(params.id, Number(params.x));
    if (!verifyResult.success) {
      this.logger.warn(`Captcha verify failed, captcha id is ${params.id}`);
      throw new BadRequestException({
        code: HttpStatus.BAD_REQUEST,
        message: '验证码错误',
      });
    }
    this.logger.info(`Captcha verify success, send SMS to ${params.phone}`);
    const result = await this.smsService.sendSMS(params.phone);
    if (!result) {
      this.logger.warn(`Send SMS to ${params.phone} failed.`);
      throw new BadRequestException({
        code: HttpStatus.BAD_REQUEST,
        message: '发送短信失败',
      });
    }
    return {
      code: HttpStatus.OK,
      message: HttpStatus[HttpStatus.OK],
      success: true,
      data: {
        success: true,
      },
    };
  }
}
