// In your MainLayoutUser component:

import React, { useState, useEffect } from "react"; 
import { Layout } from "antd"; 
import Sidebar from "../../../../frontend/src/users/Global/Sidebar"; 
import Navbar from "../../../../frontend/src/users/Global/Navbar"; 
import { Outlet } from "react-router-dom"; 
 
const { Content } = Layout; 
 
const MainLayoutUser = () => { 
  const [collapsed, setCollapsed] = useState(false); 
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return ( 
    <Layout style={{ minHeight: "100vh" }}> 
      <Sidebar 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
        drawerVisible={drawerVisible} 
        setDrawerVisible={setDrawerVisible} 
      /> 
      <Layout style={{ 
        marginLeft: isMobile ? 0 : (collapsed ? '80px' : '200px'), 
        transition: 'all 0.2s'
      }}>
        <Navbar 
          collapsed={collapsed} 
          setCollapsed={setCollapsed} 
          setDrawerVisible={setDrawerVisible} 
        /> 
        <Content 
          style={{ margin: "24px", padding: "24px", background: "#fff" }} 
        > 
          <Outlet />
        </Content> 
      </Layout> 
    </Layout> 
  ); 
}; 
 
export default MainLayoutUser;