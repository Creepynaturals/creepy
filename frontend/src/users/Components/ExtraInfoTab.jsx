import React from "react";
import AvailableCourses from "../../../../frontend/src/users/Pages/AvailableCourse";
import UserPayments from "../../../../frontend/src/users/Pages/UserPayments";
import Notifications from "../../../../frontend/src/users/Pages/Notifications";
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
