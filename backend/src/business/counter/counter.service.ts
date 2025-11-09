import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { COUNTER_COLLECTION_NAME, CounterQueryParamsTypedef } from './counter.interface';
import { CounterSchemaNamespace } from './counter.schema';

@Injectable()
export class CounterService {
  constructor(
    @InjectModel(COUNTER_COLLECTION_NAME) private counterModel: Model<CounterSchemaNamespace.SchemaTypedef>
  ) {}

  // 原子操作：获取下一个序列值
  async getNextSequence(query: CounterQueryParamsTypedef): Promise<number> {
    const counter = await this.counterModel.findOneAndUpdate(
      query,
      { $inc: { seq: 1 } },
      { new: true, upsert: true } // 不存在则创建
    );
    return counter.seq;
  }
}
