import { LoginActionPayload, LoginStateTypedef } from "./login.slice";


export const onLoginStart = (state: LoginStateTypedef) => {
  state.isLoggedIn = false;
  state.isLoading = true;
  state.isSuccess = false;
};

export const onLoginSuccess = (state: LoginStateTypedef, action: LoginActionPayload) => {
  state.user = action.payload.value;
  state.isLoggedIn = true;
  state.isLoading = false;
  state.isSuccess = true;
};

export const onLoginFailure = (state: LoginStateTypedef) => {
  state.isLoading = false;
  state.isLoggedIn = false;
  state.isSuccess = false;
};

export const onLogout = (state: LoginStateTypedef) => {
  state.user = undefined;
  state.isLoggedIn = false;
  state.isLoading = false;
  state.isSuccess = false;
};
