import { AppDispatch } from "../store";
import { orgActions } from "./org.slice";
import {
  addOrg,
  AddOrgParams,
  readOrg,
  ReadOrgParams,
  ReadOrgResponseData,
  updateOrg,
  UpdateOrgParams,
} from "@/apis/setting/org";


export const readOrgAction = (tenantId: string) => async (dispatch: AppDispatch) => {
  dispatch(orgActions.onReadOrgStart());
  const response = await readOrg({});
  if (response.success && response.data) {
    // const orgs = response.data;
    // const buildOrgTreeById = (orgId: string) => {
    //   const result: (ReadOrgResponseData & { children: ReadOrgResponseData[] })[] = [];
    //   for (const item of orgs) {
    //     if (item.pid === orgId) {
    //       result.push({
    //         ...item,
    //         children: buildOrgTreeById(item._id),
    //       });
    //     }
    //   }
    //   return result;
    // };
    dispatch(orgActions.onReadOrgSuccess({ value: response.data }));
    return response.data;
  } else {
    dispatch(orgActions.onReadOrgError());
    throw response;
  }
};

export const addOrgAction = (params: AddOrgParams) => async (dispatch: AppDispatch) => {
  const response = await addOrg(params);
  if (response.success && response.data) {
    return response.data;
  } else {
    throw response;
  }
};

export const updateOrgAction = (params: UpdateOrgParams) => async (dispatch: AppDispatch) => {
  const response = await updateOrg(params);
  if (response.success && response.data) {
    return response.data;
  } else {
    throw response;
  }
};
