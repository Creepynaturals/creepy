import React from "react";
import { Layout, Menu, Avatar, Dropdown, Space, theme } from "antd";
import { UserOutlined, LogoutOutlined, SettingOutlined } from "@ant-design/icons";

const { Header } = Layout;

const Navbar = () => {
    const {
        token: { colorBgContainer },
    } = theme.useToken();

    // Dropdown Menu for Avatar
    const userMenu = (
        <Menu>
            <Menu.Item key="profile" icon={<UserOutlined />}>
                Profile
            </Menu.Item>
            <Menu.Item key="settings" icon={<SettingOutlined />}>
                Settings
            </Menu.Item>
            <Menu.Divider />
            <Menu.Item key="logout" icon={<LogoutOutlined />} danger>
                Logout
            </Menu.Item>
        </Menu>
    );

    return (
        <Header
            style={{
                padding: "0 20px",
                background: colorBgContainer,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
            }}
        >
            <div style={{ fontSize: "18px", fontWeight: "bold" }}></div>

            <Dropdown overlay={userMenu} trigger={["click"]}>
                <Space style={{ cursor: "pointer" }}>
                    <Avatar size="large" icon={<UserOutlined />} />
                </Space>
            </Dropdown>
        </Header>
    );
};

export default Navbar;
