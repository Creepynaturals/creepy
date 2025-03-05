import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = "http://localhost:5001/api/admin";

export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery: fetchBaseQuery({
    baseUrl,
    credentials: "include",
  }),
  endpoints: (builder) => ({
    getAllUsers: builder.query({
      query: () => ({
        url: "/users",
        method: "GET",
      }),
    }),
    loginadmin: builder.mutation({
      query: (data) => ({
        url: "/login",
        method: "POST",
        body: data,
      }),
    }),
    logoutadmin: builder.mutation({
      query: () => ({
        url: "/logout",
        method: "POST",
      }),
    }),
    getAllCategories: builder.query({
      query: () => ({
        url: "/all-categories",
        method: "GET",
      }),
    }),
    getCategoryById: builder.query({
      query: (categoryId) => ({
        url: `/category/${categoryId}`,
        method: "GET",
      }),
    }),
    addCategory: builder.mutation({
      query: (data) => ({
        url: "/add-category",
        method: "POST",
        body: data,
      }),
    }),
    editCategory: builder.mutation({
      query: ({ categoryId, ...data }) => ({
        url: `/edit-category/${categoryId}`,
        method: "PUT",
        body: data,
      }),
    }),
    deleteCategory: builder.mutation({
      query: (categoryId) => ({
        url: `/delete/${categoryId}`,
        method: "DELETE",
      }),
    }),
    getAllCourses: builder.query({
      query: () => ({
        url: "/all-course",
        method: "GET",
      }),
    }),
    getCourseById: builder.query({
      query: (courseId) => ({
        url: `/course/${courseId}`,
        method: "GET",
      }),
    }),
    addUser: builder.mutation({
      query: (userData) => ({
        url: "/offline-users",
        method: "POST",
        body: userData,
        formData: true,
      }),
    }),
    addCourse: builder.mutation({
      query: (newCourse) => ({
        url: "/course",
        method: "POST",
        body: newCourse,
        formData: true,
      }),
    }),
    verifyOtp: builder.mutation({
      query: (otpData) => ({
        url: "/verify-otp",
        method: "POST",
        body: otpData,
      }),
    }),
    deleteCourse: builder.mutation({
      query: (courseId) => ({
        url: `/course/${courseId}`,
        method: "DELETE",
      }),
    }),
    getCoupons: builder.query({
      query: () => "/coupon",
      providesTags: ["Coupon"],
    }),
    viewCoupon: builder.query({
      query: (couponId) => `/coupon/${couponId}`,
      providesTags: (result, error, couponId) => [
        { type: "Coupon", id: couponId },
      ],
    }),
    addCoupon: builder.mutation({
      query: (newCoupon) => ({
        url: "/coupon",
        method: "POST",
        body: newCoupon,
      }),
      invalidatesTags: ["Coupon"],
    }),
    editCoupon: builder.mutation({
      query: ({ id, ...updatedCoupon }) => ({
        url: `/edit-coupon/${id}`, // Send ID in the URL
        method: "PUT",
        body: updatedCoupon, // Send remaining data in the body
      }),
      invalidatesTags: ["Coupon"],
    }),

    deleteCoupon: builder.mutation({
      query: (couponId) => ({
        url: `/coupon/${couponId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Coupon"],
    }),
    manageUser: builder.mutation({
      query: (userId) => ({
        url: `/users/${userId}`,
        method: "PUT",
      }),
    }),
  }),
});

export const {
  useGetAllCategoriesQuery,
  useGetCategoryByIdQuery,
  useAddCategoryMutation,
  useEditCategoryMutation,
  useDeleteCategoryMutation,
  useLoginadminMutation,
  useLogoutadminMutation,
  useGetAllUsersQuery,
  useGetAllCoursesQuery,
  useGetCourseByIdQuery,
  useAddUserMutation,
  useAddCourseMutation,
  useVerifyOtpMutation,
  useDeleteCourseMutation,
  useGetCouponsQuery,
  useViewCouponQuery,
  useAddCouponMutation,
  useEditCouponMutation,
  useDeleteCouponMutation,
  useManageUserMutation,
} = adminApi;
