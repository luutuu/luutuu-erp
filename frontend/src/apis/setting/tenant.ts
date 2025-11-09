import client from "../setting.client";
import successHandler from "../handlers/successHandler";
import errorHandler from "../handlers/errorHandler";


export enum TenantPlanTypeEnum {
  FREE,
  MINI_TEAM,
  PRO
}
export const TenantPlanTypeText: { [key in TenantPlanTypeEnum]: string } = {
  [TenantPlanTypeEnum.FREE]: "免费版",
  [TenantPlanTypeEnum.MINI_TEAM]: "灵活版",
  [TenantPlanTypeEnum.PRO]: "专业版"
}
export type TenantListItemTypedef = {
  _id: string,
  name: string,
  plan: TenantPlanTypeEnum,
  enable: boolean
}
export type TenantListResponseData = PaginationConvention.DataTypeDef<TenantListItemTypedef[]>

export const readTenantList = async (params: PaginationConvention.SearchParams<{ name?: string }>): Promise<
  ApisResponseConvention<TenantListResponseData>
> => {
  try {
    const response = await client.get<ResponseConvention<TenantListResponseData>>(
      "/tenant/read",
      {
        params: params
      }
    );
    successHandler(response, {
      notifyOnSuccess: false,
      notifyOnFailed: true,
    });
    return response.data;
  } catch (error: any) {
    return errorHandler(error);
  }
};
