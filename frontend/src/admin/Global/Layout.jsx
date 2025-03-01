import React from "react";
import { Layout } from "antd";
import Sidebar from "./SideBar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

const { Content } = Layout;

const MainLayout = () => {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sidebar />
      <Layout>
        <Navbar />
        <Content style={{ margin: "24px", padding: "24px", background: "#fff" }}>
          <Outlet /> {/* This renders the admin page inside MainLayout */}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;

