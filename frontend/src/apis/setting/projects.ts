import client from "../setting.client";
import successHandler from "../handlers/successHandler";
import errorHandler from "../handlers/errorHandler";

export enum PermissionType {
  USER = "user",
  ORG = "org",
}
export type ProjectInterfacePermissionsItemTypedef =
  | {
      type: PermissionType.USER;
      userId: string;
    }
  | {
      type: PermissionType.ORG;
      orgId: string;
    };

export interface ProjectItemTypedef {
  _id: string;
  name: string;
  index: number;
  enable: boolean;
  permissions: ProjectInterfacePermissionsItemTypedef[];
}

export interface ListProjectsQueryParams {
  name?: string;
}

export const listProject = async (
  params: PaginationConvention.SearchParams<ListProjectsQueryParams>
): Promise<PaginationConvention.PaginationResponseTypedef<ProjectItemTypedef[]>> => {
  try {
    const response = await client.get("/setting/project/list", {
      params,
    });
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};

export interface AddProjectParams {
  name: string;
  index: number;
  enable: boolean;
  permissions: ProjectInterfacePermissionsItemTypedef[];
}
export const createProject = async (params: AddProjectParams) => {
  try {
    const response = await client.post<ResponseConvention<ProjectItemTypedef>>("/setting/project/add", params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};

export interface UpdateProjectParams extends Partial<AddProjectParams> {
  _id: string;
}
export const updateProject = async (params: UpdateProjectParams) => {
  try {
    const response = await client.put<ResponseConvention<ProjectItemTypedef>>("/setting/project/update", params);
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};

export const deleteProject = async (params: { _id: string }) => {
  try {
    const response = await client.delete<ResponseConvention<ProjectItemTypedef>>("/setting/project/delete", { params });
    successHandler(response, {
      notifyOnSuccess: true,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    throw errorHandler(error);
  }
};
