import { OrderContentItemTypdef, OrderListItemDataType } from '@/apis/order';
import { PaymentListItemDataType } from '@/apis/payment';
import { G2Chart, G2ChartProviderMembers } from '@/components/Chart';
import { selectDashboardCustomer, selectDashboardOrder, selectDashboardPayment } from '@/redux/dashboard';
import { readCustomerCollectAction } from '@/redux/dashboard/customer.actions';
import {
  readOrderCollectAction,
  readOrderTableCardDataAction,
  readOrderTrendAction,
  readOrderUnpaidAction,
} from '@/redux/dashboard/order.actions';
import { orderActions as dashboardOrderAction } from '@/redux/dashboard/order.slice';
import { readPaymentTableCardDataAction } from '@/redux/dashboard/payment.actions';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { Result, Button, Row, Col, Card, Segmented, Statistic, Flex, Table, Tag, Space } from 'antd';
import { Content } from 'antd/es/layout/layout';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router';

const SellCard = () => {
  const sellChartRef = useRef<G2ChartProviderMembers>(null);
  const { totals, todayTotals } = useAppSelector(selectDashboardOrder);

  useEffect(() => {
    if (!sellChartRef.current) return;
    const chart = sellChartRef.current.getChartRef();
    if (!chart) return;
    chart.setOption({
      series: [
        {
          data: totals, // 只更新 data 字段
        },
      ],
    });
  }, [totals]);

  useEffect(() => {
    if (!sellChartRef.current) return;
    const chart = sellChartRef.current.getChartRef();
    if (!chart) return;
    chart.setOption({
      xAxis: {
        type: 'category',
        boundaryGap: false,
        show: false,
      },
      yAxis: {
        type: 'value',
        show: false,
      },
      animationDuration: 300,
      grid: {
        left: 0, // 左边距（可设为 0 或具体数值，如 '5%'）
        right: 0, // 右边距
        top: 0, // 上边距
        bottom: 0, // 下边距
        containLabel: false, // 若不需要显示轴标签，设为 false 可进一步压缩留白
      },
      series: [
        {
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 0,
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: 'rgb(24, 144, 255)',
              },
              {
                offset: 1,
                color: 'rgb(255, 255, 255)',
              },
            ]),
          },
          emphasis: {
            focus: 'series',
          },
        },
      ],
    });
  }, []);
  return (
    <Card title="销售额" variant="borderless">
      <Row gutter={16}>
        <Col span={8}>
          <Statistic title="今日" valueStyle={{ color: '#1890ff' }} value={todayTotals || 0} />
        </Col>
        <Col span={16}>
          <G2Chart ref={sellChartRef} />
        </Col>
      </Row>
    </Card>
  );
};

export const OrderCard = () => {
  const orderChartRef = useRef<G2ChartProviderMembers>(null);
  const { orders, todayOrders } = useAppSelector(selectDashboardOrder);

  useEffect(() => {
    if (!orderChartRef.current) return;
    const chart = orderChartRef.current.getChartRef();
    if (!chart) return;
    chart.setOption({
      series: [
        {
          data: orders, // 只更新 data 字段
        },
      ],
    });
  }, [orders]);

  useEffect(() => {
    if (!orderChartRef.current) return;
    const chart = orderChartRef.current.getChartRef();
    if (!chart) return;
    chart.setOption({
      xAxis: {
        type: 'category',
        boundaryGap: false,
        show: false,
      },
      yAxis: {
        type: 'value',
        show: false,
      },
      animationDuration: 300,
      grid: {
        left: 0, // 左边距（可设为 0 或具体数值，如 '5%'）
        right: 0, // 右边距
        top: 0, // 上边距
        bottom: 0, // 下边距
        containLabel: false, // 若不需要显示轴标签，设为 false 可进一步压缩留白
      },
      series: [
        {
          type: 'line',
          smooth: true,
          lineStyle: {
            width: 0,
          },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: '#9933CC',
              },
              {
                offset: 0.5,
                color: '#CC99E6',
              },
              {
                offset: 1,
                color: '#fff',
              },
            ]),
          },
          emphasis: {
            focus: 'series',
          },
        },
      ],
    });
  });
  return (
    <Card title="订单" variant="borderless">
      <Row gutter={16}>
        <Col span={8}>
          <Statistic title="今日" valueStyle={{ color: '#9933CC' }} value={todayOrders || 0} />
        </Col>
        <Col span={16}>
          <G2Chart ref={orderChartRef} />
        </Col>
      </Row>
    </Card>
  );
};

export const UnpaidCard = () => {
  const { unpaidCount, unpaidTotal } = useAppSelector(selectDashboardOrder);
  return (
    <Card title="未付款" variant="borderless">
      <Row gutter={16}>
        <Col span={10}>
          <Statistic title="订单数量" value={unpaidCount || 0} valueStyle={{ color: '#CC0033' }} />
        </Col>
        <Col span={14}>
          <Statistic title="总额" value={unpaidTotal || 0} valueStyle={{ color: '#CC0033' }} />
        </Col>
      </Row>
    </Card>
  );
};

export const TrendCard = () => {
  const trendChartRef = useRef<G2ChartProviderMembers>(null);
  const { trendRange, trendViewType, trendWeekData, trendMonthData, trendYearData } =
    useAppSelector(selectDashboardOrder);
  const dispatch = useAppDispatch();
  const colors = ['rgb(49, 120, 227)', 'rgb(169, 208, 227)'];

  const trendData = useMemo(() => {
    if (trendRange === 'year') {
      return trendYearData;
    } else if (trendRange === 'month') {
      return trendMonthData;
    } else {
      return trendWeekData;
    }
  }, [trendRange, trendWeekData, trendMonthData, trendYearData]);

  const getTrendXAxisData = useCallback(
    (key: 'last' | 'this') => {
      if (trendRange === 'year') {
        return Object.keys(trendYearData[key]).map((item) => dayjs(item).format('M'));
      } else if (trendRange === 'month') {
        return Object.keys(trendMonthData[key]).map((item) => dayjs(item).format('D'));
      } else {
        return Object.keys(trendWeekData[key]).map((item) => dayjs(item).format('ddd'));
      }
    },
    [trendRange, trendWeekData, trendMonthData, trendYearData]
  );

  const getTrendSeriesData = useCallback(
    (key: 'last' | 'this') => {
      if (trendRange === 'year') {
        return Object.values(trendYearData[key]).map((item) => item[trendViewType]);
      } else if (trendRange === 'month') {
        return Object.values(trendMonthData[key]).map((item) => item[trendViewType]);
      } else {
        return Object.values(trendWeekData[key]).map((item) => item[trendViewType]);
      }
    },
    [trendRange, trendViewType, trendWeekData, trendMonthData, trendYearData]
  );

  useEffect(() => {
    if (!trendChartRef.current) return;
    const chart = trendChartRef.current.getChartRef();
    if (!chart) return;
    const defaultXAxisData = getTrendXAxisData('last').map(
      (item) => `${item}${trendRange === 'month' ? '日' : trendRange === 'year' ? '月' : ''}`
    );
    const lastXAxisData = defaultXAxisData.map(
      (item) => `${trendRange === 'week' ? '上' : trendRange === 'month' ? '上月' : '去年'}${item}`
    );
    const thisXAxisData = defaultXAxisData;
    const lastSeriesData = getTrendSeriesData('last');
    const thisSeriesData = getTrendSeriesData('this');
    chart.setOption({
      tooltip: {
        trigger: 'none',
        axisPointer: {
          type: 'cross',
        },
      },
      color: colors,
      animationDuration: 300,
      legend: {
        bottom: 0,
      },
      grid: {
        top: 24,
        left: 72,
        right: 24,
        bottom: 60,
      },
      xAxis: [
        {
          data: thisXAxisData,
          type: 'category',
          axisTick: {
            alignWithLabel: true,
          },
          axisLine: {
            onZero: false,
            lineStyle: {
              color: colors[0],
              width: 2,
            },
          },
          axisPointer: {
            label: {
              formatter: function (params: any) {
                return `${params.value}： ${(params.seriesData.length ? params.seriesData[0].data : '') || 0}`;
              },
            },
          },
        },
        {
          data: lastXAxisData,
          type: 'category',
          axisTick: {
            alignWithLabel: true,
          },
          axisLine: {
            onZero: false,
            lineStyle: {
              color: colors[1],
              width: 2,
            },
          },
          axisPointer: {
            label: {
              formatter: function (params: any) {
                return '' + params.value + (params.seriesData.length ? '：' + params.seriesData[0].data : '');
              },
            },
          },
        },
      ],
      yAxis: {
        type: 'value',
      },
      series: [
        {
          type: 'line',
          smooth: true,
          name: trendRange === 'week' ? '本周' : trendRange === 'month' ? '本月' : '本年',
          data: thisSeriesData,
          lineStyle: {
            color: colors[0],
          },
        },
        {
          type: 'line',
          data: lastSeriesData,
          xAxisIndex: 1,
          smooth: true,
          lineStyle: {
            color: colors[1],
          },
          name: trendRange === 'week' ? '上周' : trendRange === 'month' ? '上月' : '去年',
        },
      ],
    });
  }, [trendRange, trendViewType, trendData]);

  const onChangeTrendRange = useCallback((range: 'week' | 'month' | 'year') => {
    dispatch(readOrderTrendAction(range));
  }, []);

  const onChangeTrendViewType = useCallback((viewType: 'order' | 'total') => {
    dispatch(dashboardOrderAction.onChangeTrendViewType(viewType));
  }, []);

  return (
    <Card
      title="销售趋势"
      variant="borderless"
      extra={
        <Space size={12}>
          <Segmented<'week' | 'month' | 'year'>
            options={[
              {
                label: '周视图',
                value: 'week',
              },
              {
                label: '月视图',
                value: 'month',
              },
              {
                label: '年视图',
                value: 'year',
              },
            ]}
            value={trendRange}
            onChange={onChangeTrendRange}
          />
          <Segmented<'order' | 'total'>
            options={[
              {
                label: '订单量',
                value: 'order',
              },
              {
                label: '销售额',
                value: 'total',
              },
            ]}
            value={trendViewType}
            onChange={onChangeTrendViewType}
          />
        </Space>
      }
    >
      <G2Chart ref={trendChartRef} style={{ height: '300px', width: '100%' }} />
    </Card>
  );
};

const CustomerCard = () => {
  const customerChartRef = useRef<G2ChartProviderMembers>(null);

  const {
    customerTotal,
    customerCompany,
    customerDeleted,
    customerPersonal,
    potentialTotal,
    potentialCompany,
    potentialDeleted,
    potentialPersonal,
    loading,
  } = useAppSelector(selectDashboardCustomer);

  useEffect(() => {
    if (!customerChartRef.current) return;
    const chart = customerChartRef.current.getChartRef();
    if (!chart) return;

    chart.setOption({
      legend: {
        top: 'bottom',
      },
      tooltip: {
        trigger: 'item',
      },
      series: [
        {
          type: 'pie',
          center: ['50%', '40%'],
          radius: ['40%', '80%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 16,
              fontWeight: 'bold',
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            { value: customerCompany, name: '正式客户（公司）' },
            { value: customerPersonal, name: '正式客户（个人）' },
            { value: potentialCompany, name: '潜在客户（公司）' },
            { value: potentialPersonal, name: '潜在客户（个人）' },
            { value: customerDeleted, name: '流失客户（正式）' },
            { value: potentialDeleted, name: '流失客户（潜在）' },
          ],
        },
      ],
    });
  }, [customerCompany, customerPersonal, potentialCompany, potentialPersonal, customerDeleted, potentialDeleted]);
  return (
    <Card variant="borderless">
      <G2Chart ref={customerChartRef} style={{ height: '355px', width: '100%' }} />
    </Card>
  );
};

const OrderTableCard = () => {
  const { tableCardData: data, tableCardLoading } = useAppSelector(selectDashboardOrder);
  const columns = [
    {
      title: '编号',
      dataIndex: 'index',
      key: 'index',
      width: 60,
      render: (value: number) => {
        return <Tag color="#108ee9">#{value}</Tag>;
      },
    },
    {
      title: '客户',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: '负责人',
      dataIndex: 'managerName',
      key: 'managerName',
    },
    {
      title: '商品总数',
      dataIndex: 'content',
      key: 'content',
      render: (value: OrderContentItemTypdef[]) => {
        return value.reduce((acc, cur) => acc + cur.quantity, 0);
      },
    },
    {
      title: '税后总额',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (value: string) => {
        return value;
      },
    },
    {
      title: '已付款金额',
      dataIndex: 'payAmount',
      key: 'payAmount',
      render: (value: string) => {
        return value || '0';
      },
    },
  ];
  return (
    <Card title="最近订单" variant="borderless" loading={tableCardLoading} extra={<Link to={'/app/order'}>更多</Link>}>
      <Table<OrderListItemDataType> columns={columns} dataSource={data} pagination={false} />
    </Card>
  );
};

const PaymentTableCard = () => {
  const { tableData: data, loading } = useAppSelector(selectDashboardPayment);
  const columns = [
    {
      title: '订单编号',
      dataIndex: 'orderIndex',
      key: 'orderIndex',
      width: 100,
      render: (value: number) => {
        return <Tag color="#108ee9">#{value}</Tag>;
      },
    },
    {
      title: '客户名称',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: '负责人',
      dataIndex: 'managerName',
      key: 'managerName',
    },
    {
      title: '付款方式',
      dataIndex: 'paymodeName',
      key: 'paymodeName',
    },
    {
      title: '付款金额',
      dataIndex: 'value',
      key: 'value',
    },
    {
      title: '支付时间',
      dataIndex: 'payDate',
      key: 'payDate',
      width: 180,
      render: (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm:ss'),
    },
  ];
  return (
    <Card title="最近付款" variant="borderless" loading={loading} extra={<Link to={'/app/payment'}>更多</Link>}>
      <Table<PaymentListItemDataType> columns={columns} dataSource={data} pagination={false} />
    </Card>
  );
};

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(readOrderCollectAction());
    dispatch(readOrderTrendAction());
    dispatch(readOrderUnpaidAction());
    dispatch(readCustomerCollectAction());
    dispatch(readOrderTableCardDataAction());
    dispatch(readPaymentTableCardDataAction());
  }, [dispatch]);

  return (
    <Content
      style={{
        padding: '24px',
        height: '100%',
        background: 'linear-gradient(to bottom, #ffffff 10%,  #f0f0f0 50%, #f0f0f0 100% )',
      }}
    >
      <Row gutter={16}>
        <Col span={8}>
          <SellCard />
        </Col>
        <Col span={8}>
          <OrderCard />
        </Col>
        <Col span={8}>
          <UnpaidCard />
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: '16px' }}>
        <Col span={16}>
          <TrendCard />
        </Col>
        <Col span={8}>
          <CustomerCard />
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: '16px' }}>
        <Col span={12}>
          <OrderTableCard />
        </Col>
        <Col span={12}>
          <PaymentTableCard />
        </Col>
      </Row>
    </Content>
  );
};
export default Dashboard;
