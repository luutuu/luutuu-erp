import { Types as MongooseTypes } from 'mongoose';

export const COUNTER_COLLECTION_NAME = 'counter';

export interface CounterQueryParamsTypedef {
  name: string;
  projectId: MongooseTypes.ObjectId;
  tenantId: MongooseTypes.ObjectId;
}
