import { PayloadAction } from '@reduxjs/toolkit';
import { RouterExecuteCommandEnum, RouterItemTypedef, RouterStateTypedef } from './router.slice';
import { appRouter } from '@/routers';
import { storePersist } from '@/utils/storePersist';

export const onRouterChange = (state: RouterStateTypedef, action: PayloadAction<RouterItemTypedef>) => {
  state.activeId = action.payload._id;
  if (!state.history.some((item) => item._id === action.payload._id)) {
    state.history.push(action.payload);
  }
  storePersist.set('history', state.history);
  storePersist.set('historyActive', state.activeId);
};

export const remove = (state: RouterStateTypedef, action: PayloadAction<{ _id: string }>) => {
  if (state.activeId === action.payload._id) {
    if (state.history.length > 1) {
      const currentIndex = state.history.findIndex((item) => item._id === action.payload._id);
      if (currentIndex === -1) return;
      if (currentIndex === 0) {
        state.activeId = state.history[1]._id;
        appRouter.navigate(state.history[1].path);
      } else {
        state.activeId = state.history[currentIndex - 1]._id;
        appRouter.navigate(state.history[currentIndex - 1].path);
      }
      state.history.splice(currentIndex, 1);
    } else {
      state.activeId = '';
      state.history = [];
    }
  } else {
    state.history = state.history.filter((item) => item._id !== action.payload._id);
  }
  storePersist.set('history', state.history);
  storePersist.set('historyActive', state.activeId);
};

export const execute = (
  state: RouterStateTypedef,
  action: PayloadAction<{ _id: string; command: RouterExecuteCommandEnum }>
) => {
  switch (action.payload.command) {
    case RouterExecuteCommandEnum.CLOSE_ALL:
      state.history = [];
      state.activeId = '';
      break;
    case RouterExecuteCommandEnum.CLOSE_OTHER:
      state.history = state.history.filter((item) => item._id === action.payload._id);
      const activeItem = state.history.find((item) => item._id === action.payload._id);
      if (state.activeId !== action.payload._id && activeItem) {
        state.activeId = action.payload._id;
        appRouter.navigate(activeItem?.path);
      }
      break;
    case RouterExecuteCommandEnum.CLOSE_RIGHT:
      const currentIndex = state.history.findIndex((item) => item._id === action.payload._id);
      if (currentIndex !== -1) {
        state.history = state.history.slice(0, currentIndex + 1);
        const activeItem = state.history.find((item) => item._id === action.payload._id);
        if (!state.history.some((item) => item._id === state.activeId) && activeItem) {
          state.activeId = action.payload._id;
          appRouter.navigate(activeItem?.path);
        }
      }
      break;
  }
};
