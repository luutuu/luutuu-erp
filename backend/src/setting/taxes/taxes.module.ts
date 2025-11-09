import { Module } from '@nestjs/common';
import { TaxesController } from './taxes.controller';
import { TaxesService } from './taxes.service';
import { TaxesSchemaNamespace } from './taxes.schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TaxesSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: TaxesSchemaNamespace.Schema,
      },
    ]),
  ],
  controllers: [TaxesController],
  providers: [TaxesService],
})
export class TaxesModule {}
