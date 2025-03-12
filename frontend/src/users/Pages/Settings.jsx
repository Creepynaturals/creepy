import React, { useState } from "react";
import { Tabs, Card } from "antd";
import UserProfileTab from "../../../../frontend/src/users/Components/UserProfileTab";
import ExtraInfoTab from "../../../../frontend/src/users/Components/ExtraInfoTab";
const { TabPane } = Tabs;

const UserSettings = () => {
  return (
    <Card>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Basic Information" key="1">
          <UserProfileTab />
        </TabPane>
        <TabPane tab="Extra Information" key="2">
          <ExtraInfoTab />
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default UserSettings;