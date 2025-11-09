import { IsString } from "class-validator";


export interface STSTokenObjectTypedef {
  AccessKeyId: string,
  AccessKeySecret: string,
  SecurityToken: string,
  Expiration: string,
  Bucket: string,
  Region: string,
  Endpoint: string,
}

export class GenerateSignatureUrlParamsDto {
  @IsString()
  fileName: string;
}

export interface GenerateSignatureUrlResponse {
  uploadUrl: string;
  fileUrl: string;
}
