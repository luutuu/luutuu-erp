import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';
import { UserSchemaNamespace } from 'src/user/user.schema';

export class RegisterParamsDto {
  @IsString()
  name: string;

  @IsString({ message: '手机号必须是字符串类型' })
  @Matches(/^1[3-9]\d{9}$/, {
    message: '手机号格式不正确，请输入有效的11位手机号',
  })
  phone: string;

  @IsString()
  password: string;

  @IsString()
  smsCode: string;

  @IsString()
  password2: string;

  tenantId?: string;

  isRoot?: boolean;
}

export class LoginParamsDto implements Partial<UserSchemaNamespace.Meta> {
  @IsString({ message: '手机号必须是字符串类型' })
  @Matches(/^1[3-9]\d{9}$/, {
    message: '手机号格式不正确，请输入有效的11位手机号',
  })
  phone: string;

  @IsNotEmpty()
  password: string;

  remember: boolean;
}

export interface JWTEncodeParams {
  id: string;
  loginTime: number;
}

export interface UserSessionData extends Pick<UserSchemaNamespace.Meta, 'phone' | 'name' | 'isRoot'> {
  _id: string;
  remember: boolean;
  token: string;
  renewToken?: string;
  tenantId: string;
  orgId: string;
  roles: string[];
}

export class CaptchaParamsDto {
  @IsString()
  id: string;

  @IsString()
  x: string;

  @IsString({ message: '手机号必须是字符串类型' })
  @Matches(/^1[3-9]\d{9}$/, {
    message: '手机号格式不正确，请输入有效的11位手机号',
  })
  phone: string;
}

export interface CaptchaVerifyResult {
  success: boolean;
}
