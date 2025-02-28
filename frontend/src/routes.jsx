import { Routes, Route } from "react-router-dom";

import LoginPage from "./admin/Auth/Adminlogin";
import AdminDashboard from "./admin/Pages/Dasboard";
import Students from "./admin/Pages/Student";


import LoginForm from "./users/Auth/Login";
import RegisterForm from "./users/Auth/Register";
import Home from "./users/Pages/Home";
import About from "./users/Pages/About";
import Gallery from "./users/Pages/Gallery";
import Course from "./users/Pages/Courses";
import Contact from "./users/Pages/Contact";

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

      {/* Admin routes */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin/students" element={<Students/>} />
    </Routes>
  );
};

export default AppRoutes;
