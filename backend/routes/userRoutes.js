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

<<<<<<< HEAD
const { addToCart,removeFromCart,getCart } = require('../controllers/cartController')
=======
const { addToCart, removeFromCart } = require("../controllers/cartController");
>>>>>>> fe61873a304c6f74f7ab7e01c51e47397eff678e

const authenticateUser = require("../middlewares/userMiddleware");

<<<<<<< HEAD
userroute.get('/courses',listCourses)
userroute.get('/profile/:userId',authenticateUser,getProfile)
userroute.get('/payment/:userId',authenticateUser,getPaymentHistory)
userroute.get('/review',authenticateUser,getReview)
userroute.get('/status',authenticateUser,checkCourseStatus)
userroute.get('/cart',authenticateUser,getCart)
=======
userroute.get("/courses", listCourses);
userroute.get("/profile/:userId", authenticateUser, getProfile);
userroute.get("/payment/:userId", authenticateUser, getPaymentHistory);
userroute.get("/review", authenticateUser, getReview);
userroute.get("/status", authenticateUser, checkCourseStatus);
>>>>>>> fe61873a304c6f74f7ab7e01c51e47397eff678e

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
userroute.put("/remove", authenticateUser, removeFromCart);

module.exports = userroute;
