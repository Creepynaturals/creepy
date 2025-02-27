import React from "react";
import Sidebar from "../Components/Sidebar";
import { Layout, Card, Avatar, Progress, List, Typography, Calendar } from "antd";
import { UserOutlined, BellOutlined } from "@ant-design/icons";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from "recharts";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const salesData = [
    { date: "01 Jun", online: 120, offline: 80 },
    { date: "02 Jun", online: 180, offline: 120 },
    { date: "03 Jun", online: 200, offline: 150 },
    { date: "04 Jun", online: 250, offline: 170 },
    { date: "05 Jun", online: 300, offline: 200 },
    { date: "06 Jun", online: 350, offline: 230 },
    { date: "07 Jun", online: 400, offline: 250 },
];

const revenueData = [
    { date: "Jan", revenue: 12000 },
    { date: "Feb", revenue: 15000 },
    { date: "Mar", revenue: 17000 },
    { date: "Apr", revenue: 14000 },
    { date: "May", revenue: 20000 },
    { date: "Jun", revenue: 25000 },
];

const AdminDashboard = () => {
    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sidebar />
            <Layout>
                <Header style={{ background: "#fff", padding: "0 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Title level={4} style={{ margin: 0 }}>Dashboard</Title>
                    <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                        <BellOutlined style={{ fontSize: "18px" }} />
                        <Avatar icon={<UserOutlined />} />
                    </div>
                </Header>

                <Content style={{ padding: "20px" }}>
                    {/* Overview Cards */}
                    <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
                        <Card style={{ minWidth: "300px" }}>
                            <Text>Total Profit</Text>
                            <Title level={3}>$82,373.21</Title>
                            <Text type="success">+3.4% from last month</Text>
                        </Card>
                        <Card style={{ minWidth: "300px" }}>
                            <Text>Total Orders</Text>
                            <Title level={3}>7,234</Title>
                            <Text type="danger">-2.8% from last month</Text>
                        </Card>
                        <Card style={{ minWidth: "300px" }}>
                            <Text>Impressions</Text>
                            <Title level={3}>3.1M</Title>
                            <Text type="success">+4.6% from last month</Text>
                        </Card>
                    </div>



                    {/* Graphs in One Row */}
                    <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
                        <Card title="Online vs Offline Users" style={{ minWidth: "630px" }}>
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={salesData}>
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="online" stroke="#8884d8" />
                                    <Line type="monotone" dataKey="offline" stroke="#82ca9d" />
                                </LineChart>
                            </ResponsiveContainer>
                        </Card>

                        <Card title="Revenue Overview" style={{ minWidth: "630px" }}>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={revenueData}>
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <Tooltip />
                                    <Bar dataKey="revenue" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>
                    </div>


                    {/* Two Tables in One Row */}
                    <div style={{ display: "flex", gap: "20px" }}>
                        <Card title="Best Rated Courses" style={{ flex: 1 }}>
                            <List dataSource={["React Basics", "Advanced JavaScript", "Node.js API Development"]}
                                renderItem={(item) => (<List.Item>{item}</List.Item>)}
                            />
                        </Card>
                        <Card title="Best Rated Categories" style={{ flex: 1 }}>
                            <List dataSource={["Web Development", "Data Science", "Cybersecurity"]}
                                renderItem={(item) => (<List.Item>{item}</List.Item>)}
                            />
                        </Card>
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default AdminDashboard;
