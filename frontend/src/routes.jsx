import { Routes, Route } from "react-router-dom";
import Adminlogin from "./admin/Auth/Adminlogin";
import LoginForm from "./users/Auth/Login";
import RegisterForm from "./users/Auth/Register";
import LoginPage from "./admin/Auth/Adminlogin";
import AdminDashboard from "./admin/Pages/Dasboard";

const AppRoutes = () => {
  return (
    <Routes>
      {/* <Route path="/" element={<Adminlogin />} /> */}

      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminDashboard />} />

    </Routes>
  );
};

export default AppRoutes;
