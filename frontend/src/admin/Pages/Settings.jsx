import React, { useState } from "react";
import { Tabs, Card } from "antd";
import ProfileInfo from "../Components/ProfileInfo";
import ExtraInfo from "../Components/ExtraInfo";

const { TabPane } = Tabs;

const ProfileSettings = () => {
  return (
    <Card>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Basic Information" key="1">
          <ProfileInfo />
        </TabPane>

        <TabPane tab="Extra Information" key="2">
          <ExtraInfo />
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default ProfileSettings;
