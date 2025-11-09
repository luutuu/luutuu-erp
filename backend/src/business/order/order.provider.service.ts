import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrderSchemaNamespace } from './order.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryUpdate, excludeEmptyValue } from 'src/_utils/schema.operation';
import { Types as MongooseTypes } from 'mongoose';
import { UserSessionData } from 'src/login/login.interface';

@Injectable()
export class OrderProviderService {
  constructor(
    @InjectModel(OrderSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly orderModel: Model<OrderSchemaNamespace.SchemaTypedef>
  ) {}

  async recordPayment(orderId: string, paymentAmount: number): Promise<OrderSchemaNamespace.Data | null> {
    const updatedOrder = await this.orderModel
      .findByIdAndUpdate(
        orderId,
        DBFactoryUpdate<OrderSchemaNamespace.SchemaTypedef>({
          payAmount: paymentAmount,
        })
      )
      .exec();
    return updatedOrder;
  }
}
