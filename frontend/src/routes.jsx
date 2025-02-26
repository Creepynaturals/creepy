import { Routes, Route } from "react-router-dom";
import Adminlogin from "./admin/Auth/Adminlogin";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Adminlogin />} />
    </Routes>
  );
};

export default AppRoutes;
