const express = require("express");
const {
  adminLogin,
  adminLogout,
  getAllusers,
  getProfile,
  updateProfile,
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
} = require("../controllers/courseController");
const {
  addCoupon,
  editCoupon,
  deleteCoupon,
  getCoupon,
  viewCoupon,
} = require("../controllers/couponController");
const { getAllpayments } = require("../controllers/paymentController");

const authenticateAdmin = require("../middlewares/adminMiddleware");

const adminroute = express.Router();

adminroute.get("/users", authenticateAdmin, getAllusers);
adminroute.get("/all-categories", authenticateAdmin, getAllCategory);
adminroute.get("/category/:categoryId", authenticateAdmin, viewCategory);
adminroute.get("/all-course", authenticateAdmin, getAllcourses);
adminroute.get("/course/:courseId", authenticateAdmin, viewCourses);
adminroute.get("/payments", authenticateAdmin, getAllpayments);
adminroute.get("/profile", authenticateAdmin, getProfile);
adminroute.get("/coupon", authenticateAdmin, getCoupon);
adminroute.get("/coupon/:couponId", authenticateAdmin, viewCoupon);

adminroute.post("/login", adminLogin);
adminroute.post("/logout", adminLogout);
adminroute.post("/add-category", authenticateAdmin, addCategory);
adminroute.put("/edit-category/:categoryId", authenticateAdmin, editCategory);
adminroute.post("/course", authenticateAdmin, addCourse);
adminroute.post("/coupon", authenticateAdmin, addCoupon);

adminroute.put("/edit-category", authenticateAdmin, editCategory);
adminroute.put("/edit-coupon/:id", authenticateAdmin, editCoupon);
adminroute.put("/edit-profile", authenticateAdmin, updateProfile);

adminroute.delete("/delete/:categoryId", authenticateAdmin, deleteCategory);
adminroute.delete("/course/:courseId", authenticateAdmin, deleteCourse);
adminroute.delete("/coupon/:couponId", authenticateAdmin, deleteCoupon);

module.exports = adminroute;
