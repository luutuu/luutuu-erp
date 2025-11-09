import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { OrderSchemaNamespace } from './order.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryAdd, DBFactoryRemove, DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { UserSessionData } from 'src/login/login.interface';
import { Types as MongooseTypes } from 'mongoose';
import { CounterService } from '../counter/counter.service';
import * as dayjs from 'dayjs';
import { DashboardTenderRangeResponseTypedef, OrderStatusEnum, OrderTypeEnum } from './order.interface';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(OrderSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly orderModel: Model<OrderSchemaNamespace.SchemaTypedef>,
    @Inject(forwardRef(() => CounterService))
    private counterService: CounterService
  ) {}

  async collectByDays(
    params: Partial<OrderSchemaNamespace.SchemaTypedef>,
    _days: string[] | undefined
  ): Promise<Record<string, { order: number; total: number }>> {
    let days = _days;
    if (!days) {
      days = [];
      for (let i = 6; i >= 0; i--) {
        days.push(dayjs().subtract(i, 'day').format('YYYY-MM-DD'));
      }
    }

    // 构建日期范围条件
    const dateConditions = days.map((day) => {
      const startOfDay = dayjs(day).startOf('day').valueOf();
      const endOfDay = dayjs(day).endOf('day').valueOf();
      return {
        $and: [{ createtime: { $gte: startOfDay } }, { createtime: { $lte: endOfDay } }],
      };
    });

    // 构建聚合管道
    const pipeline = [
      {
        $match: {
          ...params,
          $or: dateConditions,
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: { $toDate: '$createtime' },
            },
          },
          dailyTotal: { $sum: { $toDouble: '$totalPrice' } },
          orderCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 1,
          orderCount: 1,
          dailyTotal: { $round: ['$dailyTotal', 2] }, // 保留两位小数，避免浮点数精度问题
        },
      },
    ];

    const result = await this.orderModel.aggregate(pipeline).exec();

    // 构建以日期为key的对象返回结果
    const dailyStats: Record<string, { order: number; total: number }> = {};
    days.forEach((day) => {
      const formattedDay = dayjs(day).format('YYYY-MM-DD');
      const found = result.find((item) => item._id === formattedDay);
      dailyStats[day] = found ? { order: found.orderCount, total: found.dailyTotal } : { order: 0, total: 0 };
    });

    return dailyStats;
  }

  async trendByRange(
    params: Partial<OrderSchemaNamespace.SchemaTypedef>,
    range: 'week' | 'month' | 'year' = 'week'
  ): Promise<DashboardTenderRangeResponseTypedef> {
    const now = dayjs();
    let result: any = {};

    switch (range) {
      case 'week': {
        // 本周一到周日
        const thisWeekStart = now.startOf('week').add(1, 'day');
        const thisWeekEnd = now.endOf('week').add(1, 'day');

        // 上周一到周日
        const lastWeekStart = now.subtract(1, 'week').startOf('week').add(1, 'day');
        const lastWeekEnd = now.subtract(1, 'week').endOf('week').add(1, 'day');

        // 构建聚合管道
        const pipeline = [
          {
            $match: {
              ...params,
              $and: [
                { createtime: { $gte: lastWeekStart.startOf('day').valueOf() } },
                { createtime: { $lte: thisWeekEnd.endOf('day').valueOf() } },
              ],
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m-%d',
                  date: { $toDate: '$createtime' },
                },
              },
              dailyTotal: { $sum: { $toDouble: '$totalPrice' } },
              orderCount: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 1,
              orderCount: 1,
              dailyTotal: { $round: ['$dailyTotal', 2] }, // 保留两位小数，避免浮点数精度问题
            },
          },
        ];

        const aggregationResult = await this.orderModel.aggregate(pipeline).exec();

        // 构建本周结果（只包含已经过去的日期）
        const thisWeek: Record<string, { order: number; total: number }> = {};
        for (let i = 0; i < 7; i++) {
          const date = thisWeekStart.add(i, 'day');
          // 如果日期已经过去或就是今天，则包含在结果中
          if (date.isBefore(now, 'day') || date.isSame(now, 'day')) {
            const dateStr = date.format('YYYY-MM-DD');
            const found = aggregationResult.find((item) => item._id === dateStr);
            thisWeek[dateStr] = found ? { order: found.orderCount, total: found.dailyTotal } : { order: 0, total: 0 };
          }
        }

        // 构建上周结果
        const lastWeek: Record<string, { order: number; total: number }> = {};
        for (let i = 0; i < 7; i++) {
          const date = lastWeekStart.add(i, 'day').format('YYYY-MM-DD');
          const found = aggregationResult.find((item) => item._id === date);
          lastWeek[date] = found ? { order: found.orderCount, total: found.dailyTotal } : { order: 0, total: 0 };
        }

        result = {
          last: lastWeek,
          this: thisWeek,
        };

        break;
      }

      case 'month': {
        // 本月1号到最后一天
        const thisMonthStart = now.startOf('month');
        const thisMonthEnd = now.endOf('month');

        // 上月1号到最后一天
        const lastMonthStart = now.subtract(1, 'month').startOf('month');
        const lastMonthEnd = now.subtract(1, 'month').endOf('month');

        // 构建聚合管道
        const pipeline = [
          {
            $match: {
              ...params,
              $and: [
                { createtime: { $gte: lastMonthStart.startOf('day').valueOf() } },
                { createtime: { $lte: thisMonthEnd.endOf('day').valueOf() } },
              ],
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m-%d',
                  date: { $toDate: '$createtime' },
                },
              },
              dailyTotal: { $sum: { $toDouble: '$totalPrice' } },
              orderCount: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 1,
              orderCount: 1,
              dailyTotal: { $round: ['$dailyTotal', 2] }, // 保留两位小数，避免浮点数精度问题
            },
          },
        ];

        const aggregationResult = await this.orderModel.aggregate(pipeline).exec();

        // 构建本月结果（只包含已经过去的日期）
        const thisMonth: Record<string, { order: number; total: number }> = {};
        const thisMonthDays = thisMonthEnd.date();
        for (let i = 0; i < thisMonthDays; i++) {
          const date = thisMonthStart.add(i, 'day');
          // 如果日期已经过去或就是今天，则包含在结果中
          if (date.isBefore(now, 'day') || date.isSame(now, 'day')) {
            const dateStr = date.format('YYYY-MM-DD');
            const found = aggregationResult.find((item) => item._id === dateStr);
            thisMonth[dateStr] = found ? { order: found.orderCount, total: found.dailyTotal } : { order: 0, total: 0 };
          }
        }

        // 构建上月结果
        const lastMonth: Record<string, { order: number; total: number }> = {};
        const lastMonthDays = lastMonthEnd.date();
        for (let i = 0; i < lastMonthDays; i++) {
          const date = lastMonthStart.add(i, 'day').format('YYYY-MM-DD');
          const found = aggregationResult.find((item) => item._id === date);
          lastMonth[date] = found ? { order: found.orderCount, total: found.dailyTotal } : { order: 0, total: 0 };
        }

        result = {
          last: lastMonth,
          this: thisMonth,
        };

        break;
      }

      case 'year': {
        // 今年1月到12月
        const thisYearStart = now.startOf('year');

        // 去年1月到12月
        const lastYearStart = now.subtract(1, 'year').startOf('year');

        // 构建聚合管道
        const pipeline = [
          {
            $match: {
              ...params,
              $and: [
                { createtime: { $gte: lastYearStart.startOf('month').valueOf() } },
                { createtime: { $lte: now.endOf('year').endOf('month').valueOf() } },
              ],
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: '%Y-%m',
                  date: { $toDate: '$createtime' },
                },
              },
              monthlyTotal: { $sum: { $toDouble: '$totalPrice' } },
              orderCount: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 1,
              orderCount: 1,
              monthlyTotal: { $round: ['$monthlyTotal', 2] }, // 保留两位小数，避免浮点数精度问题
            },
          },
        ];

        const aggregationResult = await this.orderModel.aggregate(pipeline).exec();

        // 构建今年结果（只包含已经过去的月份）
        const thisYear: Record<string, { order: number; total: number }> = {};
        for (let i = 0; i < 12; i++) {
          const month = thisYearStart.add(i, 'month');
          // 如果月份已经过去或就是当前月份，则包含在结果中
          if (month.isBefore(now, 'month') || month.isSame(now, 'month')) {
            const monthStr = month.format('YYYY-MM');
            const found = aggregationResult.find((item) => item._id === monthStr);
            thisYear[monthStr] = found
              ? { order: found.orderCount, total: found.monthlyTotal }
              : { order: 0, total: 0 };
          }
        }

        // 构建去年结果
        const lastYear: Record<string, { order: number; total: number }> = {};
        for (let i = 0; i < 12; i++) {
          const month = lastYearStart.add(i, 'month').format('YYYY-MM');
          const found = aggregationResult.find((item) => item._id === month);
          lastYear[month] = found ? { order: found.orderCount, total: found.monthlyTotal } : { order: 0, total: 0 };
        }

        result = {
          last: lastYear,
          this: thisYear,
        };

        break;
      }
    }

    return result;
  }

  async collectUnpaid(params: Partial<OrderSchemaNamespace.SchemaTypedef>) {
    // 未支付的订单状态是 DRAFT (0) 和 PENDING (1)
    const unpaidStatuses = [OrderStatusEnum.DRAFT, OrderStatusEnum.PENDING];

    const matchConditions = {
      ...params,
      status: { $in: unpaidStatuses },
    };

    const pipeline = [
      {
        $match: matchConditions,
      },
      {
        $group: {
          _id: null,
          unpaidCount: { $sum: 1 },
          unpaidTotal: { $sum: { $toDouble: '$totalPrice' } },
        },
      },
      {
        $project: {
          _id: 0,
          unpaidCount: 1,
          unpaidTotal: { $round: ['$unpaidTotal', 2] }, // 保留两位小数，避免浮点数精度问题
        },
      },
    ];

    const result = await this.orderModel.aggregate(pipeline).exec();

    // 如果没有未支付订单，返回默认值
    if (result.length === 0) {
      return {
        unpaidCount: 0,
        unpaidTotal: 0,
      };
    }

    return result[0];
  }

  async findById(id: string): Promise<OrderSchemaNamespace.Data | null> {
    return this.orderModel.findById(new MongooseTypes.ObjectId(id));
  }

  async list(
    queryParams: Partial<OrderSchemaNamespace.DataObject>,
    pagination: Pagination.SearchParams
  ): Promise<Pagination.DataTypeDef<OrderSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10 } = pagination;
    const skip = (pageNo - 1) * pageSize;

    const searchParams = excludeEmptyValue({
      ...queryParams,
      customerName: queryParams.customerName ? { $regex: queryParams.customerName, $options: 'i' } : undefined,
    });

    const [data, total] = await Promise.all([
      this.orderModel
        .aggregate([{ $match: searchParams }, { $sort: { createtime: -1 } }, { $skip: +skip }, { $limit: +pageSize }])
        .exec(),
      this.orderModel.countDocuments(searchParams).exec(),
    ]);
    return {
      rows: data,
      total,
      pageNo,
      pageSize,
      hasMore: skip + data.length < total,
    };
  }

  async create(params: Omit<OrderSchemaNamespace.Meta, 'index'>): Promise<OrderSchemaNamespace.Data> {
    const orderNumber = await this.counterService.getNextSequence({
      name: `${OrderSchemaNamespace.SCHEMA_COLLECTION_NAME}_counters`,
      projectId: params.projectId,
      tenantId: params.tenantId,
    });
    return this.orderModel.create(
      DBFactoryAdd<OrderSchemaNamespace.SchemaTypedef>({
        ...params,
        index: orderNumber,
      })
    );
  }

  async update(id: string, params: Partial<OrderSchemaNamespace.SchemaTypedef>) {
    return this.orderModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<OrderSchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        new: true,
      }
    );
  }

  async delete(id: string, user: UserSessionData) {
    return this.orderModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<OrderSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      }),
      {
        upsert: true,
      }
    );
  }

  async quotationGenerateOrder(_id: string, userId: string): Promise<OrderSchemaNamespace.DataObject | undefined> {
    const quotation = await this.orderModel.findOne({
      _id: new MongooseTypes.ObjectId(_id),
      deleteFlag: false,
    });

    if (!quotation) {
      return undefined;
    }

    // 创建新的正式订单
    const newOrder = await this.orderModel.create(
      DBFactoryAdd<OrderSchemaNamespace.SchemaTypedef>({
        createUser: new MongooseTypes.ObjectId(userId),
        updateUser: new MongooseTypes.ObjectId(userId),
        projectId: quotation.projectId,
        tenantId: quotation.tenantId,
        type: OrderTypeEnum.FORMAL,
        status: OrderStatusEnum.DRAFT,
        customer: quotation.customer,
        customerName: quotation.customerName,
        contact: quotation.contact,
        contactType: quotation.contactType,
        content: quotation.content,
        manager: quotation.manager,
        managerName: quotation.managerName,
        endDate: quotation.endDate,
        subTotalPrice: quotation.subTotalPrice,
        taxes: quotation.taxes,
        taxesName: quotation.taxesName,
        taxesId: quotation.taxesId,
        desc: quotation.desc,
        totalPrice: quotation.totalPrice,
        relatedQuotationId: quotation._id, // 关联的报价单ID
        index: await this.counterService.getNextSequence({
          name: `${OrderSchemaNamespace.SCHEMA_COLLECTION_NAME}_counters`,
          projectId: quotation.projectId,
          tenantId: quotation.tenantId,
        }),
      })
    );

    return newOrder;
  }
}
