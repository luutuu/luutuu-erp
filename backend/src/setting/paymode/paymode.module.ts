import { Module } from '@nestjs/common';
import { PaymodeService } from './paymode.service';
import { PaymodeController } from './paymode.controller';
import { PaymodeSchemaNamespace } from './paymode.schema';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PaymodeSchemaNamespace.SCHEMA_COLLECTION_NAME,
        schema: PaymodeSchemaNamespace.Schema,
      },
    ]),
  ],
  providers: [PaymodeService],
  controllers: [PaymodeController],
})
export class PaymodeModule {}
