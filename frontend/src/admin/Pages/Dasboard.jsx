import React from 'react';
import {
    Layout,
    Card,
    Typography,
    Avatar,
    List,
    Table,
    Row,
    Col
} from 'antd';
import {
    UserOutlined,
    BellOutlined,
    DashboardOutlined,
    TeamOutlined,
    ReadOutlined,
    BookOutlined, CalendarOutlined, CoffeeOutlined
} from '@ant-design/icons';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import CustomCalendar from '../Components/Calendar';
import Navbar from '../Components/Navbar';
import CourseTable from '../Components/Coursetable';
import CategoryTable from '../Components/Category';
import Sidebar from '../Components/Sidebar';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;


// Sample data for charts
const performanceData = [
    { date: 'Jan', students: 450, average: 75 },
    { date: 'Feb', students: 470, average: 76 },
    { date: 'Mar', students: 490, average: 77 },
    { date: 'Apr', students: 520, average: 78 },
    { date: 'May', students: 550, average: 79 },
    { date: 'Jun', students: 590, average: 80 }
];

const attendanceData = [
    { month: 'Jan', attendance: 95 },
    { month: 'Feb', attendance: 94 },
    { month: 'Mar', attendance: 90 },
    { month: 'Apr', attendance: 95 },
    { month: 'May', attendance: 93 },
    { month: 'Jun', attendance: 95 }
];

const reportData = [
    { title: "Revenue", value: 932, icon: <UserOutlined />, color: "#4527a0" },
    { title: "Students", value: 754, icon: <BookOutlined />, color: "#ff7043" },
];

// Calendar data with events
const currentDate = new Date();
const currentMonth = currentDate.getMonth();
const currentYear = currentDate.getFullYear();

// Generate calendar days for the current month
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

// Calendar events
const calendarEvents = [
    { day: 8, label: 'Staff Meeting', type: 'success' },
    { day: 15, label: 'Exam Period', type: 'error' },
    { day: 22, label: 'Workshop', type: 'warning' }
];

// Simple Calendar Component that matches the screenshot
const SimpleCalendar = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

    // Day names
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    // Previous month days for filling the calendar
    const prevMonthDays = [];
    for (let i = 0; i < firstDay; i++) {
        prevMonthDays.push('');
    }

    // Current month days
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i);
    }

    // Next month days for filling the calendar
    const nextMonthDays = [];
    const remainingCells = 42 - (prevMonthDays.length + days.length);
    for (let i = 1; i <= remainingCells; i++) {
        nextMonthDays.push('');
    }

    // All days to display
    const allDays = [...prevMonthDays, ...days, ...nextMonthDays];

    // Create weeks
    const weeks = [];
    for (let i = 0; i < allDays.length; i += 7) {
        weeks.push(allDays.slice(i, i + 7));
    }

    // Get event for a specific day
    const getEvent = (day) => {
        return calendarEvents.find(event => event.day === day);
    };

    return (
        <div>
            <div style={{ fontWeight: 'bold', marginBottom: '10px' }}>School Calendar</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                <thead>
                    <tr>
                        {dayNames.map((day, index) => (
                            <th key={index} style={{ padding: '8px' }}>{day}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {weeks.map((week, weekIndex) => (
                        <tr key={weekIndex}>
                            {week.map((day, dayIndex) => {
                                const event = getEvent(day);
                                const isCurrentDay = day === currentDate.getDate();
                                return (
                                    <td
                                        key={dayIndex}
                                        style={{
                                            padding: '6px',
                                            position: 'relative',
                                            backgroundColor: isCurrentDay ? '#5b37b7' : 'transparent',
                                            color: isCurrentDay ? 'white' : 'inherit',
                                            borderRadius: '4px'
                                        }}
                                    >
                                        <div>{day}</div>
                                        {event && (
                                            <div style={{
                                                fontSize: '8px',
                                                marginTop: '2px',
                                                color: event.type === 'success' ? 'green' :
                                                    event.type === 'error' ? 'red' : 'orange',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                <span style={{
                                                    height: '6px',
                                                    width: '6px',
                                                    borderRadius: '50%',
                                                    backgroundColor: event.type === 'success' ? 'green' :
                                                        event.type === 'error' ? 'red' : 'orange',
                                                    display: 'inline-block',
                                                    marginRight: '2px'
                                                }}></span>
                                                <span>{event.label}</span>
                                            </div>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};



const AkademiDashboard = () => {
    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sidebar />
            <Layout >
                <Navbar />
                <Content style={{ padding: "30px", background: '#f0f5ff' }}>
                    <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px", alignItems: "stretch" }}>

                        <div style={{
                            display: "grid",
                            gridTemplateRows: "auto auto",
                            gap: "10px",
                            width: "90vw",
                            maxWidth: "1300px",
                            margin: "0 auto"
                        }}>
                            <Row gutter={[16, 16]}>
                                {reportData.map((item, index) => (
                                    <Col xs={24} sm={12} md={12} key={index} style={{ display: "flex", flex: 1 }}>
                                        <Card
                                            style={{
                                                borderRadius: "10px",
                                                textAlign: "center",
                                                height: "160px",
                                                boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
                                                width: "100%", // Ensures it takes full width inside Col
                                            }}
                                        >
                                            <div style={{ fontSize: "30px", color: item.color }}>{item.icon}</div>
                                            <div style={{ fontSize: "22px", fontWeight: "bold", color: item.color }}>{item.value}</div>
                                            <div style={{ fontSize: "14px", marginTop: "5px", color: "#666" }}>{item.title}</div>
                                        </Card>
                                    </Col>
                                ))}
                            </Row>

                            {/* Row for Performance and Overview Cards */}
                            <Row gutter={[16, 16]} style={{ marginTop: "10px" }}>
                                <Col xs={24} md={12} style={{ display: "flex", flex: 1 }}>
                                    <Card title="School Performance" style={{ borderRadius: '4px', height: '350px', width: "100%" }}>
                                        <ResponsiveContainer width="100%" height={250}>
                                            <LineChart data={performanceData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
                                                <XAxis dataKey="date" axisLine={false} tickLine={false} />
                                                <YAxis axisLine={false} tickLine={false} />
                                                <Tooltip />
                                                <Line type="monotone" dataKey="students" stroke="#8884d8" name="Students" />
                                                <Line type="monotone" dataKey="average" stroke="#82ca9d" name="Average Score" />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </Card>
                                </Col>

                                <Col xs={24} md={12} style={{ display: "flex", flex: 1 }}>
                                    <Card title="School Overview" style={{ borderRadius: '4px', height: '350px', width: "100%" }}>
                                        <ResponsiveContainer width="100%" height={250}>
                                            <BarChart data={attendanceData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
                                                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                                                <YAxis axisLine={false} tickLine={false} />
                                                <Tooltip />
                                                <Bar dataKey="attendance" fill="#597ef7" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </Card>
                                </Col>
                            </Row>
                        </div>


                        <Card style={{ height: "530px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: '4px' }}>
                            <CustomCalendar />
                        </Card>

                    </div>

                    <div>
                        <Row gutter={[16, 16]} style={{ marginTop: "10px" }}>
                            <Col xs={24} sm={24} md={12} style={{ display: "flex", flex: 1, minWidth: "50%" }}>
                                <CategoryTable />
                            </Col>
                            <Col xs={24} sm={24} md={12} style={{ display: "flex", flex: 1, minWidth: "50%" }}>
                                <CourseTable />
                            </Col>
                        </Row>
                    </div>

                </Content>
            </Layout>
        </Layout>
    );
};

export default AkademiDashboard;