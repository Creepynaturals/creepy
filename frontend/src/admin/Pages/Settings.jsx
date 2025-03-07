import React, { useState } from "react";
import { Tabs, Input, Button, Upload, Row, Col, Card, Avatar } from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../../Slices/AdminSlice";
import { useEditProfileMutation } from "../../Slices/AdminApi";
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
