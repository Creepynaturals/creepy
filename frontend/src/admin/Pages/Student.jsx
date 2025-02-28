import React, { useState } from "react";
import { Layout, Table, Input, Card, Space, Avatar, Typography, Divider } from "antd";
import { SearchOutlined, UserOutlined, MenuUnfoldOutlined, MenuFoldOutlined, TeamOutlined } from "@ant-design/icons";
import Sidebar from "../Components/Sidebar";
import SplineAreaChart from "../Components/Userchart";

const { Header, Content } = Layout;
const { Title } = Typography;

const Students = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [searchText, setSearchText] = useState("");

    // Dummy student data
    const studentData = [
        { key: "1", name: "John Doe", age: 20, course: "Computer Science", status: "online" },
        { key: "2", name: "Jane Smith", age: 22, course: "Mechanical Engineering", status: "offline" },
        { key: "3", name: "Mike Johnson", age: 21, course: "Business Administration", status: "online" },
        { key: "4", name: "Emily Brown", age: 23, course: "Data Science", status: "offline" },
    ];

    // Count online and offline students
    const onlineStudents = studentData.filter((student) => student.status === "online").length;
    const offlineStudents = studentData.filter((student) => student.status === "offline").length;

    // Filter students based on search
    const filteredStudents = studentData.filter((student) =>
        student.name.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: "Name", dataIndex: "name", key: "name", sorter: (a, b) => a.name.localeCompare(b.name) },
        { title: "Age", dataIndex: "age", key: "age", sorter: (a, b) => a.age - b.age },
        { title: "Course", dataIndex: "course", key: "course" },
        { title: "Status", dataIndex: "status", key: "status", render: (status) => (status === "online" ? "🟢 Online" : "🔴 Offline") },
    ];

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sidebar />

            <Layout>
                <Content style={{ padding: "30px", background: '#f0f5ff' }}>
                    <Card style={{ marginBottom: 50, padding: 20 }}>
                        <Title level={4} style={{ marginBottom: "20px" }}>Student Overview</Title>

                        <div style={{ display: "flex", gap: "20px", width: "100%" }}>
                            <Card title="Offline Users" variant="borderless" style={{ flex: 1,backgroundColor:"#d9f7be"}}>
                                <div style={{ display: "flex", alignItems: "center" }}>
                                    <UserOutlined style={{ fontSize: 30, color: "#597ef7", marginRight: 5 }} />
                                    <p style={{ fontSize: 28, fontWeight: "bold", color: "#597ef7", margin: 0 }}>
                                        {offlineStudents}
                                    </p>
                                </div>
                            </Card>

                            <Card title="Online Users" variant="borderless" style={{ flex: 1,backgroundColor:"#feffe6" }}>
                                <div style={{ display: "flex", alignItems: "center" }}>
                                    <UserOutlined style={{ fontSize: 30, color: "#597ef7", marginRight: 5 }} />
                                    <p style={{ fontSize: 28, fontWeight: "bold", color: "#597ef7", margin: 0 }}>
                                        {onlineStudents}
                                    </p>
                                </div>
                            </Card>

                            <Card title="Total Users" variant="borderless" style={{ flex: 1,backgroundColor:"#fff2e8" }}>
                                <div style={{ display: "flex", alignItems: "center" }}>
                                    <UserOutlined style={{ fontSize: 30, color: "#597ef7", marginRight: 5 }} />
                                    <p style={{ fontSize: 28, fontWeight: "bold", color: "#597ef7", margin: 0 }}>
                                        1
                                    </p>
                                </div>
                            </Card>
                        </div>
                    </Card>

                    <SplineAreaChart/>
                    <Table columns={columns} dataSource={filteredStudents} pagination={{ pageSize: 5 }} />
                </Content>

            </Layout>
        </Layout>
    );
};

export default Students;