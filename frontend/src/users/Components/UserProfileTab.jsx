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
} from "antd";
import {
  UploadOutlined,
  DeleteOutlined,
  UserOutlined,
  EditOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import {
  useUpdateProfileMutation,
  useGetUserProfileQuery,
} from "../../../../frontend/src/Slices/UserApi";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { setUserCredentials } from "../../../../frontend/src/Slices/UserSlice";
import moment from "moment";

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

  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [fileObject, setFileObject] = useState(null);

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
  };

  const handleRemove = () => {
    setProfileImage(null);
    setFileObject(null);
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

  const handleSave = async () => {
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
            {Object.entries(formData).map(([key, value]) => {
              if (key === "profileImage") return null;

              const fieldLabel = key.charAt(0).toUpperCase() + key.slice(1);

              return (
                <Col xs={24} sm={12} key={key} style={{ textAlign: "left" }}>
                  <h4 style={{ marginBottom: "5px" }}>{fieldLabel}</h4>
                  {isEditing ? (
                    key === "startDate" || key === "endDate" ? (
                      <DatePicker
                        value={value}
                        onChange={(date) =>
                          setFormData((prev) => ({ ...prev, [key]: date }))
                        }
                        style={{ width: "100%", maxWidth: "250px" }}
                      />
                    ) : key === "email" ? (
                      <Input
                        value={value}
                        disabled
                        style={{ width: "100%", maxWidth: "250px" }}
                      />
                    ) : (
                      <Input
                        value={value}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        placeholder={`Enter your ${key}`}
                        style={{ width: "100%", maxWidth: "250px" }}
                      />
                    )
                  ) : (
                    <p style={{ margin: "5px 0", maxWidth: "250px" }}>
                      {value?.format
                        ? value.format("YYYY-MM-DD")
                        : value || "Not specified"}
                    </p>
                  )}
                </Col>
              );
            })}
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
                style={{backgroundColor: "#006d75"}}
              >
                Save
              </Button>
            </>
          ) : (
            <Button type="primary" onClick={handleEdit} style={{backgroundColor: "#006d75"}} icon={<EditOutlined />}>
              Edit Profile
            </Button>
          )}
        </Col>
      </Row>
    </>
  );
};

export default UserProfile;