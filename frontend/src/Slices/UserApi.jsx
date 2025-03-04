import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = "http://localhost:5001/api/users";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl,
    credentials: "include",
  }),
  endpoints: (builder) => ({
    registerUser: builder.mutation({
      query: (userData) => ({
        url: "/register",
        method: "POST",
        body: userData,
        headers: { "Content-Type": "application/json" },
      }),
    }),
    loginUser: builder.mutation({
      query: (userData) => ({
        url: "/login",
        method: "POST",
        body: userData,
        headers: { "Content-Type": "application/json" },
      }),
    }),
    verifyOtp: builder.mutation({
      query: (otpData) => ({
        url: "/verify-otp",
        method: "POST",
        body: otpData,
      }),
    }),
    logoutUser: builder.mutation({
      query: () => ({
        url: "/logout",
        method: "POST",
        credentials: "include", // If using cookies for authentication
      }),
    }),
    addToCart: builder.mutation({
      query: ({ courseId }) => ({
        url: `/cart/${courseId}`, // Append courseId to the URL
        method: "POST",
      }),
    }),
    createPayment: builder.mutation({
      query: (paymentData) => ({
        url: "/confirm-payment",
        method: "POST",
        body: paymentData,
        credentials: "include",
      }),
    }),
    verifyPayment: builder.mutation({
      query: (paymentData) => ({
        url: "/verify",
        method: "POST",
        body: paymentData,
        credentials: "include",
      }),
    }),
    getCart: builder.query({
      query: () => ({
        url: "/cart",
        method: "GET",
      }),
    }),
    removeFromCart: builder.mutation({
      query: ({ courseId }) => ({
        url: `/remove/${courseId}`,
        method: "PUT",
        body: { courseId },
      }),
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useVerifyOtpMutation,
  useLogoutUserMutation,
  useAddToCartMutation,
  useCreatePaymentMutation,
  useVerifyPaymentMutation,
  useGetCartQuery,
  useRemoveFromCartMutation,
} = userApi;
