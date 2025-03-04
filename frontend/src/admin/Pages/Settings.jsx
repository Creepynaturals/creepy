import React, { useState } from "react";
import { Tabs, Input, Button, Upload, Row, Col, Card } from "antd";
import { UploadOutlined, EyeOutlined } from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { setCredentials } from "../../Slices/AdminSlice"; // Import your action

const { TabPane } = Tabs;

const ProfileSettings = () => {
  const dispatch = useDispatch();
  const { adminInfo } = useSelector((state) => state.adminAuth);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: adminInfo?.name,
    email: adminInfo?.email,
    website: adminInfo?.website,
    phone: adminInfo?.phone,
    // password: "",
    // confirmPassword: "",
  });

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original
    setFormData({
      fullName: adminInfo?.name,
      email: adminInfo?.email,
      website: adminInfo?.website,
      phone: adminInfo?.phone,
      //   password: "",
      //   confirmPassword: "",
    });
  };

  const handleSave = () => {
    // Dispatch the updated profile data
    dispatch(setCredentials(formData));
    setIsEditing(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <Card>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Basic Information" key="1">
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <h3>Profile Image (200 X 200)</h3>
              <Upload>
                <Button icon={<UploadOutlined />}>Choose file</Button>
              </Upload>
            </Col>

            <Col span={12}>
              <h4>Full Name *</h4>
              <Input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </Col>
            <Col span={12}>
              <h4>Website Name *</h4>
              <Input
                name="website"
                value={formData.website}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </Col>

            <Col span={12}>
              <h4>Email *</h4>
              <Input
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </Col>
            <Col span={12}>
              <h4>Phone *</h4>
              <Input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </Col>

            <Col span={12}>
              <h4>Password</h4>
              <Input.Password
                name="password"
                value={formData.password}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </Col>
            <Col span={12}>
              <h4>Confirm Password</h4>
              <Input.Password
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </Col>

            <Col span={24} style={{ textAlign: "right", marginTop: "10px" }}>
              {isEditing ? (
                <>
                  <Button
                    onClick={handleCancel}
                    style={{ marginRight: "10px" }}
                  >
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
        </TabPane>

        <TabPane tab="Extra Information" key="2">
          <p>Coming soon...</p>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default ProfileSettings;
