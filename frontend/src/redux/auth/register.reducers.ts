import { PayloadAction } from '@reduxjs/toolkit';
import { RegisterStateTypedef } from './register.slice';

export const onChangeFieldValue = <K extends keyof RegisterStateTypedef>(
  state: RegisterStateTypedef,
  action: PayloadAction<{ field: K; value: RegisterStateTypedef[K] }>
) => {
  state[action.payload.field] = action.payload.value;
};
