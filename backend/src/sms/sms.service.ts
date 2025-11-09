import { Inject, Injectable } from '@nestjs/common';
import Dysmsapi20170525, * as $Dysmsapi20170525 from '@alicloud/dysmsapi20170525';
import * as $OpenApi from '@alicloud/openapi-client';
import * as $Util from '@alicloud/tea-util';
import Credential from '@alicloud/credentials';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class SmsService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    private configService: ConfigService,
    @Inject(CACHE_MANAGER)
    private cacheManager: CacheManager
  ) {}

  createClient(): Dysmsapi20170525 {
    // 工程代码建议使用更安全的无AK方式，凭据配置方式请参见：https://help.aliyun.com/document_detail/378664.html。
    // @ts-ignore
    let credential = new Credential({
      // 凭证类型。
      type: 'access_key',
      // 设置accessKeyId值，此处已从环境变量中获取accessKeyId为例。
      accessKeyId: this.configService.get<string>('NEST_ALIYUN_SMS_ACCESS_KEY_ID'),
      // 设置accessKeySecret值，此处已从环境变量中获取accessKeySecret为例。
      accessKeySecret: this.configService.get<string>('NEST_ALIYUN_SMS_ACCESS_KEY_SECRET'),
    });
    let config = new $OpenApi.Config({
      credential: credential,
    });
    // Endpoint 请参考 https://api.aliyun.com/product/Dysmsapi
    config.endpoint = `dysmsapi.aliyuncs.com`;
    return new Dysmsapi20170525(config);
  }

  async sendSMS(phone: string): Promise<boolean> {
    const client = this.createClient();
    const code = this.generateVerifyCode();
    let sendSmsRequest = new $Dysmsapi20170525.SendSmsRequest({
      phoneNumbers: phone,
      signName: '郑州鹭途科技',
      templateCode: 'SMS_324536836',
      templateParam: JSON.stringify({ code }),
    });
    try {
      // 复制代码运行请自行打印 API 的返回值
      const response = await client.sendSmsWithOptions(sendSmsRequest, new $Util.RuntimeOptions({}));
      if (response.body && 'code' in response.body && response.body.code !== 'OK') {
        throw new Error(`Send SMS failed: ${response.body.message}, code: ${response.body.code}`);
      }
      // 将验证码存入缓存，设置过期时间为5分钟
      await this.cacheManager.set(
        `SMS:${phone}`,
        {
          code,
          tryCount: 0,
        },
        5 * 60 * 1000
      );
      this.logger.info(`SMS sent successfully to ${phone}, code: ${code}`);
      return true;
    } catch (error) {
      // 此处仅做打印展示，请谨慎对待异常处理，在工程项目中切勿直接忽略异常。
      // 错误 message
      this.logger.error(error);
      return false;
    }
  }

  async verifySMS(phone: string, code: string): Promise<boolean> {
    // 从缓存中获取验证码
    const smsData = await this.cacheManager.get<{ code: string; tryCount: number }>(`SMS:${phone}`);
    if (!smsData) {
      this.logger.warn(`No SMS data found for phone: ${phone}`);
      return false;
    }
    // 检查验证码是否正确
    if (smsData.code !== code) {
      smsData.tryCount += 1; // 增加尝试次数
      // 如果尝试次数超过5次，删除缓存
      if (smsData.tryCount > 5) {
        await this.cacheManager.del(`SMS:${phone}`);
        this.logger.warn(`SMS verification failed for phone: ${phone}, too many attempts.`);
        return false;
      }
      this.logger.warn(`SMS verification failed for phone: ${phone}, code: ${code}`);
      return false;
    }
    this.logger.info(`SMS verification successful for phone: ${phone}, code: ${code}`);
    // 验证成功，删除缓存中的验证码
    await this.cacheManager.del(`SMS:${phone}`);
    return true;
  }

  generateVerifyCode() {
    const code = Math.floor(Math.random() * 10000);
    // 确保结果是4位数，不足的前面补0
    return code.toString().padStart(4, '0');
  }
}
