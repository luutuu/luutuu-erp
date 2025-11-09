import { PayloadAction } from "@reduxjs/toolkit";
import { OrgStateTypedef, OrgActionPayload } from "./org.slice";

export const onReadOrgStart = (state: OrgStateTypedef) => {
  state.loading = true;
  state.success = false;
  state.error = false;
};

export const onReadOrgSuccess = (state: OrgStateTypedef, action: PayloadAction<OrgActionPayload>) => {
  state.loading = false;
  state.success = true;
  state.error = false;
  state.data = action.payload.value;
};

export const onReadOrgError = (state: OrgStateTypedef) => {
  state.loading = false;
  state.success = false;
  state.error = true;
};

export const onSaveOrUpdateOrgStart = (state: OrgStateTypedef) => {
  state.createORUpdateLoading = true;
  state.createORUpdateSuccess = false;
  state.createORUpdateError = false;
};

export const onSaveOrUpdateOrgSuccess = (state: OrgStateTypedef) => {
  state.createORUpdateLoading = false;
  state.createORUpdateSuccess = true;
  state.createORUpdateError = false;
};

export const onSaveOrUpdateOrgError = (state: OrgStateTypedef) => {
  state.createORUpdateLoading = false;
  state.createORUpdateSuccess = false;
  state.createORUpdateError = true;
};
