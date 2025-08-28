const express = require("express");
const userroute = express.Router();
const {
  userRegister,
  userLogin,
  verifyOtp,
  userLogout,
  getProfile,
  updateProfile,
  postReview,
  getReview,
  getAllReviews,
  getLiveLink,
  getUsers,
  liveSession,
  sendMessage,
  getCertificate,
  getNotifications,
  googleLogin,
  verifyOTPAndResetPassword,
  forgotPassword,
  markRead,
  getAllAlumni,
  deleteProfileImage,
} = require("../controllers/userController");

const { getAllCategory } = require("../controllers/categoryController");

const {
  getPaymentHistory,
  createPayment,
  verifyPayment,
  checkPayment,
  paymentStatus,
  createWorkshopPayment,
  verifyWorkshopPayment,
} = require("../controllers/paymentController");

const {
  listCourses,
  markLessonAsCompleted,
  checkCourseStatus,
  updateCoursesToNotStarted,
  getPurchasedCourses,
  viewCoursesUser,
  getAllUserCoursesStatus,
  updateQA,
  getOffline,
  viewCourse,
  getCourseWithProgress,
  getLessonStatuses,
  markVideoAsCompleted,
  getVideoProgress,
  getWorkshopCourses,
  viewWorkshop
} = require("../controllers/courseController");
const { getCoupon } = require("../controllers/couponController");

const {
  addToCart,
  removeFromCart,
  getCart,
} = require("../controllers/cartController");

const {
  getCompanyDetails,
} = require("../controllers/companyDetailsController");

const authenticateUser = require("../middlewares/userMiddleware");
const { getAllBlogs, getBlogById } = require("../controllers/blogController");
const { getGalleryImages } = require("../controllers/galleryController");
const { getHeroSection } = require("../controllers/heroSectionController");
const { getAboutContent } = require("../controllers/aboutController");
const authenticateAdmin = require("../middlewares/adminMiddleware");

userroute.get("/courses", listCourses);
userroute.get("/all-users", getUsers);
userroute.get("/all-categories", getAllCategory);
userroute.get("/user-courses", authenticateUser, getPurchasedCourses);
userroute.get("/profile", authenticateUser, getProfile);
userroute.get("/payment", authenticateUser, getPaymentHistory);
userroute.get("/review/:courseId", authenticateUser, getReview);
userroute.get("/status/:courseId", authenticateUser, checkCourseStatus);
userroute.get("/cart", authenticateUser, getCart);
userroute.get("/course/:courseId", authenticateUser, viewCoursesUser);
userroute.get("/status", authenticateUser, getAllUserCoursesStatus);
userroute.get("/reviews", getAllReviews);
userroute.get("/secure-stream", getLiveLink);
userroute.get("/live", liveSession);
userroute.get("/user-coupon", authenticateUser, getCoupon);
userroute.get("/certificates", authenticateUser, getCertificate);
userroute.get("/notifications", authenticateUser, getNotifications);
userroute.get("/blogs", getAllBlogs);
userroute.get("/blog/:id", getBlogById);
userroute.get("/gallery", getGalleryImages);
userroute.get("/company-details", getCompanyDetails);
userroute.get("/home", getHeroSection);
userroute.get("/about", getAboutContent);
userroute.get('/alumni', getAllAlumni);
userroute.get('/offline', getOffline)
userroute.get('/courses/:courseId', viewCourse)
userroute.get('/lesson-status/:courseId', authenticateUser, getLessonStatuses)
userroute.get('/lesson-progress/:courseId', authenticateAdmin, getCourseWithProgress)
userroute.get('/check-payment', authenticateUser, checkPayment)
userroute.get('/course-video/:courseId', getVideoProgress)
userroute.get('/workshops', getWorkshopCourses)
userroute.get('/workshop/:courseId',viewWorkshop)

// POST Routes
userroute.post("/register", userRegister);
userroute.post("/login", userLogin);
userroute.post("/forgot-password", forgotPassword);
userroute.post("/verify-otp-reset-password", verifyOTPAndResetPassword);
userroute.post("/verify-otp", verifyOtp);
userroute.post("/google-login", googleLogin);
userroute.post("/logout", authenticateUser, userLogout);
userroute.post("/cart/:courseId", authenticateUser, addToCart);
userroute.post("/review/:courseId", authenticateUser, postReview);
userroute.post("/progress", authenticateUser, markLessonAsCompleted);
userroute.post("/confirm-payment", authenticateUser, createPayment);
userroute.post("/verify", authenticateUser, verifyPayment);
userroute.post("/initial-status", authenticateUser, updateCoursesToNotStarted);
userroute.post("/enquiry", sendMessage);
userroute.post('/verify-payment', paymentStatus)
userroute.post('/course-video', markVideoAsCompleted)
userroute.post('/workshop-payment',createWorkshopPayment)
userroute.post('/verify-workshop',verifyWorkshopPayment)

//PUT Routes
userroute.put("/profile", authenticateUser, updateProfile);
userroute.put("/remove/:courseId", authenticateUser, removeFromCart);
userroute.put("/update-qa", authenticateUser, updateQA);
userroute.put('/delete-profile', authenticateUser, deleteProfileImage)

userroute.patch('/markread/:id', authenticateUser, markRead)

module.exports = userroute;
