import client from "../setting.client";
import successHandler from "../handlers/successHandler";
import errorHandler from "../handlers/errorHandler";

export interface ProjectListItemDataType {
  _id: string;
  name: string;
  index: number;
}

export const listUserProject = async (): Promise<ApisResponseConvention<ProjectListItemDataType[]>> => {
  try {
    const response = await client.get("/setting/project/listByUser");
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
