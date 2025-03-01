const express = require("express");
const userroute = express.Router();
const {
  userRegister,
  userLogin,
  verifyOtp,
  userLogout,
  getProfile,
  updateProfile
} = require("../controllers/userController");

const { getPaymentHistory } = require('../controllers/paymentController')

const authenticateUser = require('../middlewares/userMiddleware')


userroute.get('/profile/:userId',authenticateUser,getProfile)
userroute.get('/payment/:userId',authenticateUser,getPaymentHistory)

// POST Routes
userroute.post("/register", userRegister);
userroute.post("/login", userLogin);
userroute.post("/verify-otp", verifyOtp);
userroute.post("/logout", userLogout);

userroute.put('/profle',authenticateUser,updateProfile)






module.exports = userroute;
