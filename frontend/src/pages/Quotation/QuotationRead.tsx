import { OrderContractTypeObject, OrderListItemDataType, OrderStatusEnum } from '@/apis/order';
import Drawer from '@/components/Drawer';
import { Flex, Space, Tag, Typography, Image, Table, Button, Descriptions, Steps } from 'antd';
import { forwardRef, use, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { selectGeneral } from '@/redux/setting';
import store, { useAppSelector } from '@/redux/store';
import { QRCodeSVG } from 'qrcode.react';
import { FilePdfOutlined } from '@ant-design/icons';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import dayjs from 'dayjs';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';

export interface OrderReadProps {
  onCancel?: () => void;
}

export interface OrderReadProvideMembers {
  open: (item: OrderListItemDataType) => void;
  close: () => void;
}

export const OrderRead = forwardRef(({}: OrderReadProps, ref) => {
  const [visible, setVisible] = useState(false);
  const [activeItem, setActiveItem] = useState<OrderListItemDataType>();
  const onCancel = () => {
    setVisible(false);
  };
  const open = (item: OrderListItemDataType) => {
    setActiveItem(item);
    setVisible(true);
  };

  const onDownloadPdf = async () => {
    if (activeItem) orderDetailExport(activeItem);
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
            <Typography.Title level={4} style={{ margin: 0, marginRight: '12px' }}>
              报价单详情
            </Typography.Title>
            <Tag color="#108ee9">#{activeItem?.index}</Tag>
          </Flex>
          <Flex>
            <Button icon={<FilePdfOutlined />} onClick={onDownloadPdf}>
              下载
            </Button>
          </Flex>
        </Flex>
      }
      placement="right"
      width={800}
      onCancel={onCancel}
      open={visible}
      classNames={{
        body: 'read-order-body',
      }}
      footer={undefined}
    >
      <Typography>
        <Typography className="order-detail">
          <Steps
            style={{ marginBottom: '36px' }}
            current={
              activeItem?.status === OrderStatusEnum.QUOTATION_CLOSED ||
              activeItem?.status === OrderStatusEnum.QUOTATION_ACCEPTED ||
              activeItem?.status === OrderStatusEnum.QUOTATION_RESFUSED
                ? 2
                : activeItem?.status === OrderStatusEnum.QUOTATION_PENDING
                  ? 1
                  : 0
            }
            status={
              activeItem?.status === OrderStatusEnum.QUOTATION_CLOSED ||
              activeItem?.status === OrderStatusEnum.QUOTATION_RESFUSED
                ? 'error'
                : activeItem?.status === OrderStatusEnum.QUOTATION_ACCEPTED
                  ? 'finish'
                  : 'process'
            }
            labelPlacement="vertical"
            items={[
              { title: '草稿' },
              { title: '待接受' },
              {
                title:
                  activeItem?.status === OrderStatusEnum.QUOTATION_CLOSED
                    ? '已关闭'
                    : activeItem?.status === OrderStatusEnum.QUOTATION_RESFUSED
                      ? '已拒绝'
                      : activeItem?.status === OrderStatusEnum.QUOTATION_ACCEPTED
                        ? '已接受'
                        : '已接受',
              },
            ]}
          />
          <Descriptions
            items={[
              {
                key: 'customer',
                label: '客户',
                children: activeItem?.customerName,
              },
              {
                key: 'contactType',
                label: '联系类型',
                children: OrderContractTypeObject[activeItem?.contactType!],
              },
              {
                key: 'contact',
                label: '联系方式',
                children: activeItem?.contact,
              },
              {
                key: 'manager',
                label: '负责人',
                children: activeItem?.managerName,
              },
              {
                key: 'endDate',
                label: '截止日期',
                children: dayjs(activeItem?.endDate).format('YYYY-MM-DD'),
              },
              {
                key: 'desc',
                label: '备注',
                children: activeItem?.desc,
              },
            ]}
          />
        </Typography>
        <Typography className="pdf-container">
          <Typography style={{ width: '90%', margin: '0 auto' }}>
            <OrderDetail orderItem={activeItem} />
          </Typography>
        </Typography>
      </Typography>
    </Drawer>
  );
});

export interface OrderDetailProps {
  orderItem?: OrderListItemDataType;
  onLoaded?: () => void;
}

export const OrderDetail = forwardRef<HTMLDivElement, OrderDetailProps>(
  ({ orderItem, onLoaded }: OrderDetailProps, ref) => {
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
            <QRCodeSVG value={orderItem?._id || ''} size={100} />
          </Flex>
        </Flex>
        <Flex justify="space-between" align="flex-end">
          <div>
            <Typography.Title level={3}>报价单</Typography.Title>
            <Typography.Text>编号：#{orderItem?.index}</Typography.Text>
          </div>
          <Flex vertical align="flex-end">
            <Typography.Text style={{ fontWeight: 'bold', marginTop: 12 }}>{company_info.name}</Typography.Text>
            <Typography.Text>{company_info.address}</Typography.Text>
          </Flex>
        </Flex>
        <Table
          style={{ marginTop: '24px' }}
          columns={[
            {
              title: '商品名称',
              key: 'productName',
              dataIndex: 'productName',
            },
            {
              title: '规格',
              key: 'unit',
              dataIndex: 'unit',
            },
            {
              title: '单价',
              key: 'price',
              dataIndex: 'price',
            },
            {
              title: '数量',
              key: 'quantity',
              dataIndex: 'quantity',
            },
            {
              title: '金额',
              key: 'totalPrice',
              dataIndex: 'totalPrice',
            },
          ]}
          dataSource={orderItem?.content}
          pagination={false}
          rowKey="_id"
          size="small"
        />
        <Flex style={{ marginTop: 24 }} justify="space-between">
          <Flex gap={12}>
            <Flex vertical gap={12} align="flex-end">
              <Typography.Text className="font-weight-bold">客户名称：</Typography.Text>
              <Typography.Text className="font-weight-bold">联系方式：</Typography.Text>
              <Typography.Text className="font-weight-bold" disabled>
                负责人：
              </Typography.Text>
            </Flex>
            <Flex vertical gap={12}>
              <Typography.Text>{orderItem?.customerName}</Typography.Text>
              <Typography.Text>{orderItem?.contact || '-'}</Typography.Text>
              <Typography.Text disabled>{orderItem?.managerName}</Typography.Text>
            </Flex>
          </Flex>
          <Flex gap={12}>
            <Flex vertical gap={12}>
              <Typography.Text className="font-weight-bold">小计：</Typography.Text>
              <Typography.Text className="font-weight-bold">税率：</Typography.Text>
              <Typography.Text className="font-weight-bold">合计：</Typography.Text>
            </Flex>
            <Flex vertical gap={12} align="flex-end">
              <Typography.Text>￥{orderItem?.subTotalPrice}</Typography.Text>
              <Typography.Text>{orderItem?.taxes || 0}%</Typography.Text>
              <Typography.Text>￥{orderItem?.totalPrice}</Typography.Text>
            </Flex>
          </Flex>
        </Flex>
      </div>
    );
  }
);

// 导出详情
export const Export = ({ orderItem, fallback }: { orderItem: OrderListItemDataType; fallback: () => void }) => {
  const orderDetailRef = useRef<HTMLDivElement>(null);
  const onLoaded = () => {
    if (orderDetailRef.current) {
      html2pdf()
        .set({
          margin: 10,
          filename: `报价单#${orderItem.index}详情.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 1.5 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          // @ts-ignore
          useCORS: true,
        })
        .from(orderDetailRef.current)
        .save();
      fallback();
    }
  };
  return (
    <Provider store={store}>
      <OrderDetail ref={orderDetailRef} orderItem={orderItem} onLoaded={onLoaded} />
    </Provider>
  );
};

export const orderDetailExport = (orderItem: OrderListItemDataType) => {
  const element = document.createElement('div');
  element.style.display = 'none';
  const root = createRoot(element);
  document.body.appendChild(element);
  root.render(
    <Export
      orderItem={orderItem}
      fallback={() => {
        root.unmount();
        element.remove();
      }}
    />
  );
};
