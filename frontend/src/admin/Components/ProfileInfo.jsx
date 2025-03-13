import React, { useState } from "react";
import { Input, Button, Upload, Row, Col, Card, Avatar } from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../../../../frontend/src/Slices/AdminSlice";
import { useEditProfileMutation } from "../../../../frontend/src/Slices/AdminApi";

const ProfileInfo = () => {
  const dispatch = useDispatch();
  const { adminInfo } = useSelector((state) => state.adminAuth);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: adminInfo?.name,
    profileImage: adminInfo?.profileImage || "",
  });

  const [editProfile] = useEditProfileMutation();

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = () => {
    dispatch(setCredentials(formData));
    setIsEditing(false);
  };

  const handleUpload = async ({ file }) => {
    const uploadFormData = new FormData();
    uploadFormData.append("profileImage", file);

    try {
      const response = await editProfile({
        name: adminInfo?.name,
        formData: uploadFormData,
      }).unwrap();

      if (response.admin) {
        setFormData({ ...formData, profileImage: response.admin.profileImage });
        dispatch(
          setCredentials({
            ...adminInfo,
            profileImage: response.admin.profileImage,
          })
        );
        message.success("Profile image updated successfully!");
      }
    } catch (error) {
      console.error("Upload failed:", error);
      message.error("Failed to update profile image.");
    }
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
            <Button
              type="primary"
              onClick={handleSave}
              style={{
                backgroundColor: "#0c0847",
                borderColor: "#0c0847",
              }}
            >
              Save
            </Button>
          </>
        ) : (
          <Button
            type="primary"
            onClick={handleEdit}
            style={{
              backgroundColor: "#0c0847",
              borderColor: "#0c0847",
            }}
          >
            Edit
          </Button>
        )}
      </Col>
    </Row>
  );
};

export default ProfileInfo;
