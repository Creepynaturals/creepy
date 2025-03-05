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
} = require("../controllers/userController");

const {
  getPaymentHistory,
  createPayment,
  verifyPayment,
} = require("../controllers/paymentController");
const {
  viewCourses,
  getPurchasedCourses,
  getAllUserCoursesStatus
} = require("../controllers/courseController");
const {
  listCourses,
  markLessonAsCompleted,
  checkCourseStatus,
  updateCoursesToNotStarted,
} = require("../controllers/courseController");

const {
  addToCart,
  removeFromCart,
  getCart,
} = require("../controllers/cartController");

const authenticateUser = require("../middlewares/userMiddleware");

userroute.get("/courses", listCourses);
userroute.get("/user-courses", authenticateUser, getPurchasedCourses);
userroute.get("/profile/:userId", authenticateUser, getProfile);
userroute.get("/payment/:userId", authenticateUser, getPaymentHistory);
userroute.get("/review/:courseId", authenticateUser, getReview);
userroute.get("/status/:courseId", authenticateUser, checkCourseStatus);
userroute.get("/cart", authenticateUser, getCart);
userroute.get("/course/:courseId", authenticateUser, viewCourses);
userroute.get('/status',authenticateUser,getAllUserCoursesStatus)
userroute.get("/reviews", getAllReviews);

// POST Routes
userroute.post("/register", userRegister);
userroute.post("/login", userLogin);
userroute.post("/verify-otp", verifyOtp);
userroute.post("/logout", authenticateUser, userLogout);
userroute.post("/cart/:courseId", authenticateUser, addToCart);
userroute.post("/review/:courseId", authenticateUser, postReview);
userroute.post("/progress", authenticateUser, markLessonAsCompleted);
userroute.post("/confirm-payment", authenticateUser, createPayment);
userroute.post("/verify", authenticateUser, verifyPayment);
userroute.post("/initial-status", authenticateUser, updateCoursesToNotStarted);

//PUT Routes
userroute.put("/profle", authenticateUser, updateProfile);
userroute.put("/remove/:courseId", authenticateUser, removeFromCart);

module.exports = userroute;
