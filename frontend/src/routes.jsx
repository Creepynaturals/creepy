import { Routes, Route } from "react-router-dom";
import Adminlogin from "./admin/Auth/Adminlogin";
import LoginForm from "./users/Auth/Login";
import RegisterForm from "./users/Auth/Register";
import MyPage from "./admin/Auth/Adminlogin";

const AppRoutes = () => {
  return (
    <Routes>
      {/* <Route path="/" element={<Adminlogin />} /> */}
      <Route path="/admin/login" element={<MyPage />} />
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
    </Routes>
  );
};

export default AppRoutes;
