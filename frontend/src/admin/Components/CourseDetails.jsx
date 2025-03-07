import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, Tag, Button, Row, Col, Collapse, Typography, Spin } from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useGetCourseByIdQuery } from "../../Slices/AdminApi"; // API Hook

const { Title, Text } = Typography;
const { Panel } = Collapse;

const CourseDetails = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null); // Video Ref

  // Fetch course details
  const { data, isLoading, isError } = useGetCourseByIdQuery(courseId);
  const course = data?.course;

  // State to track the selected video
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);

  if (isLoading) return <Spin size="large" />;
  if (isError || !course || course.lessons.length === 0)
    return <Text type="danger">Failed to load course details</Text>;

  const currentLesson = course.lessons[currentLessonIndex];

  // Handle Previous Lesson
  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex((prevIndex) => prevIndex - 1);
    }
  };

  // Handle Next Lesson
  const handleNext = () => {
    if (currentLessonIndex < course.lessons.length - 1) {
      setCurrentLessonIndex((prevIndex) => prevIndex + 1);
    }
  };

  // Play Selected Lesson
  const playSelectedLesson = (index) => {
    setCurrentLessonIndex(index);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current.play();
      }
    }, 200);
  };

  return (
    <div className="course-details-container" style={{ padding: "20px" }}>
      <Row gutter={[24, 24]}>
        {/* Left: Video Player */}
        <Col xs={24} md={16}>
          <Card className="video-card">
            {currentLesson.video_url ? (
              <>
                <video
                  ref={videoRef}
                  key={currentLessonIndex} // Ensure re-render
                  width="100%"
                  height="350px"
                  controls
                  poster={course.course_image}
                  style={{ objectFit: "cover" }}
                >
                  <source
                    src={`https://${currentLesson.video_url}`}
                    type="video/mp4"
                  />
                  Your browser does not support the video tag.
                </video>

                {/* Video Controls */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 10,
                    marginTop: 10,
                  }}
                >
                  <Button
                    onClick={handlePrevious}
                    disabled={currentLessonIndex === 0}
                    icon={<StepBackwardOutlined />}
                  >
                    Previous
                  </Button>

                  <Button
                    onClick={() =>
                      videoRef.current.paused
                        ? videoRef.current.play()
                        : videoRef.current.pause()
                    }
                    icon={
                      videoRef.current?.paused ? (
                        <PlayCircleOutlined />
                      ) : (
                        <PauseCircleOutlined />
                      )
                    }
                  />

                  <Button
                    onClick={handleNext}
                    disabled={currentLessonIndex === course.lessons.length - 1}
                    icon={<StepForwardOutlined />}
                  >
                    Next
                  </Button>
                </div>
              </>
            ) : (
              <Text type="danger">No video available</Text>
            )}
          </Card>
        </Col>

        {/* Right: Course Lessons (Sidebar) */}
        <Col xs={24} md={8}>
          <Card title="Course Lessons" className="course-content-card">
            <Collapse accordion>
              {course.lessons.map((lesson, index) => (
                <Panel
                  key={lesson._id || index}
                  header={
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        cursor: "pointer",
                      }}
                      onClick={() => playSelectedLesson(index)}
                    >
                      <PlayCircleOutlined
                        style={{
                          marginRight: 8,
                          color:
                            currentLessonIndex === index ? "blue" : "black",
                        }}
                      />
                      <span>{lesson.title || `Lesson ${index + 1}`}</span>
                    </div>
                  }
                >
                  {lesson.video_url && (
                    <video
                      width="100%"
                      height="200px"
                      poster={course.course_image}
                      controls
                      style={{ objectFit: "cover" }}
                    >
                      <source
                        src={`https://${lesson.video_url}`}
                        type="video/mp4"
                      />
                      Your browser does not support the video tag.
                    </video>
                  )}
                  <Text strong>Description:</Text>
                  <p>{lesson.description || "No description available"}</p>

                  {/* Render PDF Attachments */}
                  {lesson.attachments && lesson.attachments.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <Text strong>Attachments:</Text>
                      <ul>
                        {lesson.attachments.map((attachment) => (
                         
                            <a
                              href={attachment.pdf_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "#1890ff" }}
                            >
                              Download PDF
                            </a>
                          
                        ))}
                      </ul>
                    </div>
                  )}
                </Panel>
              ))}
            </Collapse>
          </Card>
        </Col>
      </Row>

      {/* Course Details Below */}
      <Card className="course-info-card" style={{ marginTop: "20px" }}>
        <Title level={2}>{course.course_title}</Title>

        <Tag color="blue">{course.category}</Tag>

        {/* About the Course */}
        <Title level={4}>About this Course</Title>
        <Text>{course.course_description}</Text>

        {/* Course Stats */}
        <Title level={4}>Course Details</Title>
        <p>
          <ClockCircleOutlined /> Duration: {course.course_duration} mins
        </p>
        <p>
          <PlayCircleOutlined /> Lessons: {course.lessons.length || 0}
        </p>

        {/* Back Button */}
        <Button type="default" onClick={() => navigate("/admin/course")}>
          Back
        </Button>
      </Card>
    </div>
  );
};

export default CourseDetails;
