import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, Router } from "react-router-dom";
import { Helmet } from "react-helmet-async";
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
import Workshop from "./users/Pages/Workshop";
import WorkshopDescription from "./users/Pages/WorkshopDescription";


const seoConfig = {
  defaultTitle: "Creepy's Natural Care - Master Natural Cosmetics Formulation",
  defaultDescription: "Learn to create unique organic cosmetics and build your skincare entrepreneur business with Creepy's Natural Care Academy. International accreditation available.",
  defaultKeywords: "natural cosmetics, organic skincare, cosmetics formulation, skincare entrepreneur, natural beauty, organic cosmetics course",
  siteUrl: "https://creepysnaturalcareacademy.com",
  defaultImage: "/image-5.png",
  twitterHandle: "@creepysnaturalcare",
  fbAppId: "1061686022754216"
};

// Page-specific SEO data
const pagesSEO = {
  "/": {
    title: "Creepy's Natural Care - Master Natural Cosmetics Formulation",
    description: "Master the art of natural handmade cosmetics formulation. Build your skincare business, become an organic entrepreneur, and create unique organic cosmetics with creepys natural care academy at chennai",
    keywords: "natural cosmetics formulation, organic skincare course, handmade cosmetics, skincare entrepreneur, natural beauty training"
  },
  "/about": {
    title: "About Creepy's Natural Care Academy - Natural Cosmetics Training",
    description: "Learn about Creepy's Natural Care Academy - A Central Government affiliated vocational service providing international accreditation in natural cosmetics formulation with creepys natural care academy at chennai.",
    keywords: "natural cosmetics academy, organic skincare training, cosmetics formulation course, international accreditation"
  },
  "/courses": {
    title: "Natural Cosmetics Courses - Organic Skincare Training Programs",
    description: "Explore our comprehensive natural cosmetics formulation courses. Learn to create organic skincare products with international certification with creepys natural care academy at chennai.",
    keywords: "natural cosmetics course, organic skincare training, cosmetics formulation program, skincare certification"
  },
  "/gallery": {
    title: "Gallery - Natural Cosmetics Creations | Creepy's Natural Care",
    description: "View our gallery of natural cosmetics creations, student work, and organic skincare products made by our academy graduates with creepys natural care academy at chennai.",
    keywords: "natural cosmetics gallery, organic skincare products, handmade cosmetics, student creations"
  },
  "/blog": {
    title: "Natural Cosmetics Blog - Tips, Recipes & Industry Insights",
    description: "Read our latest blog posts about natural cosmetics formulation, organic skincare tips, industry trends, and entrepreneurship advice with creepys natural care academy at chennai.",
    keywords: "natural cosmetics blog, organic skincare tips, cosmetics formulation tips, skincare entrepreneur advice"
  },
  "/contact": {
    title: "Contact Us - Creepy's Natural Care Academy",
    description: "Get in touch with Creepy's Natural Care Academy for natural cosmetics training, course inquiries, and organic skincare education with creepys natural care academy at chennai.",
    keywords: "contact natural cosmetics academy, cosmetics training inquiry, organic skincare course contact"
  },
  "/syllabus": {
    title: "Course Syllabus - Natural Cosmetics Formulation Training",
    description: "View detailed syllabus for our natural cosmetics formulation courses, including organic skincare training modules and certification details with creepys natural care academy at chennai.",
    keywords: "natural cosmetics syllabus, organic skincare course curriculum, cosmetics formulation training program"
  },
  "/privacy-policy": {
    title: "Privacy Policy - Creepy's Natural Care Academy",
    description: "Read our privacy policy to understand how we collect, use, and protect your personal information when you use our natural cosmetics training services with creepys natural care academy at chennai.",
    keywords: "privacy policy, data protection, natural cosmetics academy privacy, personal information protection"
  },
  "/terms-and-conditions": {
    title: "Terms and Conditions - Creepy's Natural Care Academy",
    description: "Review our terms and conditions for using Creepy's Natural Care Academy services, natural cosmetics courses, and online training programs with creepys natural care academy at chennai.",
    keywords: "terms and conditions, natural cosmetics course terms, academy terms of service, training program conditions"
  },
  "/refund-policy": {
    title: "Refund Policy - Creepy's Natural Care Academy",
    description: "Learn about our refund policy for natural cosmetics courses and training programs at Creepy's Natural Care Academy with creepys natural care academy at chennai.",
    keywords: "refund policy, course refund, natural cosmetics training refund, academy refund terms"
  },
  "/login": {
    title: "Login - Creepy's Natural Care Academy",
    description: "Login to your Creepy's Natural Care Academy account to access your natural cosmetics courses, certificates, and training materials with creepys natural care academy at chennai.",
    keywords: "login, student login, natural cosmetics course access, academy login, skincare training portal"
  },
  "/register": {
    title: "Register - Join Creepy's Natural Care Academy",
    description: "Create your account at Creepy's Natural Care Academy to start your journey in natural cosmetics formulation and organic skincare entrepreneurship with creepys natural care academy at chennai.",
    keywords: "register, sign up, natural cosmetics course registration, academy enrollment, skincare training signup"
  },
  "/forgot-password": {
    title: "Forgot Password - Creepy's Natural Care Academy",
    description: "Reset your password for Creepy's Natural Care Academy account to regain access to your natural cosmetics courses and training material with creepys natural care academy at chennai.",
    keywords: "forgot password, password reset, account recovery, natural cosmetics course access"
  }
};

const SEOHead = ({ path }) => {
  const seo = pagesSEO[path] || {};
  const title = seo.title || seoConfig.defaultTitle;
  const description = seo.description || seoConfig.defaultDescription;
  const keywords = seo.keywords || seoConfig.defaultKeywords;
  const canonicalUrl = `${seoConfig.siteUrl}${path}`;
  console.log(canonicalUrl, 'url')

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={`${seoConfig.siteUrl}${seoConfig.defaultImage}`} />
      <meta property="og:site_name" content="Creepy's Natural Care Academy" />
      <meta property="fb:app_id" content={seoConfig.fbAppId} />

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${seoConfig.siteUrl}${seoConfig.defaultImage}`} />
      <meta name="twitter:site" content={seoConfig.twitterHandle} />

      {/* Additional SEO Tags */}
      <meta name="author" content="Creepy's Natural Care Academy" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
      <meta name="language" content="English" />
      <meta name="revisit-after" content="7 days" />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          "name": "Creepy's Natural Care Academy",
          "description": description,
          "url": seoConfig.siteUrl,
          "logo": `${seoConfig.siteUrl}${seoConfig.defaultImage}`,
          "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "Customer Service",
            "url": `${seoConfig.siteUrl}/contact`
          },
          "sameAs": [
            "https://www.facebook.com/creepysnaturalcare",
            "https://www.instagram.com/creepysnaturalcare"
          ]
        })}
      </script>
    </Helmet>
  );
};

const AppRoutes = () => {
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  console.log(location.pathname, 'name-path')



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
    "/refund-policy",
    "/workshop"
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
    const trackPageView = () => {
      const pagePath = location.pathname + location.search;
      const pageTitle = document.title;

      if (typeof window.dataLayer !== 'undefined') {
        window.dataLayer.push({
          event: 'page_view',
          page_path: pagePath,
          page_title: pageTitle
        });
      }

      if (typeof window.fbq !== 'undefined') {
        window.fbq('track', 'PageView');
      }


      console.log('Page tracked:', pagePath);
    };

    const timer = setTimeout(trackPageView, 100);
    return () => clearTimeout(timer);
  }, [location]);

  return loading ? (
    <Preloader />
  ) : (
    <>
      <SEOHead path={location.pathname} />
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
        <Route path="/workshop" element={<Workshop />} />
        <Route path="/course-details/:id" element={<CourseDescription />} />
        <Route path='/workshop-details/:id' element={<WorkshopDescription/>} />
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
    </>
  );
};

export default AppRoutes;
