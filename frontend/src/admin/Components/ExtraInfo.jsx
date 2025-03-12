import React from "react";
import OnlineUsersTable from "../../../../frontend/src/admin/Components/OnlineUsersTable";
import OfflineUsersTable from "../../../../frontend/src/admin/Components/OfflineUsersTable";
import AdminNotifications from "../../../../frontend/src/admin/Pages/Notifications";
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
