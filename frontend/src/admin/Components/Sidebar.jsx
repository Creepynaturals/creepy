
import { Layout, Card, Avatar, Progress, List, Typography,Menu } from "antd";
import {
    UserOutlined,
    DashboardOutlined,
    ShoppingOutlined,
    SettingOutlined
} from "@ant-design/icons";
const { Sider } = Layout;


const Sidebar = () =>{
    return(
        <>
        <Sider theme="light" width={260} style={{ borderRight: "1px solid #f0f0f0" }}>
                <div style={{ padding: "16px", textAlign: "center", fontWeight: "bold", fontSize: "18px" }}>
                    Admin Panel
                </div>
                <Menu mode="vertical" defaultSelectedKeys={["1"]}>
                    <Menu.Item key="1" icon={<DashboardOutlined />}>Dashboard</Menu.Item>
                    <Menu.Item key="2" icon={<ShoppingOutlined />}>Orders</Menu.Item>
                    <Menu.Item key="3" icon={<UserOutlined />}>Customers</Menu.Item>
                    <Menu.Item key="4" icon={<SettingOutlined />}>Settings</Menu.Item>
                </Menu>
            </Sider>
        </>
    )
}

export default Sidebar