const express = require("express");
const {
  adminLogin,
  adminLogout,
  getAllusers,
  getProfile,
  updateProfile,
  getAllReviews,
  replyReview,
  grantAccess,
  switchToOnline,
  addOfflineUser,
  manageUsers,
  uploadCertificate,
  getAllEnquiries,
  liveUpload,
  getLiveSession,
  getGrantedLessons,
  getNotifications,
  addReview,
  markRead,
  getAlumni,
  addAlumni,
  editAlumni,
  deleteAlumni
} = require("../controllers/adminController");
const {
  addCategory,
  editCategory,
  deleteCategory,
  viewCategory,
  getAllCategory,
} = require("../controllers/categoryController");
const {
  addCourse,
  deleteCourse,
  viewCourses,
  getAllcourses,
  getAllCompletedUsers,
  editCourse,
  viewCourseByAdmin,
  deleteLessons,
  editOfflineCourse,
  addOfflineCourse,
  deleteOffline,
  getOffline,
  viewOffline,
  deleteLessonVideos,
  deleteAttachmentFromLesson,
  deleteCoursePdf
} = require("../controllers/courseController");
const {
  addCoupon,
  editCoupon,
  deleteCoupon,
  getCoupon,
  viewCoupon,
} = require("../controllers/couponController");
const {
  getAllpayments,
  offlineBookings,
  downloadPayments,
} = require("../controllers/paymentController");

const authenticateAdmin = require("../middlewares/adminMiddleware");
const {
  createBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");
const {
  getGalleryImages,
  uploadGalleryImage,
  deleteGalleryImage,
} = require("../controllers/galleryController");
const {
  getCompanyDetails,
  updateCompanyDetails,
} = require("../controllers/companyDetailsController");
const {
  getHeroSection,
  updateHeroSection,
} = require("../controllers/heroSectionController");
const {
  getAboutContent,
  updateAboutContent,
} = require("../controllers/aboutController");
const { upload } = require('../helper/s3Helper')
const uploadErrorHandler = require('../middlewares/errorMiddleware')


const adminroute = express.Router();

adminroute.get("/users", authenticateAdmin, getAllusers);
adminroute.get("/all-categories", authenticateAdmin, getAllCategory);
adminroute.get("/category/:categoryId", authenticateAdmin, viewCategory);
adminroute.get("/all-course", authenticateAdmin, getAllcourses);
adminroute.get("/course/:courseId", authenticateAdmin, viewCourseByAdmin);
adminroute.get("/payments", authenticateAdmin, getAllpayments);
adminroute.get("/profile", authenticateAdmin, getProfile);
adminroute.get("/coupon", authenticateAdmin, getCoupon);
adminroute.get("/coupon/:couponId", authenticateAdmin, viewCoupon);
adminroute.get("/reviews", authenticateAdmin, getAllReviews);
adminroute.get("/download", authenticateAdmin, downloadPayments);
adminroute.get("/completed-users", authenticateAdmin, getAllCompletedUsers);
adminroute.get("/get-live-video", authenticateAdmin, getLiveSession);
adminroute.get("/get-enquiry", authenticateAdmin, getAllEnquiries);
adminroute.get("/granted-lessons", authenticateAdmin, getGrantedLessons);
adminroute.get("/notifications", authenticateAdmin, getNotifications);
adminroute.get("/blogs", authenticateAdmin, getAllBlogs);
adminroute.get("/blog/:id", authenticateAdmin, getBlogById);
adminroute.get("/gallery", authenticateAdmin, getGalleryImages);
adminroute.get("/company-details", authenticateAdmin, getCompanyDetails);
adminroute.get("/home", authenticateAdmin, getHeroSection);
adminroute.get("/about", authenticateAdmin, getAboutContent);
adminroute.get('/alumni', authenticateAdmin, getAlumni)
adminroute.get('/offline-courses', authenticateAdmin, getOffline)
adminroute.get('/offline-courses/:id', authenticateAdmin, viewOffline)

adminroute.post("/login", adminLogin);
adminroute.post("/logout", adminLogout);
adminroute.post("/add-category", authenticateAdmin, addCategory);
adminroute.post("/course", authenticateAdmin, upload, addCourse);
adminroute.post("/coupon", authenticateAdmin, addCoupon);
adminroute.post("/offline", authenticateAdmin, offlineBookings);
adminroute.post("/access", authenticateAdmin, grantAccess);
adminroute.post("/switch-online", authenticateAdmin, switchToOnline);
adminroute.post("/offline-users", authenticateAdmin, addOfflineUser);
adminroute.post("/create-blog", authenticateAdmin, createBlog);
adminroute.post("/certificate", authenticateAdmin, uploadCertificate);
adminroute.post('/add-review', authenticateAdmin, addReview)
adminroute.post("/upload-live", authenticateAdmin, liveUpload);
adminroute.post("/gallery", authenticateAdmin, uploadGalleryImage);
adminroute.post("/company-details", authenticateAdmin, updateCompanyDetails);
adminroute.post('/alumni', authenticateAdmin, addAlumni)
adminroute.post('/offline-course', authenticateAdmin, addOfflineCourse)

adminroute.put("/edit-coupon/:id", authenticateAdmin, editCoupon);
adminroute.put("/edit-profile", authenticateAdmin, updateProfile);
adminroute.put("/lesson/:lessonId/:courseId", authenticateAdmin, deleteLessons);
adminroute.put("/edit-category/:categoryId", authenticateAdmin, editCategory);
adminroute.put("/users/:userId", authenticateAdmin, manageUsers);
adminroute.put("/reply-review/:reviewId", authenticateAdmin, replyReview);
adminroute.put("/update-course/:courseId", authenticateAdmin, upload, uploadErrorHandler, editCourse);
adminroute.put("/update-blog/:id", authenticateAdmin, updateBlog);
adminroute.put("/update-home", authenticateAdmin, updateHeroSection);
adminroute.put("/update-about", authenticateAdmin, updateAboutContent);
adminroute.put('/alumni', authenticateAdmin, editAlumni)
adminroute.put('/offline-courses', authenticateAdmin, editOfflineCourse)
adminroute.put('/delete-videos/:lessonId/:courseId', authenticateAdmin, deleteLessonVideos)
adminroute.put('/delete-attachment/:lessonId/:courseId', authenticateAdmin, deleteAttachmentFromLesson)
adminroute.put('/delete-pdf/:courseId',authenticateAdmin,deleteCoursePdf)



adminroute.delete("/delete/:categoryId", authenticateAdmin, deleteCategory);
adminroute.delete("/course/:courseId", authenticateAdmin, deleteCourse);
adminroute.delete("/coupon/:couponId", authenticateAdmin, deleteCoupon);
adminroute.delete("/delete-blog/:id", authenticateAdmin, deleteBlog);
adminroute.delete("/gallery/:id", authenticateAdmin, deleteGalleryImage);
adminroute.delete('/alumni', authenticateAdmin, deleteAlumni)
adminroute.delete('/offline-courses/:id', authenticateAdmin, deleteOffline)

adminroute.patch('/markread/:id', authenticateAdmin, markRead)

module.exports = adminroute;
