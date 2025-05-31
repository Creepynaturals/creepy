import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Tag,
  Button,
  Row,
  Col,
  Collapse,
  Typography,
  Spin,
  Empty,
} from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useGetCourseByIdQuery } from "../../../../frontend/src/Slices/AdminApi"; // API Hook

const { Title, Text } = Typography;
const { Panel } = Collapse;

const CourseDetails = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { data, isLoading, isError } = useGetCourseByIdQuery(courseId);
  const course = data?.course;
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);

  if (isLoading) return <Spin size="large" />;
  if (isError || !course || course.lessons.length === 0)
    return <Empty description="Failed to load Course" />;

  const currentLesson = course.lessons[currentLessonIndex];

  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex((prevIndex) => prevIndex - 1);
    }
  };

  const togglePlayPause = () => {
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    if (currentLessonIndex < course.lessons.length - 1) {
      setCurrentLessonIndex((prevIndex) => prevIndex + 1);
    }
  };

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
      {/* Back Button */}
        <Button
          type="default"
          className="back-button"
          style={{ marginBottom: "20px" }}
          onClick={() => navigate("/admin/course")}
        >
          Back
        </Button>
      <Row gutter={[20, 20]} style={{ width: "100%" }}>
        <Col xs={24} md={16}>
          <Card
            className="video-card"
            style={{ display: "flex", justifyContent: "center" }}
          >
            {currentLesson.video_url ? (
              <>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    maxWidth: "900px",
                    aspectRatio: "16/9",
                    borderRadius: "8px",
                    overflow: "hidden",
                    background: "#000",
                  }}
                >
                  <video
                    ref={videoRef}
                    key={currentLessonIndex}
                    controls
                    controlsList="nodownload"
                    poster={course.course_image}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  >
                    <source
                      src={`https://${currentLesson.video_url?.replace(
                        /^https?:\/\//,
                        ""
                      )}`}
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                </div>

                {/* Video Controls */}
                <Row
                  justify="center"
                  gutter={[10, 10]}
                  style={{ marginTop: 15 }}
                >
                  <Col xs={8} sm={6} md={5}>
                    <Button
                      block
                      onClick={handlePrevious}
                      disabled={currentLessonIndex === 0}
                      icon={<StepBackwardOutlined />}
                    />
                  </Col>
                  <Col xs={8} sm={6} md={4}>
                    <Button
                      block
                      onClick={togglePlayPause}
                      icon={
                        isPlaying ? (
                          <PauseCircleOutlined />
                        ) : (
                          <PlayCircleOutlined />
                        )
                      }
                    />
                  </Col>
                  <Col xs={8} sm={6} md={5}>
                    <Button
                      block
                      onClick={handleNext}
                      disabled={
                        currentLessonIndex === course.lessons.length - 1
                      }
                      icon={<StepForwardOutlined />}
                    />
                  </Col>
                </Row>

                <div style={{ marginTop: 20 }}>
                  <h3>{currentLesson.title}</h3>
                  <p>
                    {currentLesson.description ||
                      "No description available for this course"}
                  </p>
                </div>
              </>
            ) : (
              <>
                <Empty description="No video Available" />
                <Row
                  justify="center"
                  gutter={[10, 10]}
                  style={{ marginTop: 15 }}
                >
                  <Col xs={8} sm={6} md={5}>
                    <Button
                      block
                      onClick={handlePrevious}
                      disabled={currentLessonIndex === 0}
                      icon={<StepBackwardOutlined />}
                    />
                  </Col>
                  <Col xs={8} sm={6} md={5}>
                    <Button
                      block
                      onClick={handleNext}
                      disabled={
                        currentLessonIndex === course.lessons.length - 1
                      }
                      icon={<StepForwardOutlined />}
                    />
                  </Col>
                </Row>

                <div style={{ marginTop: 20 }}>
                  <h3>{currentLesson.title}</h3>
                  <p>{currentLesson.description}</p>
                </div>
              </>
            )}
          </Card>
        </Col>

        {/* Lessons Section (Right Side) */}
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
                      controlsList="nodownload"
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
                        {lesson.attachments.map((attachment, idx) => (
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
      <Card
        className="course-info-card stylish-card"
        style={{ marginTop: "20px" }}
      >
        <Collapse className="custom-collapse">
          <Panel
            header={
              <div className="panel-header">
                <Title level={4} className="course-title">
                  {course.course_title}
                </Title>
                <Tag color="blue" className="category-tag">
                  {course?.category?.name}
                </Tag>
              </div>
            }
            key="1"
          >
            {/* About the Course */}
            <Title level={4} className="section-title">
              About this Course
            </Title>
            <Text className="course-description">
              {course.course_description}
            </Text>

            {/* Course Stats */}
            <Title level={4} className="section-title">
              Course Details
            </Title>
            {course.course_pdf && (
              <div style={{ marginTop: 20 }}>
                <a
                  href={course.course_pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#1890ff" }}
                >
                  Download Course PDF
                </a>
              </div>
            )}


            <p className="course-detail">
              <ClockCircleOutlined className="icon" /> Duration:{" "}
              {course.course_duration} mins
            </p>
            <p className="course-detail">
              <PlayCircleOutlined className="icon" /> Lessons:{" "}
              {course.lessons.length || 0}
            </p>
          </Panel>
        </Collapse>
      </Card>
    </div>
  );
};

export default CourseDetails;
