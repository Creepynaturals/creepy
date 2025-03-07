import React from "react";
import OnlineUsersTable from "./OnlineUsersTable";
import OfflineUsersTable from "./OfflineUsersTable";
const ExtraInfo = () => {
  return (
    <>
      <OnlineUsersTable />
      <OfflineUsersTable />
    </>
  );
};

export default ExtraInfo;
