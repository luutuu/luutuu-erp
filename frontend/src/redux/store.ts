import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { settingReducer } from './setting';
import { authReducer } from './auth';
import { routerReducer } from './router/router.slice';
import { productCombineReducer } from './product';
import { systemReducer } from './system/system';
import { customerCombineReducer } from './customer';
import { orderCombineReducer } from './order';
import { paymentCombineReducer } from './payment';
import { dashboardCombineReducer } from './dashboard';

// Create the Redux store
const store = configureStore({
  reducer: combineReducers({
    auth: authReducer,
    setting: settingReducer,
    router: routerReducer,
    product: productCombineReducer,
    system: systemReducer,
    customer: customerCombineReducer,
    order: orderCombineReducer,
    payment: paymentCombineReducer,
    dashboard: dashboardCombineReducer,
  }),
  devTools: import.meta.env.PROD === false, // Enable Redux DevTools in development mode
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppGetState = typeof store.getState;

// Use throughout the application, not simply `useDispatch` and `useSelector`
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;
