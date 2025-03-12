import { configureStore } from "@reduxjs/toolkit";
import userAuthReducer from "../../frontend/src/Slices/UserSlice";
import adminAuthReducer from '../../frontend/src/Slices/AdminSlice'
import { userApi } from "../../frontend/src/Slices/UserApi";
import { adminApi } from "../../frontend/src/Slices/AdminApi";

const store = configureStore({
  reducer: {
    userAuth: userAuthReducer,
    adminAuth: adminAuthReducer,
    [userApi.reducerPath]: userApi.reducer,
    [adminApi.reducerPath]: adminApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(userApi.middleware)
      .concat(adminApi.middleware),
  devTools: true,
});

export default store;
