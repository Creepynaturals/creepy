import { useParams } from "react-router-dom";
import { Card, Tag, Button, Row, Col, List } from "antd";
import { useNavigate } from "react-router-dom";
import {
  PlayCircleOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

const CourseDetails = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();

  // Dummy course data (replace with API response)
  const course = {
    id: courseId,
    title: "UI/UX Basic Fundamentals",
    instructor: "Prof. Devonne Wallbridge",
    category: "UI/UX",
    videoUrl:
      "https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-576p.mp4",
    description:
      "Learn web design in 1 hour with 25+ simple-to-use rules and guidelines...",
    duration: "1.5 total hours",
    lectures: 19,
    requirements: [
      "Basic knowledge of design principles",
      "No prior coding experience required",
      "A computer with internet access",
    ],
    courseContent: [
      { title: "Introduction to UI/UX", duration: "10 min" },
      { title: "Typography & Color Theory", duration: "15 min" },
      { title: "Wireframing Basics", duration: "20 min" },
      { title: "Prototyping in Figma", duration: "30 min" },
    ],
  };

  return (
    <div className="course-details-container">
      {/* Video on Left - Course Content on Right */}
      <Row gutter={[24, 24]}>
        {/* Left: Course Video */}
        <Col xs={24} md={16}>
          <Card className="video-card">
            <video
              width="100%"
              controls
              poster="https://cdn.plyr.io/static/demo/View_From_A_Blue_Moon_Trailer-HD.jpg"
            >
              <source src={course.videoUrl} type="video/mp4" />
            </video>
          </Card>
        </Col>

        {/* Right: Course Content */}
        <Col xs={24} md={8}>
          <Card title="Course Content" className="course-content-card">
            <List
              itemLayout="horizontal"
              dataSource={course.courseContent}
              renderItem={(item, index) => (
                <List.Item>
                  <List.Item.Meta
                    title={`${index + 1}. ${item.title}`}
                    description={`Duration: ${item.duration}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Course Details Below */}
      <Card className="course-info-card">
        <h2>{course.title}</h2>
        <p>
          <UserOutlined /> Instructor: {course.instructor}
        </p>
        <Tag color="red">{course.category}</Tag>

        {/* About the Course */}
        <h3>About this Course</h3>
        <p>{course.description}</p>

        {/* Course Stats */}
        <h3>By the Numbers</h3>
        <p>
          <ClockCircleOutlined /> Duration: {course.duration}
        </p>
        <p>
          <PlayCircleOutlined /> Lectures: {course.lectures}
        </p>

        {/* Course Requirements */}
        <h3>Requirements</h3>
        <ul>
          {course.requirements.map((req, index) => (
            <li key={index}>
              <CheckCircleOutlined style={{ color: "green" }} /> {req}
            </li>
          ))}
        </ul>

        {/* Back Button */}
        <Button type="default" onClick={() => navigate("/admin/course")}>
          Back
        </Button>
      </Card>
    </div>
  );
};

export default CourseDetails;
