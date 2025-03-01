import { Routes, Route } from "react-router-dom";

import LoginPage from "./admin/Auth/Adminlogin";
import AdminHome from "./admin/pages/home";
import MainLayout from "./admin/Global/Layout";
import User from "./admin/Pages/Users";
import Category from "./admin/Pages/Category";
import AdminCourse from "./admin/Pages/Course";
import CourseDetails from "./admin/Components/CourseDetails";
import Coupons from "./admin/Pages/Coupons";
import Payments from "./admin/Pages/Payments";

import LoginForm from "./users/Auth/Login";
import RegisterForm from "./users/Auth/Register";
import Home from "./users/Pages/Home";
import About from "./users/Pages/About";
import Gallery from "./users/Pages/Gallery";
import Course from "./users/Pages/Courses";
import Contact from "./users/Pages/Contact";
import ForgotPassword from "./users/Auth/ForgotPassword";

const AppRoutes = () => {
  return (
    <Routes>
      {/* User Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/courses" element={<Course />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Admin routes */}

      <Route path="/admin/login" element={<LoginPage />} />
      <Route element={<MainLayout />}>
        <Route path="/admin" element={<AdminHome />} />
        <Route path="/admin/user" element={<User />} />
        <Route path="/admin/category" element={<Category />} />
        <Route path="/admin/course" element={<AdminCourse />} />
        <Route path="/admin/coupon" element={<Coupons />} />
        <Route path="/admin/payments" element={<Payments />} />
        <Route path="/admin/course/:id" element={<CourseDetails />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
