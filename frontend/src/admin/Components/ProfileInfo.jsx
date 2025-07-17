import React, { useState } from "react";
import { Input, Button, Upload, Row, Col, Card, Avatar, message, Spin, Modal } from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
  ExclamationCircleOutlined
} from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../../../../frontend/src/Slices/AdminSlice";
import { useEditProfileMutation, useUpdateAdminMutation, useDeleteAdminImageMutation, useSendAdminOtpMutation, useVerifyOtpAndResetPasswordMutation } from "../../../../frontend/src/Slices/AdminApi";
const { confirm } = Modal;

const ProfileInfo = () => {
  const dispatch = useDispatch();
  const { adminInfo } = useSelector((state) => state.adminAuth);
  const [deleteAdminImage, { isLoading: isDeleting }] = useDeleteAdminImageMutation();
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: adminInfo?.name || '',
    profileImage: adminInfo?.profileImage || "",
    newPassword: "",
    oldPassword: "",
    confirmPassword: ""
  });
  const [formisLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [file, setFile] = useState('')

  const [editProfile] = useEditProfileMutation();
  const [updateAdmin, { isLoading }] = useUpdateAdminMutation();
  const [verifyOtpAndResetPassword] = useVerifyOtpAndResetPasswordMutation();
  const [sendAdminOtp] = useSendAdminOtpMutation();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    if (formData.oldPassword || formData.newPassword || formData.confirmPassword) {
      if (!formData.oldPassword) {
        message.error('Please enter your current password');
        return false;
      }

      if (!formData.newPassword) {
        message.error('Please enter a new password');
        return false;
      }

      if (formData.newPassword.length < 6) {
        message.error('New password must be at least 6 characters long');
        return false;
      }

      if (formData.newPassword !== formData.confirmPassword) {
        message.error('New passwords do not match');
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const uploadFormData = new FormData();

      // Append text fields
      uploadFormData.append("name", formData.name.trim());

      if (formData.oldPassword && formData.newPassword) {
        uploadFormData.append("oldPassword", formData.oldPassword);
        uploadFormData.append("newPassword", formData.newPassword);
      }

      // Append profile image if there's a new file
      if (file) {
        uploadFormData.append("profileImage", file);
      }

      const response = await updateAdmin(uploadFormData).unwrap();

      // Update local state
      const updatedFormData = {
        ...formData,
        profileImage: response.profileImage || formData.profileImage,
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      };

      dispatch(setCredentials(updatedFormData));
      setFormData(updatedFormData);
      setFile(null);
      setIsEditing(false);

      message.success(response.message || 'Admin details updated successfully');

    } catch (error) {
      console.error('Update failed:', error);
      message.error(
        error?.data?.message ||
        error?.message ||
        'Failed to update admin details'
      );
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setFormData(prev => ({
      ...prev,
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    }));
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: adminInfo?.name || '',
      profileImage: adminInfo?.profileImage || "",
      newPassword: "",
      oldPassword: "",
      confirmPassword: ""
    });
    setFile(null);
  };

  const handleUpload = ({ file }) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      message.error('You can only upload JPG/JPEG/PNG files!');
      return false;
    }

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Image must be smaller than 2MB!');
      return false;
    }

    setFile(file);
    setFormData({
      ...formData,
      profileImage: URL.createObjectURL(file), // Temporary preview
    });

    message.success("Image selected. Click 'Save' to upload.");
    return false; // Prevent automatic upload
  };

  const sendOtp = async () => {
    console.log('otp send')
    if (!email) {
      return message.error("Please enter your email");
    }

    try {
      const res = await sendAdminOtp(email).unwrap();
      message.success(res.message || "OTP sent successfully To Your Email,Please Check the Spam Folder!");
      setIsForgotModalOpen(false);
      setIsOtpModalOpen(true);
    } catch (err) {
      console.error("OTP Send Error:", err);
      message.error(err?.data?.message || "Failed to send OTP");
    }
  };

  const handleRemove = async () => {
    Modal.confirm({
      title: 'Remove Profile Picture',
      icon: <ExclamationCircleOutlined />,
      content: 'Are you sure you want to remove your profile picture?',
      okText: 'Yes, Remove',
      okType: 'danger',
      cancelText: 'Cancel',
      confirmLoading: isDeleting,
      onOk: async () => {
        try {
          if (formData.profileImage) {
            await deleteAdminImage(formData.profileImage).unwrap();
          }
          setFormData((prev) => ({
            ...prev,
            profileImage: null,
          }));
          setFile(null); // Clear any selected file
          message.success("Profile picture removed successfully!");
        } catch (error) {
          message.error(
            `Failed to remove profile picture: ${error?.data?.message || error?.message || "Unknown error"}`
          );
          throw error;
        }
      }
    });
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
              accept="image/jpeg,image/png,image/jpg"
              showUploadList={false}
              beforeUpload={() => false}
              onChange={handleUpload}
            >
              <Button icon={<UploadOutlined />}>Upload</Button>
            </Upload>
            {formData.profileImage && (
              <Button
                icon={<DeleteOutlined />}
                onClick={handleRemove}
                style={{ marginLeft: "10px" }}
                danger
              >
                Remove
              </Button>
            )}
          </div>
        )}
      </Col>
      <Spin spinning={formisLoading || isUpdating}>
        <Row gutter={16}>
          {isEditing && (
            <>
              <Col span={24}>
                <h4>User Name</h4>
                <Input
                  name="userName"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter your user name"
                  style={{ width: '100%' }}
                />
              </Col>
            </>
          )}
        </Row>
      </Spin>

      <Col span={24} style={{ textAlign: "right", marginTop: "20px" }}>
        {!isEditing && (
          <>
            <Button
              onClick={() => setIsForgotModalOpen(true)}
              style={{
                marginRight: "10px",
                backgroundColor: "#006d75",
                borderColor: "#006d75",
                color: "white",
              }}
            >
              Forgot Password
            </Button>
            <Button
              type="primary"
              onClick={handleEdit}
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
            >
              Edit
            </Button>
          </>
        )}
        {isEditing && (
          <>
            <Button
              onClick={handleCancel}
              style={{ marginRight: "10px" }}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleSave}
              loading={isUpdating}
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
            >
              Save
            </Button>
          </>
        )}
      </Col>

      <Modal
        title="Forgot Password"
        open={isForgotModalOpen}
        onOk={sendOtp}
        onCancel={() => setIsForgotModalOpen(false)}
      >
        <Input
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Modal>

      <Modal
        title="Enter OTP"
        open={isOtpModalOpen}
        onCancel={() => setIsOtpModalOpen(false)}
        onOk={() => {
          if (!otp) {
            return message.error("Please enter the OTP");
          }
          // Open reset password modal
          setIsOtpModalOpen(false);
          setIsResetModalOpen(true);
        }}
        okText="Verify OTP"
      >
        <Input
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />
      </Modal>

      <Modal
        title="Reset Password"
        open={isResetModalOpen}
        onCancel={() => setIsResetModalOpen(false)}
        onOk={async () => {
          if (!newPassword || !confirmPassword) {
            return message.error("Please fill all password fields");
          }

          if (newPassword !== confirmPassword) {
            return message.error("Passwords do not match");
          }

          try {
            const res = await verifyOtpAndResetPassword({
              email,
              otp,
              password: newPassword,
              confirmPassword,
            }).unwrap();

            message.success(res.message || "Password reset successfully");
            setIsResetModalOpen(false);

            // Clear all fields
            setOtp('');
            setNewPassword('');
            setConfirmPassword('');
            setEmail('');
          } catch (err) {
            message.error(err?.data?.message || "Failed to reset password");
          }
        }}
        okText="Reset Password"
        confirmLoading={isLoading}
      >
        <Input.Password
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          style={{ marginBottom: 10 }}
        />

        <Input.Password
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

      </Modal>

    </Row>
  );
};

export default ProfileInfo;
