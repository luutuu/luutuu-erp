import client from '../setting.client';
import successHandler from '../handlers/successHandler';
import errorHandler from '../handlers/errorHandler';

export interface STSTokenObjectTypedef {
  AccessKeyId: string;
  AccessKeySecret: string;
  SecurityToken: string;
  Expiration: string;
  Bucket: string;
  Region: string;
  Endpoint: string;
}
export const getSTSToken = async (): Promise<ApisResponseConvention<STSTokenObjectTypedef>> => {
  try {
    const response = await client.get<ResponseConvention<STSTokenObjectTypedef>>('/setting/oss/getSTSToken');
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface GenerateSignatureUrlResponse {
  uploadUrl: string;
  fileUrl: string;
}
export const generateSignatureUrl = async (
  fileName: string
): Promise<ApisResponseConvention<GenerateSignatureUrlResponse>> => {
  try {
    const response = await client.get<ResponseConvention<GenerateSignatureUrlResponse>>(
      '/setting/oss/generateSignatureUrl',
      {
        params: {
          fileName,
        },
      }
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
