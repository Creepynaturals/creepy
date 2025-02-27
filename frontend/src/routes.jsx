import { Routes, Route } from "react-router-dom";
import LoginPage from "./admin/Auth/Adminlogin";
import AdminDashboard from "./admin/Pages/Dasboard";

const AppRoutes = () => {
  return (
    <Routes>
      {/* <Route path="/" element={<Adminlogin />} /> */}
      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminDashboard />} />

    </Routes>
  );
};

export default AppRoutes;
