import React from "react";
import OnlineUsersTable from "./OnlineUsersTable";
import OfflineUsersTable from "./OfflineUsersTable";
import AdminNotifications from "../Pages/Notifications";
const ExtraInfo = () => {
  return (
    <>
      <OnlineUsersTable />
      <OfflineUsersTable />
      <AdminNotifications />
    </>
  );
};

export default ExtraInfo;
