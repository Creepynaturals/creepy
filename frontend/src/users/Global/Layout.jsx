import React, { useState } from "react";
import { Layout } from "antd";
import Sidebar from "../../../../frontend/src/users/Global/Sidebar";
import Navbar from "../../../../frontend/src/users/Global/Navbar";
import { Outlet } from "react-router-dom";

const { Content } = Layout;

const MainLayoutUser = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        drawerVisible={drawerVisible}
        setDrawerVisible={setDrawerVisible}
      />
      <Layout>
        <Navbar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          setDrawerVisible={setDrawerVisible}
        />
        <Content
          style={{ margin: "24px", padding: "24px", background: "#fff" }}
        >
          <Outlet /> {/* This renders the admin page inside MainLayout */}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayoutUser;
