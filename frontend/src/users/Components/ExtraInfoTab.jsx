import React from "react";
import AvailableCourses from "../Pages/AvailableCourse";
import UserPayments from "../Pages/UserPayments";
import Notifications from "../Pages/Notifications";
const ExtraInfoTab = () => {
  return (
    <div>
      <AvailableCourses />
      <UserPayments />
      <Notifications />
    </div>
  );
};

export default ExtraInfoTab;
