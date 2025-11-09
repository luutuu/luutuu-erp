import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderSchemaNamespace } from './order.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { CounterService } from 'src/business/counter/counter.service';
import { CounterSchemaNamespace } from '../counter/counter.schema';
import { OrderProviderService } from './order.provider.service';
import { ProductProviderService } from '../product/product.provide.service';
import { ProductSchemaNamespace } from '../product/product.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: OrderSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: OrderSchemaNamespace.Schema,
      },
      {
        name: CounterSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: CounterSchemaNamespace.Schema,
      },
      {
        name: ProductSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: ProductSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [OrderService, CounterService, OrderProviderService, ProductProviderService],
  controllers: [OrderController],
  exports: [OrderProviderService],
})
export class OrderModule {}
