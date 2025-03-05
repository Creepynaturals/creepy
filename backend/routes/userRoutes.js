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
} = require("../controllers/userController");

const { getPaymentHistory,createPayment,verifyPayment } = require('../controllers/paymentController')

const {
  listCourses,
  markLessonAsCompleted,
  checkCourseStatus,
} = require("../controllers/courseController");

const { addToCart,removeFromCart,getCart } = require('../controllers/cartController')

const authenticateUser = require("../middlewares/userMiddleware");

userroute.get('/courses',listCourses)
userroute.get('/profile/:userId',authenticateUser,getProfile)
userroute.get('/payment/:userId',authenticateUser,getPaymentHistory)
userroute.get('/review',authenticateUser,getReview)
userroute.get('/status',authenticateUser,checkCourseStatus)
userroute.get('/cart',authenticateUser,getCart)

// POST Routes
userroute.post("/register", userRegister);
userroute.post("/login", userLogin);
userroute.post("/verify-otp", verifyOtp);
userroute.post("/logout",authenticateUser, userLogout);
userroute.post('/cart/:courseId',authenticateUser,addToCart)
userroute.post('/review',authenticateUser,postReview)
userroute.post('/progress',authenticateUser,markLessonAsCompleted)
userroute.post('/confirm-payment',authenticateUser,createPayment)
userroute.post('/verify',authenticateUser,verifyPayment)


//PUT Routes
userroute.put("/profle", authenticateUser, updateProfile);
userroute.put("/remove/:courseId", authenticateUser, removeFromCart);

module.exports = userroute;
