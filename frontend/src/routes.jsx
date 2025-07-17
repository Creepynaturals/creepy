import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, Router } from "react-router-dom";
import ProtectedAdmin from "../../frontend/src/admin/Global/ProtectedAdmin";
import LoginPage from "../../frontend/src/admin/Auth/Adminlogin";
import AdminHome from "../../frontend/src/admin/Pages/Home";
import MainLayout from "../../frontend/src/admin/Global/Layout";
import User from "../../frontend/src/admin/Pages/Users";
import Category from "../../frontend/src/admin/Pages/Category";
import AdminCourse from "../../frontend/src/admin/Pages/Course";
import CourseDetails from "../../frontend/src/admin/Components/CourseDetails";
import Coupons from "../../frontend/src/admin/Pages/Coupons";
import Payments from "../../frontend/src/admin/Pages/Payments";
import Live from "../../frontend/src/admin/Pages/Live";
import SettingsPage from "../../frontend/src/admin/Pages/Settings";
import Enquiry from "../../frontend/src/admin/Pages/Enquries";
import AdminNotifications from "../../frontend/src/admin/Pages/Notifications";
import AdminBlog from "../../frontend/src/admin/Pages/AdminBlog";

import ProtectedRoute from "../../frontend/src/users/Auth/ProtectedRoutes";
import Preloader from "../../frontend/src/users/Global/Preloader";
import LoginForm from "../../frontend/src/users/Auth/Login";
import RegisterForm from "../../frontend/src/users/Auth/Register";
import Home from "../../frontend/src/users/Pages/Home";
import About from "../../frontend/src/users/Pages/About";
import Gallery from "../../frontend/src/users/Pages/Gallery";
import Course from "../../frontend/src/users/Pages/Courses";
import Contact from "../../frontend/src/users/Pages/Contact";
import ForgotPassword from "../../frontend/src/users/Auth/ForgotPassword";
import Dashboard from "../../frontend/src/users/Pages/Dashboard";
import UserSettings from "../../frontend/src/users/Pages/Settings";
import AvailableCourses from "../../frontend/src/users/Pages/AvailableCourse";
import Cart from "../../frontend/src/users/Pages/Cart";
import UserPayments from "../../frontend/src/users/Pages/UserPayments";
import MainLayoutUser from "../../frontend/src/users/Global/Layout";
import UserCourseDetails from "../../frontend/src/users/Components/UserCourseDetails";
import Certificate from "../../frontend/src/users/Pages/Certificate";
import Notifications from "../../frontend/src/users/Pages/Notifications";
import Questionnare from "../../frontend/src/users/Components/Questionnare";
import CourseDescription from "../../frontend/src/users/Pages/CourseDescription";
import Blog from "../../frontend/src/users/Pages/Blog";
import Syllabus from "../../frontend/src/users/Pages/Syllabus";
import BlogDetail from "../../frontend/src/users/Pages/BlogDetail";
import OfflineCourseDetails from "../../frontend/src/admin/Components/OfflineCourseDetails";
import SyllabusDescription from "../../frontend/src/users/Pages/SyllabusDescription";
import TermsandCondition from "./users/Pages/TermsandCondition";
import PrivacyPolicy from "./users/Pages/PrivacyPolicy";
import RefundPolicy from "./users/Pages/RefundPolicy";

const AppRoutes = () => {
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  const preloaderRoutes = [
    "/",
    "/about",
    "/gallery",
    "/courses",
    "/contact",
    "/blog",
    "/syllabus",
    "/terms-and-conditions",
    "/privacy-policy",
    "/refund-policy"
  ];

  useEffect(() => {
    if (preloaderRoutes.includes(location.pathname)) {
      setLoading(true);
      const timer = setTimeout(() => setLoading(false), 2000);
      return () => clearTimeout(timer);
    } else {
      setLoading(false);
    }
  }, [location]);

  useEffect(() => {
    if (typeof window.dataLayer !== 'undefined') {
      window.dataLayer.push({
        event: 'page_view',
        page_path: location.pathname + location.search,
        page_title: document.title
      });
    }

    if (typeof window.fbq !== 'undefined') {
      window.fbq('track', 'PageView');
    }

    if (typeof window.gtag !== 'undefined') {
      window.gtag('config', 'IsTf9QALLiq04hl6EYjvCfW7TjbuMOUE7EOvxjYKeY4', {
        page_path: location.pathname + location.search,
        page_title: document.title
      });
    }

    console.log('Page tracked:', location.pathname);
  }, [location]);

  return loading ? (
    <Preloader />
  ) : (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/terms-and-conditions" element={<TermsandCondition />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />
      <Route path="/syllabus" element={<Syllabus />} />
      <Route path="/blog/:id" element={<BlogDetail />} />
      <Route path="/courses" element={<Course />} />
      <Route path="/course-details/:id" element={<CourseDescription />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/syllabus-details/:id" element={<SyllabusDescription />} />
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
          path="/course/questionnaire/:courseId"
          element={<ProtectedRoute element={<Questionnare />} />}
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
          path="/admin/blog"
          element={<ProtectedAdmin element={<AdminBlog />} />}
        />
        <Route
          path="/admin/course/:id"
          element={<ProtectedAdmin element={<CourseDetails />} />}
        />
        <Route
          path="/admin/offline-course/:id"
          element={<ProtectedAdmin element={<OfflineCourseDetails />} />}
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
