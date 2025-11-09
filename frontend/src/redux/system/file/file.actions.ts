import { generateSignatureUrl, getSTSToken } from '@/apis/setting/oss';
import { AppDispatch, AppGetState } from '@/redux/store';
import { fileActions } from './file.slice';
import { selectFile } from '../system';
import OSS from 'ali-oss';
import axiosClient from '@/apis/app.client';

export const getOssConfigAction = () => async (dispatch: AppDispatch) => {
  const ossConfig = await getSTSToken();
  if (!ossConfig.data) {
    throw new Error('Failed to get OSS configuration');
  }
  dispatch(fileActions.onGetOssConfigSuccess(ossConfig.data));
  return ossConfig.data;
};

export const ossUploadFileAction = (files: File[]) => async (dispatch: AppDispatch, getState: AppGetState) => {
  let ossConfig = selectFile(getState()).ossConfig;
  if (!ossConfig) {
    ossConfig = await dispatch(getOssConfigAction());
  }
  const ossClient = await new OSS({
    region: ossConfig?.Region, // 例如: oss-cn-hangzhou
    accessKeyId: ossConfig?.AccessKeyId,
    accessKeySecret: ossConfig?.AccessKeySecret,
    bucket: ossConfig?.Bucket,
    endpoint: ossConfig?.Endpoint,
  });

  ossClient.useBucket(ossConfig?.Bucket);
  // Assuming you have a function to handle the actual file upload
  // This function should use the OSS config to upload the file
};

export const ossPreSignedUrlUpload =
  (file: File) =>
  async (dispatch: AppDispatch, getState: AppGetState): Promise<string> => {
    const fileName = file.name;
    const signatureUrl = await generateSignatureUrl(fileName);
    if (!signatureUrl.data) throw signatureUrl;
    await axiosClient.put(decodeURIComponent(signatureUrl.data.uploadUrl), file, {
      headers: {
        'Content-Type': 'application/octet-stream',
      },
    });
    return decodeURIComponent(signatureUrl.data.fileUrl);
  };

export const uploadFileAction = (file: File) => async (dispatch: AppDispatch, getState: AppGetState) => {
  // return dispatch(ossUploadFileAction([]));
  return dispatch(ossPreSignedUrlUpload(file));
};
