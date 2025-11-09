import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { PaymentSchemaNamespace } from './payment.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { OrderProviderService } from '../order/order.provider.service';
import { OrderSchemaNamespace } from '../order/order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PaymentSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: PaymentSchemaNamespace.Schema,
      },
      {
        name: OrderSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: OrderSchemaNamespace.Schema,
      },
    ]),
  ],
  controllers: [PaymentController],
  providers: [PaymentService, OrderProviderService],
})
export class PaymentModule {}
