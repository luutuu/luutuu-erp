import Drawer from '@/components/Drawer';
import {
  Flex,
  Space,
  Tag,
  Typography,
  Image,
  Table,
  Button,
  Descriptions,
  Steps,
  Divider,
  Col,
  Row,
  Statistic,
} from 'antd';
import { forwardRef, use, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { selectGeneral } from '@/redux/setting';
import store, { useAppSelector } from '@/redux/store';
import { QRCodeSVG } from 'qrcode.react';
import { FilePdfOutlined } from '@ant-design/icons';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import dayjs from 'dayjs';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { PaymentListItemDataType } from '@/apis/payment';
import Decimal from 'decimal.js';

export interface PaymentReadProps {
  onCancel?: () => void;
}

export interface PaymentReadProvideMembers {
  open: (item: PaymentListItemDataType) => void;
  close: () => void;
}

export const PaymentRead = forwardRef(({}: PaymentReadProps, ref) => {
  const [visible, setVisible] = useState(false);
  const [activeItem, setActiveItem] = useState<PaymentListItemDataType>();
  const onCancel = () => {
    setVisible(false);
  };
  const open = (item: PaymentListItemDataType) => {
    setActiveItem(item);
    setVisible(true);
  };

  const onDownloadPdf = async () => {
    if (activeItem) paymentDetailExport(activeItem);
  };

  useImperativeHandle(ref, () => ({
    open,
    close: onCancel,
  }));
  return (
    <Drawer
      title={
        <Flex justify="space-between">
          <Flex align="center">
            <Tag color="#108ee9">#{activeItem?.orderIndex}</Tag>
            <Typography.Title level={4} style={{ margin: 0, marginRight: '12px' }}>
              订单付款详情
            </Typography.Title>
          </Flex>
          <Flex>
            <Button icon={<FilePdfOutlined />} onClick={onDownloadPdf}>
              下载
            </Button>
          </Flex>
        </Flex>
      }
      placement="right"
      width={700}
      onCancel={onCancel}
      open={visible}
      classNames={{
        body: 'read-payment-body',
      }}
      footer={undefined}
    >
      <Typography style={{ height: '100%' }}>
        <Typography className="pdf-container">
          <Typography style={{ width: '90%', margin: '0 auto' }}>
            <PaymentDetail paymentItem={activeItem} />
          </Typography>
        </Typography>
      </Typography>
    </Drawer>
  );
});

export interface PaymentDetailProps {
  paymentItem?: PaymentListItemDataType;
  onLoaded?: () => void;
}

export const PaymentDetail = forwardRef<HTMLDivElement, PaymentDetailProps>(
  ({ paymentItem, onLoaded }: PaymentDetailProps, ref) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const {
      settings: { company_info },
    } = useAppSelector(selectGeneral);

    const onLoad = () => {
      if (imageRef.current && imageRef.current.src.startsWith('http')) {
        const canvas = document.createElement('canvas');
        canvas.width = imageRef.current.naturalWidth;
        canvas.height = imageRef.current.naturalHeight;

        // 将图片绘制到 canvas 上
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(imageRef.current, 0, 0);

        // 转换为 Base64
        const base64Data = canvas.toDataURL('image/png', 1);

        imageRef.current.src = base64Data;
        if (onLoaded) onLoaded();
      }
    };

    return (
      <div ref={ref} style={{ padding: '24px', background: '#fff' }}>
        <Flex justify="space-between" align="center">
          <Flex vertical justify="space-between">
            <img crossOrigin="anonymous" src={company_info.logo} height={50} ref={imageRef} onLoad={onLoad} />
          </Flex>
          <Flex vertical>
            <QRCodeSVG value={paymentItem?._id || ''} size={100} />
          </Flex>
        </Flex>
        <Flex justify="space-between" align="flex-end">
          <Flex vertical align="flex-end">
            <Typography.Title level={3}>付款收据</Typography.Title>
          </Flex>
          <Flex vertical align="flex-end">
            <Typography.Text style={{ fontWeight: 'bold', marginTop: 12 }}>{company_info.name}</Typography.Text>
            <Typography.Text>{company_info.address}</Typography.Text>
          </Flex>
        </Flex>
        <Divider />
        <Descriptions title="付款信息">
          <Descriptions.Item label="订单编号">#{paymentItem?.orderIndex}</Descriptions.Item>
          <Descriptions.Item label="客户">{paymentItem?.customerName}</Descriptions.Item>
          <Descriptions.Item label="负责人">{paymentItem?.managerName}</Descriptions.Item>
          <Descriptions.Item label="备注" span={24}>
            {paymentItem?.desc}
          </Descriptions.Item>
        </Descriptions>
        <Divider />
        <Flex justify="flex-end" style={{ paddingRight: 24 }}>
          <Statistic
            title="本次付款金额"
            value={`￥${new Decimal(paymentItem?.value || 0).toFixed(2, Decimal.ROUND_DOWN)}`}
          />
        </Flex>
      </div>
    );
  }
);

// 导出详情
export const Export = ({ paymentItem, fallback }: { paymentItem: PaymentListItemDataType; fallback: () => void }) => {
  const paymentDetailRef = useRef<HTMLDivElement>(null);
  const onLoaded = () => {
    if (paymentDetailRef.current) {
      html2pdf()
        .set({
          margin: 10,
          filename: `订单#${paymentItem.orderIndex}付款详情.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 1.5 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          // @ts-ignore
          useCORS: true,
        })
        .from(paymentDetailRef.current)
        .save();
      fallback();
    }
  };
  return (
    <Provider store={store}>
      <PaymentDetail ref={paymentDetailRef} paymentItem={paymentItem} onLoaded={onLoaded} />
    </Provider>
  );
};

export const paymentDetailExport = (paymentItem: PaymentListItemDataType) => {
  const element = document.createElement('div');
  element.style.display = 'none';
  const root = createRoot(element);
  document.body.appendChild(element);
  root.render(
    <Export
      paymentItem={paymentItem}
      fallback={() => {
        root.unmount();
        element.remove();
      }}
    />
  );
};
