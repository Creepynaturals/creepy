import React, { useState, useEffect } from "react";
import {
  Input,
  Button,
  Upload,
  Row,
  Col,
  Card,
  Avatar,
  message,
  DatePicker,
  Modal,
  Form,
} from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
  EditOutlined,
  SaveOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import {
  useUpdateProfileMutation,
  useGetUserProfileQuery,
  useDeleteProfileImageMutation
} from "../../../../frontend/src/Slices/UserApi";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { setUserCredentials } from "../../../../frontend/src/Slices/UserSlice";
import moment from "moment";

const { confirm } = Modal;

const UserProfile = () => {
  const dispatch = useDispatch();
  const { userId } = useParams();
  const userInfo = useSelector((state) => state.userAuth?.userInfo);
  const {
    data,
    isLoading: isLoadingProfile,
    error,
    refetch,
  } = useGetUserProfileQuery(userId);
  const [deleteProfileImage, { isLoading: isDeleting }] = useDeleteProfileImageMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [fileObject, setFileObject] = useState(null);
  const [form] = Form.useForm();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    city: "",
    address: "",
    state: "",
    Institution: "",
    company: "",
    startDate: null,
    endDate: null,
    designation: "",
  });

  // Validation rules
  const validationRules = {
    name: {
      required: true,
      min: 2,
      max: 50,
      pattern: /^[a-zA-Z\s]+$/,
      message: "Name must be 2-50 characters and contain only letters and spaces"
    },
    mobile: {
      required: true,
      pattern: /^\d{10}$/,
      message: "Mobile number must be exactly 10 digits"
    },
    city: {
      required: false,
      min: 2,
      max: 30,
      pattern: /^[a-zA-Z\s]+$/,
      message: "City must be 2-30 characters and contain only letters and spaces"
    },
    address: {
      required: false,
      min: 5,
      max: 200,
      message: "Address must be 5-200 characters"
    },
    state: {
      required: false,
      min: 2,
      max: 30,
      pattern: /^[a-zA-Z\s]+$/,
      message: "State must be 2-30 characters and contain only letters and spaces"
    },
    Institution: {
      required: false,
      min: 2,
      max: 100,
      message: "Institution must be 2-100 characters"
    },
    company: {
      required: false,
      min: 2,
      max: 100,
      message: "Company must be 2-100 characters"
    },
    designation: {
      required: false,
      min: 2,
      max: 50,
      message: "Designation must be 2-50 characters"
    }
  };

  useEffect(() => {
    if (data?.user) {
      const userData = data.user;
      setFormData({
        name: userData.username || "",
        email: userData.email || "",
        mobile: userData.mobile || "",
        city: userData.city || "",
        address: userData.address || "",
        state: userData.state || "",
        Institution: userData.Institution || "",
        company: userData.company || "",
        startDate: userData.startDate ? moment(userData.startDate) : null,
        endDate: userData.endDate ? moment(userData.endDate) : null,
        designation: userData.designation || "",
      });
      setProfileImage(userData.profileImage || null);
    } else if (userInfo) {
      setFormData({
        name: userInfo.username || "",
        email: userInfo.email || "",
        mobile: userInfo.mobile || "",
      });
      setProfileImage(userInfo.profileImage || null);
    }
  }, [userInfo, data]);

  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  // Validation function
  const validateField = (key, value) => {
    const rule = validationRules[key];
    if (!rule) return { isValid: true, message: "" };

    // Check required fields
    if (rule.required && (!value || value.toString().trim() === "")) {
      return { isValid: false, message: `${key.charAt(0).toUpperCase() + key.slice(1)} is required` };
    }

    // Skip validation for empty optional fields
    if (!rule.required && (!value || value.toString().trim() === "")) {
      return { isValid: true, message: "" };
    }

    const stringValue = value.toString().trim();

    // Check minimum length
    if (rule.min && stringValue.length < rule.min) {
      return { isValid: false, message: rule.message };
    }

    // Check maximum length
    if (rule.max && stringValue.length > rule.max) {
      return { isValid: false, message: rule.message };
    }

    // Check pattern
    if (rule.pattern && !rule.pattern.test(stringValue)) {
      return { isValid: false, message: rule.message };
    }

    return { isValid: true, message: "" };
  };

  // Validate all fields
  const validateAllFields = () => {
    const errors = {};
    let isFormValid = true;

    Object.keys(validationRules).forEach(key => {
      const validation = validateField(key, formData[key]);
      if (!validation.isValid) {
        errors[key] = validation.message;
        isFormValid = false;
      }
    });

    // Validate date range
    if (formData.startDate && formData.endDate) {
      if (formData.startDate.isAfter(formData.endDate)) {
        errors.dateRange = "Start date cannot be after end date";
        isFormValid = false;
      }
    }

    return { isValid: isFormValid, errors };
  };

  const handleUpload = ({ file }) => {
    console.log(file, "file");
    console.log("File received:", file);

    if (!file) {
      console.error("No file received!");
      return;
    }

    setFileObject(file);
    const imageUrl = URL.createObjectURL(file);
    setProfileImage(imageUrl);
    message.success("Profile image uploaded successfully!");
  };

  const handleRemove = async () => {
    confirm({
      title: 'Remove Profile Picture',
      icon: <ExclamationCircleOutlined />,
      content: 'Are you sure you want to remove your profile picture?',
      okText: 'Yes, Remove',
      okType: 'danger',
      cancelText: 'Cancel',
      confirmLoading: isDeleting,
      async onOk() {
        try {
          await deleteProfileImage(profileImage).unwrap();
          setProfileImage(null);
          setFileObject(null);
          message.success("Profile picture removed successfully!");
        } catch (error) {
          message.error(`Failed to remove profile picture: ${error.data?.message || error.message}`);
        }
      },
      onCancel() {
        console.log('Profile picture removal cancelled');
      },
    });
  };


  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
    if (data?.user) {
      setProfileImage(data.user.profileImage || null);
    } else if (userInfo) {
      setProfileImage(userInfo.profileImage || null);
    }
    setFileObject(null);
  };

  const handleInputChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));

    // Real-time validation
    const validation = validateField(key, value);
    if (!validation.isValid) {
      message.warning(validation.message);
    }
  };

  const handleSave = async () => {
    // Validate all fields before saving
    const validation = validateAllFields();

    if (!validation.isValid) {
      // Show all validation errors
      Object.values(validation.errors).forEach(error => {
        message.error(error);
      });
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("username", formData.name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("phoneno", formData.mobile);
      formDataToSend.append("city", formData.city);
      formDataToSend.append("address", formData.address);
      formDataToSend.append("state", formData.state);
      formDataToSend.append("Institution", formData.Institution);
      formDataToSend.append("company", formData.company);
      formDataToSend.append("designation", formData.designation);

      if (formData.startDate) {
        formDataToSend.append(
          "startDate",
          formData.startDate.format("YYYY-MM-DD")
        );
      }
      if (formData.endDate) {
        formDataToSend.append("endDate", formData.endDate.format("YYYY-MM-DD"));
      }

      if (fileObject) {
        console.log("Appending file:", fileObject);
        console.log("Profile Image File:", fileObject);
        formDataToSend.append("profileImage", fileObject);
        console.log("FormData:", formDataToSend.get("profileImage"));
      }

      await handleProfileUpdate(formDataToSend);
    } catch (err) {
      message.error(err.data?.message || "Failed to update profile");
      console.error("Update error:", err);
    }
  };

  const handleProfileUpdate = async (profileData) => {
    try {
      const response = await updateProfile(profileData).unwrap();

      message.success(response.message || "Profile updated successfully");

      dispatch(
        setUserCredentials({
          username: profileData.get("username"),
          email: profileData.get("email"),
          mobile: profileData.get("phoneno"),
          profileImage: response.user?.profileImage,
          user_type: response.user?.user_type,
        })
      );
      refetch();
      setIsEditing(false);
    } catch (error) {
      throw error;
    }
  };

  if (isLoadingProfile) {
    return (
      <Card
        loading
        style={{ maxWidth: 800, margin: "auto", padding: "20px" }}
      />
    );
  }

  if (error) {
    return (
      <Card style={{ maxWidth: 800, margin: "auto", padding: "20px" }}>
        <p>
          Error loading profile:{" "}
          {error.data?.message || "Failed to load user data"}
        </p>
      </Card>
    );
  }

  // Custom field rendering with better layout
  const renderFormFields = () => {
    const fieldsLayout = [
      { key: 'name', span: 12 },
      { key: 'email', span: 12 },
      { key: 'mobile', span: 12 },
      { key: 'city', span: 12 },
      { key: 'address', span: 12 },
      { key: 'state', span: 12 },
      { key: 'Institution', span: 12 },
      { key: 'company', span: 12 },
      { key: 'designation', span: 24 }  // Now aligned next to endDate
    ];

    return fieldsLayout.map(({ key, span }) => {
      const value = formData[key];
      const fieldLabel = key.charAt(0).toUpperCase() + key.slice(1);

      return (
        <Col xs={24} sm={span} key={key} style={{ textAlign: "left" }}>
          <h4 style={{ marginBottom: "5px" }}>{fieldLabel}</h4>
          {isEditing ? (
            key === "startDate" || key === "endDate" ? (
              <DatePicker
                value={value}
                onChange={(date) => handleInputChange(key, date)}
                style={{ width: "100%" }}
                placeholder={`Select ${fieldLabel.toLowerCase()}`}
              />
            ) : key === "email" ? (
              <Input
                value={value}
                disabled
                style={{ width: "100%" }}
              />
            ) : (
              <Input
                value={value}
                onChange={(e) => handleInputChange(key, e.target.value)}
                placeholder={`Enter your ${key.toLowerCase()}`}
                style={{ width: "100%" }}
                status={validateField(key, value).isValid ? "" : "error"}
              />
            )
          ) : (
            <p style={{ margin: "5px 0" }}>
              {value?.format
                ? value.format("YYYY-MM-DD")
                : value || "Not specified"}
            </p>
          )}
        </Col>
      );
    });
  };

  return (
    <>
      <Row gutter={[32, 32]} align="middle" justify="center">
        <Col xs={24} sm={8} style={{ textAlign: "center" }}>
          <Avatar
            size={120}
            src={profileImage}
            icon={!profileImage && <UserOutlined />}
          />

          {isEditing && (
            <div
              style={{
                marginTop: "15px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Upload
                name="profileImage"
                showUploadList={false}
                beforeUpload={(file) => {
                  const isImage = file.type.startsWith('image/');
                  if (!isImage) {
                    message.error('You can only upload image files!');
                    return false;
                  }

                  const isLt5M = file.size / 1024 / 1024 < 5;
                  if (!isLt5M) {
                    message.error('Image must be smaller than 5MB!');
                    return false;
                  }

                  handleUpload({ file });
                  return false;
                }}
                accept="image/*"
              >
                <Button icon={<UploadOutlined />}>Upload</Button>
              </Upload>
              {profileImage && (
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={handleRemove}
                >
                  Remove
                </Button>
              )}
            </div>
          )}
        </Col>

        <Col xs={24} sm={16}>
          <Row gutter={[16, 16]} justify="center">
            {renderFormFields()}
          </Row>
        </Col>

        <Col xs={24} style={{ textAlign: "center", marginTop: "20px" }}>
          {isEditing ? (
            <>
              <Button onClick={handleCancel} style={{ marginRight: "10px" }}>
                Cancel
              </Button>
              <Button
                type="primary"
                onClick={handleSave}
                icon={<SaveOutlined />}
                loading={isUpdating}
                style={{ backgroundColor: "#006d75" }}
              >
                Save
              </Button>
            </>
          ) : (
            <Button type="primary" onClick={handleEdit} style={{ backgroundColor: "#006d75" }} icon={<EditOutlined />}>
              Edit Profile
            </Button>
          )}
        </Col>
      </Row>
    </>
  );
};

export default UserProfile;