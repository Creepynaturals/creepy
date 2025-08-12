import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import axios from "axios";

const baseUrl =
  import.meta.env.MODE === "development"
    ? "http://localhost:5001/api/admin"
    : import.meta.env.VITE_BACKEND_URL_ADMIN;

const axiosInstance = axios.create({
  baseURL: baseUrl,
  withCredentials: true,
});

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
    downloadCertificate: builder.mutation({
      query: (body) => ({
        url: "/certificate",
        method: "POST",
        body,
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
    getAllPayments: builder.query({
      query: () => ({
        url: "/payments",
        method: "GET",
      }),
    }),
    getReviews: builder.query({
      query: () => ({
        url: "/reviews",
        method: "GET",
      }),
    }),
    managedownloadCsv: builder.mutation({
      query: () => ({
        url: "/download",
        method: "GET",
        responseHandler: async (response) => {
          const contentType = response.headers.get("content-type");

          if (contentType && contentType.includes("application/json")) {
            const errorJson = await response.json(); // Handle JSON error response
            throw new Error(errorJson?.message || "Failed to download file");
          }

          return response.blob(); // Return blob for successful file downloads
        },
      }),
    }),
    getCourseById: builder.query({
      query: (courseId) => ({
        url: `/course/${courseId}`,
        method: "GET",
      }),
    }),
    updateCourse: builder.mutation({
      async queryFn({ formData, courseId, onProgress }) {
        try {
          const response = await axiosInstance.put(
            `/update-course/${courseId}`, // now baseURL is already included
            formData,
            {
              onUploadProgress: (progressEvent) => {
                const percent = Math.round(
                  (progressEvent.loaded * 100) / progressEvent.total
                );
                if (onProgress) onProgress(percent);
              },
            }
          );

          return { data: response.data };
        } catch (error) {
          return {
            error: {
              status: error.response?.status || 500,
              data: error.response?.data || { message: "Upload failed" },
            },
          };
        }
      },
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
    offlineBookings: builder.mutation({
      query: (body) => ({
        url: "/offline",
        method: "POST",
        body,
      }),
    }),

    replyreview: builder.mutation({
      query: ({ reviewId, body }) => ({
        url: `/reply-review/${reviewId}`,
        method: "PUT",
        body,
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
        url: `/edit-coupon/${id}`,
        method: "PUT",
        body: updatedCoupon,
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
    getCompleteUsers: builder.query({
      query: () => ({
        url: "/completed-users",
        method: "GET",
      }),
    }),
    editProfile: builder.mutation({
      query: ({ name, formData }) => ({
        url: `/edit-profile?name=${name}`,
        method: "PUT",
        body: formData,
      }),
    }),
    updateLiveSession: builder.mutation({
      query: (data) => ({
        url: "/upload-live",
        method: "POST",
        body: data,
      }),
    }),
    getLiveVideo: builder.query({
      query: () => ({
        url: "/get-live-video",
        method: "GET",
      }),
    }),
    grantAccess: builder.mutation({
      query: (data) => ({
        url: "/access",
        method: "POST",
        body: data,
      }),
    }),
    getEnquiries: builder.query({
      query: () => ({
        url: "/get-enquiry",
        method: "GET",
      }),
    }),
    getAccessGrantedLessons: builder.query({
      query: ({ userId, courseId }) => ({
        url: `/granted-lessons?userId=${userId}&courseId=${courseId}`,
        method: "GET",
      }),
    }),
    getAdminNotifications: builder.query({
      query: () => "/notifications",
    }),
    createBlog: builder.mutation({
      query: (data) => ({
        url: "/create-blog",
        method: "POST",
        body: data,
      }),
    }),
    updateBlog: builder.mutation({
      query: ({ id, data }) => ({
        url: `/update-blog/${id}`,
        method: "PUT",
        body: data,
      }),
    }),
    getSingleBlog: builder.query({
      query: ({ id }) => ({
        url: `/blog/${id}`,
        method: "GET",
      }),
    }),
    getAllBlogs: builder.query({
      query: () => ({
        url: `/blogs`,
        method: "GET",
      }),
    }),
    deleteBlogs: builder.mutation({
      query: ({ id }) => ({
        url: `/delete-blog/${id}`,
        method: "DELETE",
      }),
    }),
    getGalleryImages: builder.query({
      query: () => "/gallery",
      providesTags: ["Gallery"],
    }),
    uploadGalleryImage: builder.mutation({
      query: (formData) => ({
        url: "/gallery",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Gallery"],
    }),
    deleteGalleryImage: builder.mutation({
      query: (id) => ({
        url: `/gallery/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Gallery"],
    }),
    getCompanyDetails: builder.query({
      query: () => "/company-details",
      providesTags: ["CompanyDetails"],
    }),
    updateCompanyDetails: builder.mutation({
      query: (body) => ({
        url: "/company-details",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CompanyDetails"],
    }),
    getHeroSection: builder.query({
      query: () => "/home",
    }),
    updateHeroSection: builder.mutation({
      query: (formData) => ({
        url: "/update-home",
        method: "PUT",
        body: formData,
      }),
    }),
    getAboutContentAdmin: builder.query({
      query: () => "/about",
    }),
    updateAboutContent: builder.mutation({
      query: (data) => ({
        url: "/update-about",
        method: "PUT",
        body: data,
      }),
    }),
    addReviewByAdmin: builder.mutation({
      query: (body) => ({
        url: "/add-review",
        method: "POST",
        body,
      }),
    }),
    markNotificationAsRead: builder.mutation({
      query: (id) => ({
        url: `markread/${id}`,
        method: "PATCH",
      }),
    }),
    getAlumni: builder.query({
      query: () => "/alumni",
      providesTags: ["Alumni"],
    }),
    addAlumni: builder.mutation({
      query: (body) => ({
        url: "/alumni",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Alumni"],
    }),
    editAlumni: builder.mutation({
      query: (formData) => ({
        url: "/alumni",
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Alumni"],
    }),
    deleteAlumni: builder.mutation({
      query: (id) => ({
        url: "/alumni",
        method: "DELETE",
        body: { alumniId: id },
      }),
      invalidatesTags: ["Alumni"],
    }),
    addOfflineCourse: builder.mutation({
      query: (formData) => ({
        url: "/offline-course",
        method: "POST",
        body: formData, // not `formData: formData`
      }),
    }),
    getOfflineCourses: builder.query({
      query: () => "/offline-courses",
      providesTags: ["OfflineCourse"],
    }),
    viewOfflineCourse: builder.query({
      query: (id) => `/offline-courses/${id}`,
      providesTags: ["OfflineCourse"],
    }),
    editOfflineCourse: builder.mutation({
      query: (formData) => ({
        url: "/offline-courses",
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["OfflineCourse"],
    }),
    deleteOfflineCourse: builder.mutation({
      query: (id) => ({
        url: `/offline-courses/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OfflineCourse"],
    }),
    deleteVideoFromLesson: builder.mutation({
      query: ({ courseId, lessonId, videoUrl }) => ({
        url: `/delete-videos/${lessonId}/${courseId}`,
        method: 'PUT',
        body: { videoUrl },
      }),
      invalidatesTags: (result, error, { courseId, lessonId }) => [
        { type: 'Course', id: courseId },
        { type: 'Lesson', id: lessonId },
        'Video',
      ],
    }),
    deleteAttachmentFromLesson: builder.mutation({
      query: ({ courseId, lessonId, attachmentUrl }) => ({
        url: `/delete-attachment/${lessonId}/${courseId}`,
        method: 'PUT',
        body: { attachmentUrl },
      }),
      invalidatesTags: (result, error, { courseId, lessonId }) => [
        { type: 'Course', id: courseId },
        { type: 'Lesson', id: lessonId },
        'Attachment',
      ],
    }),
    deleteLesson: builder.mutation({
      query: ({ lessonId, courseId }) => ({
        url: `/lesson/${lessonId}/${courseId}`,
        method: "PUT",
      }),
      invalidatesTags: ["Course"],
    }),
    deleteCoursePdf: builder.mutation({
      query: ({ courseId, pdfUrl }) => ({
        url: `/delete-pdf/${courseId}`,
        method: 'PUT',
        body: { pdfUrl },
      }),
      invalidatesTags: ['Course'],
    }),

    deleteCompanyLogo: builder.mutation({
      query: (companyId) => ({
        url: `/delete-logo/${companyId}`,
        method: 'PUT',
      }),
      invalidatesTags: ['Company'],
    }),
    updateAdmin: builder.mutation({
      query: (formData) => ({
        url: '/update-admin',
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: ['Admin'],
    }),
    deleteAdminImage: builder.mutation({
      query: (profileImageUrl) => ({
        url: '/delete-image',
        method: 'PUT',
        body: { profileImageUrl },
      }),
      invalidatesTags: ['Admin'],
    }),
    sendAdminOtp: builder.mutation({
      query: (email) => ({
        url: '/admin-forget-password',
        method: 'POST',
        body: { email },
      }),
    }),
    verifyOtpAndResetPassword: builder.mutation({
      query: (data) => ({
        url: '/admin-reset-password',
        method: 'POST',
        body: data,
      }),
    }),
    getCategoriesForParentSelection: builder.query({
      query: (excludeId) => ({
        url: excludeId ? `/parent-selection?excludeId=${excludeId}` : '/categories/parent-selection',
        method: 'GET',
      }),
    }),

    changePaymentStatus: builder.mutation({
      query: ({ userEmail, action, razorpayOrderId }) => ({
        url: `/payment-status/${userEmail}`,
        method: "PATCH",
        body: { action, razorpayOrderId },
      }),
      invalidatesTags: ["Payments"],
    }),

  }),
});

export const {
  useGetAllCategoriesQuery,
  useGetCategoryByIdQuery,
  useAddCategoryMutation,
  useEditCategoryMutation,
  useReplyreviewMutation,
  useDeleteCategoryMutation,
  useLoginadminMutation,
  useLogoutadminMutation,
  useGetAllUsersQuery,
  useGetAllCoursesQuery,
  useGetCompleteUsersQuery,
  useManagedownloadCsvMutation,
  useGetAllPaymentsQuery,
  useGetCourseByIdQuery,
  useAddUserMutation,
  useAddCourseMutation,
  useVerifyOtpMutation,
  useOfflineBookingsMutation,
  useDeleteCourseMutation,
  useDeleteLessonMutation,
  useGetCouponsQuery,
  useViewCouponQuery,
  useAddCouponMutation,
  useEditCouponMutation,
  useDeleteCouponMutation,
  useManageUserMutation,
  useGetReviewsQuery,
  useDownloadCertificateMutation,
  useEditProfileMutation,
  useGetLiveVideoQuery,
  useUpdateLiveSessionMutation,
  useGrantAccessMutation,
  useGetEnquiriesQuery,
  useUpdateCourseMutation,
  useGetAccessGrantedLessonsQuery,
  useGetAdminNotificationsQuery,
  useCreateBlogMutation,
  useGetAllBlogsQuery,
  useGetSingleBlogQuery,
  useUpdateBlogMutation,
  useDeleteBlogsMutation,
  useGetGalleryImagesQuery,
  useDeleteGalleryImageMutation,
  useUploadGalleryImageMutation,
  useGetCompanyDetailsQuery,
  useUpdateCompanyDetailsMutation,
  useGetHeroSectionQuery,
  useUpdateHeroSectionMutation,
  useGetAboutContentAdminQuery,
  useUpdateAboutContentMutation,
  useAddReviewByAdminMutation,
  useMarkNotificationAsReadMutation,
  useGetAlumniQuery,
  useAddAlumniMutation,
  useEditAlumniMutation,
  useDeleteAlumniMutation,
  useAddOfflineCourseMutation,
  useEditOfflineCourseMutation,
  useDeleteOfflineCourseMutation,
  useGetOfflineCoursesQuery,
  useViewOfflineCourseQuery,
  useDeleteVideoFromLessonMutation,
  useDeleteAttachmentFromLessonMutation,
  useDeleteCoursePdfMutation,
  useDeleteCompanyLogoMutation,
  useUpdateAdminMutation,
  useDeleteAdminImageMutation,
  useSendAdminOtpMutation,
  useVerifyOtpAndResetPasswordMutation,
  useGetCategoriesForParentSelectionQuery,
  useChangePaymentStatusMutation

} = adminApi;
