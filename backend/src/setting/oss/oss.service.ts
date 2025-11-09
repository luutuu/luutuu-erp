import { Injectable } from '@nestjs/common';
import { GenerateSignatureUrlResponse, STSTokenObjectTypedef } from './oss.interface';
import { ConfigService } from '@nestjs/config';
import { STS } from 'ali-oss';
import * as OSS from 'ali-oss';
import * as shortid from 'shortid';
import * as dayjs from 'dayjs';
import { UserSessionData } from 'src/login/login.interface';

@Injectable()
export class OssService {
  ossClient: OSS;
  bucket: string;
  endpoint: string;
  constructor(private configService: ConfigService) {
    const accessKeyId = this.configService.get<string>('NEST_OSS_ACCESSKEY_ID');
    const accessKeySecret = this.configService.get<string>('NEST_OSS_ACCESSKEY_SECRET');
    const expiration = this.configService.get<string>('NEST_OSS_EXPIRE_TIME');
    const bucket = this.configService.get<string>('NEST_OSS_BUCKET');
    const region = this.configService.get<string>('NEST_OSS_REGION');
    const endpoint = this.configService.get<string>('NEST_OSS_ENDPOINT');
    const ramRoleName = this.configService.get<string>('NEST_OSS_RAM_ROLE_NAME');
    const ramRoleRAN = this.configService.get<string>('NEST_OSS_RAM_ROLE_ARN');

    if (
      !accessKeyId ||
      !accessKeySecret ||
      !bucket ||
      !region ||
      !endpoint ||
      !expiration ||
      !+expiration ||
      !ramRoleRAN ||
      !ramRoleName
    ) {
      throw new Error('OSS configuration is incomplete');
    }
    this.bucket = bucket;
    this.endpoint = endpoint;
    this.ossClient = new OSS({
      accessKeyId: accessKeyId,
      accessKeySecret: accessKeySecret,
      bucket: bucket,
      region: region,
      endpoint: endpoint,
    });
  }

  async getSTSToken(): Promise<STSTokenObjectTypedef> {
    const accessKeyId = this.configService.get<string>('NEST_OSS_ACCESSKEY_ID');
    const accessKeySecret = this.configService.get<string>('NEST_OSS_ACCESSKEY_SECRET');
    const expiration = this.configService.get<string>('NEST_OSS_EXPIRE_TIME');
    const bucket = this.configService.get<string>('NEST_OSS_BUCKET');
    const region = this.configService.get<string>('NEST_OSS_REGION');
    const endpoint = this.configService.get<string>('NEST_OSS_ENDPOINT');
    const ramRoleName = this.configService.get<string>('NEST_OSS_RAM_ROLE_NAME');
    const ramRoleRAN = this.configService.get<string>('NEST_OSS_RAM_ROLE_ARN');

    if (
      !accessKeyId ||
      !accessKeySecret ||
      !bucket ||
      !region ||
      !endpoint ||
      !expiration ||
      !+expiration ||
      !ramRoleRAN ||
      !ramRoleName
    ) {
      throw new Error('OSS configuration is incomplete');
    }

    const sts = new STS({
      // 从环境变量中获取步骤1.1生成的RAM用户的访问密钥（AccessKey ID和AccessKey Secret）。
      accessKeyId: accessKeyId,
      accessKeySecret: accessKeySecret,
    });

    const result = await sts.assumeRole(ramRoleRAN, ``, +expiration, ramRoleName);

    return {
      AccessKeyId: result.credentials.AccessKeyId,
      AccessKeySecret: result.credentials.AccessKeySecret,
      SecurityToken: result.credentials.SecurityToken,
      Expiration: result.credentials.Expiration,
      Bucket: bucket,
      Region: region,
      Endpoint: endpoint,
    };
  }

  async generateSignatureUrl(
    fileName: string,
    headers: any,
    user: UserSessionData
  ): Promise<GenerateSignatureUrlResponse> {
    const id = shortid.generate();
    const date = dayjs();
    const filePath = `${date.format('YYYY-MM-DD')}/${user._id}/${date.format('HH_mm_ss')}_${id}_${fileName}`;
    return {
      uploadUrl: encodeURIComponent(
        // @ts-ignore
        await this.ossClient.signatureUrlV4(
          'PUT',
          3600,
          {
            headers: headers, // 请根据实际发送的请求头设置此处的请求头
          },
          filePath
        )
      ),
      fileUrl: encodeURIComponent(`https://${this.bucket}.${this.endpoint}/${filePath}`),
    };
    // return this.ossClient.asyncSignatureUrl(
    //   `${filePath}/${fileName}`,
    //   {
    //     expires: 3600, // URL有效期为1小时
    //     method: 'PUT', // 使用PUT方法上传文件
    //   }
    // );
  }
}
