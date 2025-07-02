import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  userInfo: localStorage.getItem("userInfo")
    ? JSON.parse(localStorage.getItem("userInfo"))
    : null,
  isBlocked: false,
  blockMessage: null,
};

const userSlice = createSlice({
  name: "userAuth",
  initialState,
  reducers: {
    setUserCredentials: (state, action) => {
      state.userInfo = action.payload;
      state.isBlocked = false;
      state.blockMessage = null;
      localStorage.setItem("userInfo", JSON.stringify(action.payload));
    },
    Userlogout: (state) => {
      state.userInfo = null;
      state.isBlocked = false;
      state.blockMessage = null;
      localStorage.removeItem("userInfo");
    },
     setBlockedUser: (state, action) => {
      state.isBlocked = true;
      state.blockMessage = action.payload;
      state.userInfo = null;
      localStorage.removeItem("userInfo");
    },
    clearBlockedState: (state) => {
      state.isBlocked = false;
      state.blockMessage = null;
    },
  },
});

export const { setUserCredentials, Userlogout,setBlockedUser,clearBlockedState } = userSlice.actions;
export default userSlice.reducer;
