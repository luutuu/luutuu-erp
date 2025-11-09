import { useAppDispatch } from '@/redux/store';
import { uploadFileAction } from '@/redux/system/file/file.actions';
import { PlusOutlined } from '@ant-design/icons';
import { message, Upload, UploadFile, UploadProps, Image } from 'antd';
import { RcFile } from 'antd/es/upload';
import { useEffect, useState } from 'react';

export interface UploadImagesProps {
  onChange?: (fileList: UploadFile[]) => void;
  value?: UploadFile[];
}

export const UploadImages = ({ onChange, value }: UploadImagesProps) => {
  const [fileList, setFileList] = useState<UploadFile[]>(value || []);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const dispatch = useAppDispatch();

  useEffect(() => {
    setFileList(value || []);
  }, [value]);

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList);
    if (onChange) {
      onChange(
        newFileList.map((item) => ({
          url: item.url || item.response,
          name: item.name,
          uid: item.uid,
        }))
      );
    }
  };

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>点击上传</div>
    </button>
  );

  const beforeUpload = async (file: RcFile) => {
    // 验证文件（可选）
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('只能上传 JPG/PNG 文件！');
      return false;
    }

    if (file.size / 1024 / 1024 > 2) {
      // 限制文件大小为 2MB
      message.error('文件大小不能超过 2MB！');
      throw new Error('文件大小不能超过 2MB！');
    }
    return true;
  };

  const customRequest: UploadProps['customRequest'] = async ({ file, onSuccess, onError }) => {
    // 使用最新的 action 发起请求
    try {
      if (typeof file === 'string') {
        throw new Error('请选择文件！');
      }

      if ('name' in file) {
        const result = await dispatch(uploadFileAction(new File([file], file.name)));
        onSuccess?.(result);
      } else {
        throw new Error('文件缺少 name 属性，无法上传');
      }
    } catch (e: any) {
      onError?.(e);
    }
  };

  const handlePreview = async (file: UploadFile) => {
    setPreviewImage(file.url || file.response || '');
    setPreviewOpen(true);
  };

  return (
    <>
      <Upload
        accept=".jpg,.jpeg,.png"
        listType="picture-card"
        fileList={fileList}
        onPreview={handlePreview}
        onChange={handleChange}
        beforeUpload={beforeUpload}
        customRequest={customRequest}
      >
        {fileList.length >= 8 ? null : uploadButton}
      </Upload>
      {previewImage && (
        <Image
          wrapperStyle={{ display: 'none' }}
          preview={{
            visible: previewOpen,
            onVisibleChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage(''),
          }}
          src={previewImage}
        />
      )}
    </>
  );
};
