import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';
import { excludeEmptyValue, DBFactoryAdd, DBFactoryUpdate, DBFactoryRemove } from 'src/_utils/schema.operation';
import { PaymentSchemaNamespace } from './payment.schema';
import { Types as MongooseTypes } from 'mongoose';
import Decimal from 'decimal.js';
import { OrderProviderService } from '../order/order.provider.service';

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(PaymentSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly paymentModel: Model<PaymentSchemaNamespace.SchemaTypedef>,
    @Inject(forwardRef(() => OrderProviderService))
    private orderProviderService: OrderProviderService
  ) {}

  async list(
    queryParams: Partial<PaymentSchemaNamespace.DataObject>,
    pagination: Pagination.SearchParams
  ): Promise<Pagination.DataTypeDef<PaymentSchemaNamespace.Data[]>> {
    const { pageNo = 1, pageSize = 10 } = pagination;
    const skip = (pageNo - 1) * pageSize;

    const searchParams = excludeEmptyValue({
      ...queryParams,
      customerName: queryParams.customerName ? { $regex: queryParams.customerName, $options: 'i' } : undefined,
    });

    const [data, total] = await Promise.all([
      this.paymentModel
        .aggregate([{ $match: searchParams }, { $sort: { createtime: -1 } }, { $skip: +skip }, { $limit: +pageSize }])
        .exec(),
      this.paymentModel.countDocuments(searchParams).exec(),
    ]);
    return {
      rows: data,
      total,
      pageNo,
      pageSize,
      hasMore: skip + data.length < total,
    };
  }

  async create(params: Omit<PaymentSchemaNamespace.Meta, 'index'>): Promise<PaymentSchemaNamespace.Data> {
    const createResult = await this.paymentModel.create(DBFactoryAdd<PaymentSchemaNamespace.SchemaTypedef>(params));

    await this.calculateOrderPayment(createResult.order.toString());

    return createResult;
  }

  async update(id: string, params: Partial<PaymentSchemaNamespace.SchemaTypedef>) {
    const updateResult = await this.paymentModel.findByIdAndUpdate(
      id,
      DBFactoryUpdate<PaymentSchemaNamespace.SchemaTypedef>(excludeEmptyValue(params)),
      {
        upsert: true,
      }
    );

    if (updateResult) {
      await this.calculateOrderPayment(updateResult.order.toString());
    }

    return updateResult;
  }

  async delete(id: string, user: UserSessionData) {
    const deleteResult = await this.paymentModel.findByIdAndUpdate(
      id,
      DBFactoryRemove<PaymentSchemaNamespace.SchemaTypedef>({
        updateUser: new MongooseTypes.ObjectId(user._id),
      }),
      {
        upsert: true,
      }
    );

    if (deleteResult) {
      await this.calculateOrderPayment(deleteResult.order.toString());
    }

    return deleteResult;
  }

  async calculateOrderPayment(orderId: string): Promise<number> {
    const payments = await this.paymentModel
      .find({ order: new MongooseTypes.ObjectId(orderId), deleteFlag: false })
      .select('value')
      .exec();

    const result = payments
      .reduce((total, payment) => total.add(new Decimal(payment.value || 0)), new Decimal(0))
      .toDecimalPlaces(2, Decimal.ROUND_DOWN)
      .toNumber();

    await this.orderProviderService.recordPayment(orderId, result);

    return result;
  }
}
