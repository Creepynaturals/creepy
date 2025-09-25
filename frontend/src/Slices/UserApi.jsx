import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setBlockedUser, Userlogout } from "../../../frontend/src/Slices/UserSlice";
import { message } from "antd";
import axios from "axios";
import store from "../Store";

const baseUrl =
  import.meta.env.MODE === "development"
    ? "http://localhost:5001/api/users"
    : import.meta.env.VITE_BACKEND_URL;


const logoutHandler = async (api) => {
  const state = api.getState(); // dynamically read state
  const userInfo = state.userAuth?.userInfo;
  const isLoggedIn = !!userInfo;
  try {
    await axios.post(`${baseUrl}/logout`, {}, { withCredentials: true });
  } catch (err) {
    console.error("Logout API failed:", err);
  } finally {
    api?.dispatch(Userlogout());
    localStorage.removeItem("userInfo");
    sessionStorage.clear();
    window.location.href = "/login";
  }
};

const baseQueryWithErrorHandling = fetchBaseQuery({
  baseUrl,
  credentials: "include",
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQueryWithErrorHandling(args, api, extraOptions);

  if (result.error) {
    const { status, data } = result.error;

    if (status === 403 && data?.blocked) {
      console.log(data, 'data-blocked')
      console.log(status, 'status');
      console.log('User is blocked, redirecting to login');

      api.dispatch(setBlockedUser(data.message));
      api.dispatch(Userlogout());

      document.cookie = 'userjwt=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      localStorage.removeItem('userInfo');

      message.error('Your account has been blocked. Please contact support.');

      setTimeout(() => {
        window.location.href = '/login';
      }, 1000);

      return result;
    }

    if (status === 401 && isLoggedIn) {
      message.error("Session expired. Please log in again.");
      await logoutHandler(api);
      return result;
    }

  }

  return result;
};

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["User"],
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
    verifyPhone: builder.mutation({
      query: (otpData) => ({
        url: "/verify-phone",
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
    createWorkshopPayment: builder.mutation({
      query: (paymentData) => ({
        url: "/workshop-payment",
        method: "POST",
        body: paymentData,
        credentials: "include",
      }),
    }),
    verifyWorkshopPayment: builder.mutation({
      query: (paymentData) => ({
        url: "/verify-workshop",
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
    getUserCourses: builder.query({
      query: () => ({
        url: "/courses",
        method: "GET",
      }),
    }),
    getAllUserCourses: builder.query({
      query: () => ({
        url: `/user-courses`,
        method: "GET",
      }),
    }),
    getCourseById: builder.query({
      query: (courseId) => ({
        url: `/course/${courseId}`,
        method: "GET",
      }),
    }),
    getWorkshopById: builder.query({
      query: (courseId) => ({
        url: `/workshop/${courseId}`,
        method: "GET",
      }),
    }),
    viewCourseById: builder.query({
      query: (courseId) => ({
        url: `/courses/${courseId}`,
        method: "GET",
      }),
    }),
    postReview: builder.mutation({
      query: ({ reviewData, courseId }) => ({
        url: `/review/${courseId}`,
        method: "POST",
        body: reviewData,
      }),
    }),

    getReview: builder.query({
      query: (courseId) => `/review/${courseId}`,
    }),
    getAllReviews: builder.query({
      query: () => `/reviews`,
    }),
    markLessonAsCompleted: builder.mutation({
      query: ({ userId, courseId, lessonId, action }) => ({
        url: "/progress",
        method: "POST",
        body: { userId, courseId, lessonId, action },
      }),
    }),
    getCourseStatus: builder.query({
      query: (courseId) => ({
        url: `/status/${courseId}`,
        method: "GET",
      }), // Route from your backend
    }),
    updateInitialStatus: builder.mutation({
      query: (body) => ({
        url: `/initial-status`,
        method: "POST",
        body,
      }),
    }),
    getAllCourseStatus: builder.query({
      query: () => ({
        url: `/status`,
        method: "GET",
      }),
    }),
    getPaymentHistory: builder.query({
      query: () => `/payment`,
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: `/profile`,
        method: "PUT",
        body: data,
      }),
    }),
    getUserProfile: builder.query({
      query: () => `/profile`,
    }),
    getAllUsers: builder.query({
      query: () => `/all-users`,
    }),
    fetchLiveVideo: builder.mutation({
      query: () => ({
        url: "/live",
        method: "GET",
      }),
    }),
    fetchYoutubeUrl: builder.mutation({
      query: () => ({
        url: `/secure-stream`,
        method: "GET",
      }),
    }),
    sendEnquiry: builder.mutation({
      query: (formData) => ({
        url: `enquiry`,
        method: "POST",
        body: formData,
      }),
    }),
    getAllUserCoupon: builder.query({
      query: () => ({
        url: `/user-coupon`,
        method: "GET",
      }),
    }),
    getAllCertificates: builder.query({
      query: () => ({
        url: `/certificates`,
      }),
    }),
    getAllUserCategory: builder.query({
      query: () => ({
        url: "/all-categories",
        method: "GET",
      }),
    }),
    googleLogin: builder.mutation({
      query: ({ code }) => ({
        url: "/google-login",
        method: "POST",
        body: { code },
      }),
    }),
    getUserNotifications: builder.query({
      query: () => "/notifications",
    }),
    forgotPassword: builder.mutation({
      query: (data) => ({
        url: "/forgot-password",
        method: "POST",
        body: data,
      }),
    }),
    verifyOtpResetPassword: builder.mutation({
      query: (data) => ({
        url: "/verify-otp-reset-password",
        method: "POST",
        body: data,
      }),
    }),
    updateQa: builder.mutation({
      query: (data) => ({
        url: "/update-qa",
        method: "PUT",
        body: data,
      }),
    }),
    getAllUserBlogs: builder.query({
      query: () => ({
        url: `/blogs`,
        method: "GET",
      }),
    }),
    getBlogById: builder.query({
      query: (id) => ({
        url: `/blog/${id}`,
        method: "GET",
      }),
    }),
    getAllUserGallery: builder.query({
      query: () => ({
        url: `/gallery`,
        method: "GET",
      }),
    }),
    getCompanyDetailsUser: builder.query({
      query: () => ({
        url: `/company-details`,
        method: "GET",
      }),
    }),
    getAllWorkshops: builder.query({
      query: () => ({
        url: `/workshops`,
        method: "GET",
      }),
    }),
    getUserHeroSection: builder.query({
      query: () => "/home",
    }),
    getPaymentStatus: builder.query({
      query: () => "/check-payment",
    }),
    getUserAboutContent: builder.query({
      query: () => "/about",
    }),

    markNotificationAsRead: builder.mutation({
      query: (id) => ({
        url: `markread/${id}`,
        method: "PATCH",
      }),
    }),
    getAlumniDetails: builder.query({
      query: () => "/alumni",
    }),
    getLessonStatuses: builder.query({
      query: ({ courseId, userId }) =>
        `/lesson-status/${courseId}?`,
    }),
    getVideoStatuses: builder.query({
      query: ({ userId, courseId }) =>
        `/course-video/${courseId}?userId=${userId}`,
    }),
    deleteProfileImage: builder.mutation({
      query: (profileImageUrl) => ({
        url: '/delete-profile',
        method: 'PUT',
        body: { profileImageUrl },
      }),
      invalidatesTags: ['User'], // or ['Admin'] if it's admin profile
    }),
    markVideoAsCompleted: builder.mutation({
      query: (data) => ({
        url: "/course-video",
        method: "POST",
        body: data,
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
  useGetUserCoursesQuery,
  useGetCourseByIdQuery,
  useGetReviewQuery,
  usePostReviewMutation,
  useGetAllReviewsQuery,
  useGetAllUserCoursesQuery,
  useMarkLessonAsCompletedMutation,
  useGetCourseStatusQuery,
  useUpdateInitialStatusMutation,
  useGetAllCourseStatusQuery,
  useGetPaymentHistoryQuery,
  useUpdateProfileMutation,
  useGetUserProfileQuery,
  useGetAllUsersQuery,
  useFetchLiveVideoMutation,
  useFetchYoutubeUrlMutation,
  useSendEnquiryMutation,
  useGetAllUserCouponQuery,
  useGetAllCertificatesQuery,
  useGetAllUserCategoryQuery,
  useGoogleLoginMutation,
  useGetUserNotificationsQuery,
  useForgotPasswordMutation,
  useVerifyOtpResetPasswordMutation,
  useUpdateQaMutation,
  useGetAllUserBlogsQuery,
  useGetBlogByIdQuery,
  useGetAllUserGalleryQuery,
  useGetCompanyDetailsUserQuery,
  useGetUserHeroSectionQuery,
  useGetUserAboutContentQuery,
  useMarkNotificationAsReadMutation,
  useGetAlumniDetailsQuery,
  useViewCourseByIdQuery,
  useDeleteProfileImageMutation,
  useGetLessonStatusesQuery,
  useGetPaymentStatusQuery,
  useVerifyPhoneMutation,
  useGetVideoStatusesQuery,
  useMarkVideoAsCompletedMutation,
  useGetAllWorkshopsQuery,
  useCreateWorkshopPaymentMutation,
  useVerifyWorkshopPaymentMutation,
  useGetWorkshopByIdQuery
} = userApi;
