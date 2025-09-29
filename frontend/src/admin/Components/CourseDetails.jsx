import { useState, useRef, useEffect } from "react";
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
  Space,
  Select
} from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  ClockCircleOutlined,
  VideoCameraOutlined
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
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const currentlyPlayingVideoRef = useRef(null);

  useEffect(() => {
    setCurrentVideoIndex(0);
    setIsPlaying(false);
  }, [currentLessonIndex]);

  if (isLoading) return <Spin size="large" />;
  if (isError || !course || course.lessons.length === 0)
    return <Empty description="Failed to load Course" />;

  const currentLesson = course.lessons[currentLessonIndex];

  // Get current lesson's videos (handle both array and string formats)
  const getCurrentLessonVideos = () => {
    if (!currentLesson.video_url) return [];

    if (Array.isArray(currentLesson.video_url)) {
      return currentLesson.video_url.filter(url => url); // Filter out empty URLs
    } else {
      return [currentLesson.video_url]; // Convert single URL to array
    }
  };

  const currentVideos = getCurrentLessonVideos();
  const currentVideoUrl = currentVideos[currentVideoIndex];

  const formatVideoUrl = (urlData) => {
    console.log(urlData, 'data-url')
    if (!urlData) return '';

    if (typeof urlData === 'object' && urlData.url) {
      const url = urlData.url;
      if (typeof url === 'string' && !url.startsWith('http://') && !url.startsWith('https://')) {
        return `https://${url}`;
      }
      return url;
    }

    if (typeof urlData === 'string') {
      if (!urlData.startsWith('http://') && !urlData.startsWith('https://')) {
        return `https://${urlData}`;
      }
      return urlData;
    }

    return '';
  };





  const handlePrevious = () => {
    // Check if we're not at the first video of current lesson
    if (currentVideoIndex > 0) {
      // Move to previous video in current lesson
      setCurrentVideoIndex(prevIndex => prevIndex - 1);
      setIsPlaying(false);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
        }
      }, 100);
    } else if (currentLessonIndex > 0) {
      // Move to previous lesson (last video of that lesson)
      const prevLessonIndex = currentLessonIndex - 1;
      const prevLesson = course.lessons[prevLessonIndex];

      // Get videos of previous lesson
      const prevLessonVideos = Array.isArray(prevLesson.video_url)
        ? prevLesson.video_url.filter(url => url)
        : prevLesson.video_url
          ? [prevLesson.video_url]
          : [];

      setCurrentLessonIndex(prevLessonIndex);
      // Set to last video of previous lesson
      setCurrentVideoIndex(Math.max(0, prevLessonVideos.length - 1));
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
    const currentVideos = getCurrentLessonVideos();

    // Check if there are more videos in current lesson
    if (currentVideoIndex < currentVideos.length - 1) {
      // Move to next video in current lesson
      setCurrentVideoIndex(prevIndex => prevIndex + 1);
      setIsPlaying(false);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
        }
      }, 100);
    } else if (currentLessonIndex < course.lessons.length - 1) {
      // Move to next lesson (first video)
      setCurrentLessonIndex(prevIndex => prevIndex + 1);
      // currentVideoIndex will be reset to 0 by useEffect
    }
  };


  const isNextDisabled = () => {
    const currentVideos = getCurrentLessonVideos();
    return currentLessonIndex === course.lessons.length - 1 &&
      currentVideoIndex === currentVideos.length - 1;
  };

  const isPrevDisabled = () => {
    return currentLessonIndex === 0 && currentVideoIndex === 0;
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

  const handleVideoSelect = (videoIndex) => {
    setCurrentVideoIndex(videoIndex);
    setIsPlaying(false);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.load();
      }
    }, 100);
  };

  const handleVideoPlay = () => setIsPlaying(true);
  const handleVideoPause = () => setIsPlaying(false);

  console.log(course.course_title.length, 'course title length');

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
            {currentVideos.length > 0 ? (
              <>
                {/* Video Selection Dropdown (if multiple videos) */}
                {currentVideos.length > 1 && (
                  <div style={{ marginBottom: 16, width: '100%' }}>
                    <Space>
                      <VideoCameraOutlined />
                      <Text strong>Select Video:</Text>
                      <Select
                        value={currentVideoIndex}
                        onChange={handleVideoSelect}
                        style={{ minWidth: 200 }}
                      >
                        {currentVideos.map((video, index) => (
                          <Option key={index} value={index}>
                            Video {index + 1}
                          </Option>
                        ))}
                      </Select>
                    </Space>
                  </div>
                )}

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
                    key={`${currentLessonIndex}-${currentVideoIndex}`}
                    controls
                    controlsList="nodownload"
                    poster={course.course_image}
                    onPlay={handleVideoPlay}
                    onPause={handleVideoPause}
                    crossOrigin="anonymous"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  >
                    <source
                      src={formatVideoUrl(
                        typeof currentVideoUrl === 'object' ? currentVideoUrl.url : currentVideoUrl
                      )}
                      type="video/mp4"
                    />

                    {currentVideoUrl?.vtt && typeof currentVideoUrl === 'object' && (
                      <track
                        src={formatVideoUrl(currentVideoUrl.vtt)}
                        kind="captions"        
                        srcLang="en"
                        label="English"
                        default                
                      />
                    )}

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
                      disabled={isPrevDisabled()}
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
                      disabled={isNextDisabled()}
                      icon={<StepForwardOutlined />}
                    />
                  </Col>
                </Row>

                <div style={{ marginTop: 20 }}>
                  <h3>{currentLesson.title}</h3>
                  <p>
                    {currentLesson.description ||
                      "No description available for this lesson"}
                  </p>
                  {currentVideos.length > 1 && (
                    <Text type="secondary">
                      Playing video {currentVideoIndex + 1} of {currentVideos.length}
                    </Text>
                  )}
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

        <Col xs={24} md={8}>
          <Card title="Course Lessons" className="course-content-card">
            <Collapse accordion>
              {course.lessons.map((lesson, index) => {
                // When processing lessons
                const lessonVideos = Array.isArray(lesson.video_url)
                  ? lesson.video_url.filter(url => url).map(url => {
                    // Normalize to always return object format
                    if (typeof url === 'string') {
                      return { url: url, vtt: null, title: null };
                    }
                    return url;
                  })
                  : lesson.video_url
                    ? [typeof lesson.video_url === 'string' ? { url: lesson.video_url, vtt: null, title: null } : lesson.video_url]
                    : [];

                return (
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
                        {lessonVideos.length > 1 && (
                          <Text type="secondary" style={{ marginLeft: 8 }}>
                            ({lessonVideos.length} videos)
                          </Text>
                        )}
                      </div>
                    }
                  >
                    {lessonVideos.length > 0 ? (
                      <div style={{ marginBottom: 16 }}>
                        {lessonVideos.length === 1 ? (
                          <video
                            width="100%"
                            height="200px"
                            poster={course.course_image}
                            controls
                            controlsList="nodownload"
                            style={{ objectFit: "cover" }}
                          >
                            <source
                              src={formatVideoUrl(lessonVideos[0])}
                              type="video/mp4"
                            />
                            Your browser does not support the video tag.
                          </video>
                        ) : (
                          <div>
                            <Text strong>Videos ({lessonVideos.length}):</Text>
                            <div style={{ marginTop: 8 }}>
                              {lessonVideos.map((video, videoIndex) => (
                                <div key={videoIndex} style={{ marginBottom: 8 }}>
                                  <Button
                                    size="small"
                                    icon={<PlayCircleOutlined />}
                                    onClick={() => {

                                      playSelectedLesson(index);
                                      setCurrentVideoIndex(videoIndex);
                                    }}
                                  >
                                    Video {videoIndex + 1}
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Empty description="No videos available" size="small" />
                    )}

                    <Text strong>Description:</Text>
                    <p>{lesson.description || "No description available"}</p>

                    {/* Render PDF Attachments */}
                    {lesson.attachments && lesson.attachments.length > 0 && (
                      <div style={{ marginTop: 10 }}>
                        <Text strong>Attachments:</Text>
                        <ul>
                          {lesson.attachments.map((attachment, idx) => (
                            <li key={idx}>
                              <a
                                href={attachment.pdf_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "#1890ff" }}
                              >
                                Download PDF {idx + 1}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </Panel>
                );
              })}
            </Collapse>
          </Card>
        </Col>
      </Row>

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
            {course.course_pdf && Array.isArray(course.course_pdf) && course.course_pdf.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <h4>Course PDFs:</h4>
                <ul style={{ paddingLeft: '20px' }}>
                  {course.course_pdf.map((pdfUrl, index) => (
                    <li key={index} style={{ marginBottom: '8px' }}>
                      <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        style={{ color: '#1890ff', textDecoration: 'underline' }}
                      >
                        {pdfUrl.split('/').pop()}
                      </a>
                    </li>
                  ))}
                </ul>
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
