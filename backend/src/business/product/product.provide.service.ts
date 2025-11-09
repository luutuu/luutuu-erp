import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DBFactoryUpdate } from 'src/_utils/schema.operation';
import { Types as MongooseTypes } from 'mongoose';
import { ProductSchemaNamespace } from './product.schema';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';

@Injectable()
export class ProductProviderService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER)
    private readonly logger: Logger,
    @InjectModel(ProductSchemaNamespace.SCHEMA_COLLECTION_NAME)
    private readonly productModel: Model<ProductSchemaNamespace.SchemaTypedef>
  ) {}

  // 批量更新产品库存
  async updateProductStock(updateList: { productId: MongooseTypes.ObjectId; operate: 'add' | 'sub'; stock: number }[]) {
    const bulkOps = updateList.map((item) => {
      const updateOperation: any = {};
      if (item.operate === 'add') {
        updateOperation.$inc = { stock: item.stock };
      } else if (item.operate === 'sub') {
        updateOperation.$inc = { stock: -item.stock };
      }
      return {
        updateOne: {
          filter: { _id: new MongooseTypes.ObjectId(item.productId) },
          update: DBFactoryUpdate<ProductSchemaNamespace.SchemaTypedef>(updateOperation),
        },
      };
    });

    if (bulkOps.length > 0) {
      const result = await this.productModel.bulkWrite(bulkOps);
      this.logger.info(`批量更新产品库存：`, updateList, `结果：${JSON.stringify(result)}`);
      return result;
    }
    return null;
  }
}
