import { Layout, Typography } from 'antd';
import { DashboardOutlined, TeamOutlined, ReadOutlined, BookOutlined } from '@ant-design/icons';

const { Sider } = Layout;
const { Title } = Typography;

const Sidebar = () => {
    return (
        <Sider width={200} style={{ background: '#597ef7' }}>
            <div style={{ height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Title level={5} style={{ color: 'white', margin: 0 }}>Akademi</Title>
            </div>
            <div>
                <div style={{
                    padding: '16px',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'rgba(255,255,255,0.2)'
                }}>
                    <DashboardOutlined style={{ marginRight: '10px' }} />
                    Dashboard
                </div>
                <div style={{ padding: '16px', color: 'white', display: 'flex', alignItems: 'center' }}>
                    <TeamOutlined style={{ marginRight: '10px' }} />
                    Students
                </div>
                <div style={{ padding: '16px', color: 'white', display: 'flex', alignItems: 'center' }}>
                    <ReadOutlined style={{ marginRight: '10px' }} />
                    Teachers
                </div>
                <div style={{ padding: '16px', color: 'white', display: 'flex', alignItems: 'center' }}>
                    <BookOutlined style={{ marginRight: '10px' }} />
                    Courses
                </div>
            </div>
        </Sider>
    );
};
export default Sidebar