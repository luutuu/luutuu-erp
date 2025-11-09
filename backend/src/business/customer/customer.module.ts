import { Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomerSchemaNamespace } from './customer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: CustomerSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: CustomerSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [CustomerService],
  controllers: [CustomerController],
})
export class CustomerModule {}
