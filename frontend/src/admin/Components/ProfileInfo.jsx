import React, { useState } from "react";
import { Input, Button, Upload, Row, Col, Avatar } from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../../Slices/AdminSlice";

const ProfileInfo = () => {
  const dispatch = useDispatch();
  const { adminInfo } = useSelector((state) => state.adminAuth);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: adminInfo?.name,
    profileImage: adminInfo?.profileImage || "",
  });

  const handleEdit = () => setIsEditing(true);
  const handleCancel = () => setIsEditing(false);
  const handleSave = () => {
    dispatch(setCredentials(formData));
    setIsEditing(false);
  };

  const handleUpload = (info) => {
    console.log("Uploading: ", info);
  };

  const handleRemove = () => {
    setFormData({ ...formData, profileImage: "" });
  };

  return (
    <Row gutter={[16, 16]} align="middle" justify="center">
      <Col span={24} style={{ textAlign: "center" }}>
        <Avatar
          size={100}
          src={formData.profileImage}
          icon={!formData.profileImage && <UserOutlined />}
        />
        {isEditing && (
          <div style={{ marginTop: "10px" }}>
            <Upload
              showUploadList={false}
              beforeUpload={() => false}
              onChange={handleUpload}
            >
              <Button icon={<UploadOutlined />}>Upload</Button>
            </Upload>
            <Button
              icon={<DeleteOutlined />}
              onClick={handleRemove}
              style={{ marginLeft: "10px" }}
              danger
            >
              Remove
            </Button>
          </div>
        )}
      </Col>

      <Col span={12}>
        <h4>Full Name *</h4>
        <Input name="fullName" value={formData.name} disabled />
      </Col>

      <Col span={24} style={{ textAlign: "right", marginTop: "10px" }}>
        {isEditing ? (
          <>
            <Button onClick={handleCancel} style={{ marginRight: "10px" }}>
              Cancel
            </Button>
            <Button type="primary" onClick={handleSave}>
              Save
            </Button>
          </>
        ) : (
          <Button type="primary" onClick={handleEdit}>
            Edit
          </Button>
        )}
      </Col>
    </Row>
  );
};

export default ProfileInfo;
