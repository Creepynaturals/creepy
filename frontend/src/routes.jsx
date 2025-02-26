import { Routes, Route } from "react-router-dom";
import Adminlogin from "./admin/Auth/Adminlogin";
import MyPage from "./admin/Auth/Adminlogin";

const AppRoutes = () => {
  return (
    <Routes>
      {/* <Route path="/" element={<Adminlogin />} /> */}
      <Route path="/admin/login" element={<MyPage />} />
    </Routes>
  );
};

export default AppRoutes;
