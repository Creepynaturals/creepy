const express = require("express");
const userroute = express.Router();
const {
  userRegister,
  userLogin,
  verifyOtp,
  userLogout,
} = require("../controllers/userController");

// POST Routes
userroute.post("/register", userRegister);
userroute.post("/login", userLogin);
userroute.post("/verify-otp", verifyOtp);
userroute.post("/logout", userLogout);

module.exports = userroute;
