import { Routes, Route } from "react-router-dom";
import ProtectedAdmin from "./admin/Global/ProtectedAdmin";
import LoginPage from "./admin/Auth/Adminlogin";
import AdminHome from "../../frontend/src/admin/Pages/Home";
import MainLayout from "./admin/Global/Layout";
import User from "./admin/Pages/Users";
import Category from "./admin/Pages/Category";
import AdminCourse from "./admin/Pages/Course";
import CourseDetails from "./admin/Components/CourseDetails";
import Coupons from "./admin/Pages/Coupons";
import Payments from "./admin/Pages/Payments";
import Live from "./admin/Pages/Live";
import SettingsPage from "./admin/Pages/Settings";
import Enquiry from "./admin/Pages/Enquries";

import ProtectedRoute from "./users/Auth/ProtectedRoutes";
import LoginForm from "./users/Auth/Login";
import RegisterForm from "./users/Auth/Register";
import Home from "./users/Pages/Home";
import About from "./users/Pages/About";
import Gallery from "./users/Pages/Gallery";
import Course from "./users/Pages/Courses";
import Contact from "./users/Pages/Contact";
import ForgotPassword from "./users/Auth/ForgotPassword";
import Dashboard from "./users/Pages/Dashboard";
import UserSettings from "./users/Pages/Settings";
import AvailableCourses from "./users/Pages/AvailableCourse";
import Cart from "./users/Pages/Cart";
import UserPayments from "./users/Pages/UserPayments";
import MainLayoutUser from "./users/Global/Layout";
import UserCourseDetails from "./users/Components/UserCourseDetails";
import Certificate from "./users/Pages/Certificate";
import Notifications from "./users/Pages/Notifications";
import AdminNotifications from "./admin/Pages/Notifications";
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

      <Route element={<MainLayoutUser />}>
        <Route
          path="/dashboard"
          element={<ProtectedRoute element={<Dashboard />} />}
        />
        <Route
          path="/course"
          element={<ProtectedRoute element={<AvailableCourses />} />}
        />
        <Route
          path="/settings"
          element={<ProtectedRoute element={<UserSettings />} />}
        />
        <Route
          path="/certificate"
          element={<ProtectedRoute element={<Certificate />} />}
        />
        <Route
          path="/payments"
          element={<ProtectedRoute element={<UserPayments />} />}
        />
        <Route path="/cart" element={<ProtectedRoute element={<Cart />} />} />
        <Route
          path="/course/:id"
          element={<ProtectedRoute element={<UserCourseDetails />} />}
        />
        <Route
          path="/notifications"
          element={<ProtectedRoute element={<Notifications />} />}
        />
      </Route>

      {/* Admin routes */}

      <Route path="/admin/login" element={<LoginPage />} />
      <Route element={<MainLayout />}>
        <Route
          path="/admin"
          element={<ProtectedAdmin element={<AdminHome />} />}
        />
        <Route
          path="/admin/user"
          element={<ProtectedAdmin element={<User />} />}
        />
        <Route
          path="/admin/category"
          element={<ProtectedAdmin element={<Category />} />}
        />
        <Route
          path="/admin/course"
          element={<ProtectedAdmin element={<AdminCourse />} />}
        />
        <Route
          path="/admin/coupon"
          element={<ProtectedAdmin element={<Coupons />} />}
        />
        <Route
          path="/admin/payments"
          element={<ProtectedAdmin element={<Payments />} />}
        />
        <Route
          path="/admin/website"
          element={<ProtectedAdmin element={<Live />} />}
        />
        <Route
          path="/admin/course/:id"
          element={<ProtectedAdmin element={<CourseDetails />} />}
        />
         <Route
          path="/admin/notifications"
          element={<ProtectedAdmin element={<AdminNotifications />} />}
        />
        <Route
          path="/admin/enquiry"
          element={<ProtectedAdmin element={<Enquiry />} />}
        />
        <Route
          path="/admin/settings"
          element={<ProtectedAdmin element={<SettingsPage />} />}
        />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
