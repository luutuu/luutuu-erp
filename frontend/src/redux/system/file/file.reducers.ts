import { PayloadAction } from "@reduxjs/toolkit";
import { ProductStateTypedef } from "./file.slice";
import { STSTokenObjectTypedef } from "@/apis/setting/oss";

export const onGetOssConfigSuccess = (state: ProductStateTypedef, actions: PayloadAction<STSTokenObjectTypedef>) => {
  state.ossConfig = actions.payload;
};
