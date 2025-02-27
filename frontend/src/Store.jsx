import { configureStore } from "@reduxjs/toolkit";
import userAuthReducer from "./Slices/UserSlice";
import { userApi } from "./Slices/UserApi";

const store = configureStore({
  reducer: {
    userAuth: userAuthReducer,
    [userApi.reducerPath]: userApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(userApi.middleware),
  devTools: true,
});

export default store;
