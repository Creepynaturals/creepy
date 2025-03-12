import React, { useState } from "react";
import { Input, Button, Upload, Row, Col, Card,Avatar,Tabs } from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../../../../frontend/src/Slices/AdminSlice";
import { useEditProfileMutation } from "../../../../frontend/src/Slices/AdminApi";

import ProfileInfo from '../../../../frontend/src/admin/Components/ProfileInfo';
import ExtraInfo from "../../../../frontend/src/admin/Components/ExtraInfo";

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
