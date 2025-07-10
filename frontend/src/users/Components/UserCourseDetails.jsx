import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Card,
  Tag,
  Button,
  Row,
  Col,
  Collapse,
  Typography,
  Spin,
  message,
  Result
} from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  ClockCircleOutlined,
  PaperClipOutlined,
  LockOutlined
} from "@ant-design/icons";
import {
  useGetAllUserCoursesQuery,
  useGetCourseByIdQuery,
  useMarkLessonAsCompletedMutation,
  useGetCourseStatusQuery,
  useGetReviewQuery,
  useGetLessonStatusesQuery
} from "../../../../frontend/src/Slices/UserApi"; // Import mutation
import { useSelector } from "react-redux";

const { Title, Text } = Typography;
const { Panel } = Collapse;

const UserCourseDetails = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const currentlyPlayingVideoRef = useRef(null);
  const location = useLocation();
  const showReview = location.state?.showReview || false;
  console.log(showReview, 'review')

  const { data: userData } = useGetAllUserCoursesQuery();
  const user_id = userData?.purchases?.length
    ? userData.purchases[0].user
    : null;
  const { userInfo } = useSelector((state) => state.userAuth);
  const user_type = userInfo?.user_type || "online";

  console.log(user_id);

  const { data, isLoading } = useGetCourseByIdQuery(courseId);
  const { data: reviewData } = useGetReviewQuery(courseId);
  const { data: lessonstatus, error, } = useGetLessonStatusesQuery({
    courseId,
  });

  console.log(data, "daaa");
  const [markLessonCompleted] = useMarkLessonAsCompletedMutation();
  const course = data?.course;

  console.log(course, "courses");

  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);

  const [currentVideoInLessonIndex, setCurrentVideoInLessonIndex] = useState(0);

  const [completedLessons, setCompletedLessons] = useState({});

  const [courseStatus, setCourseStatus] = useState("");

  const [lessonStatuses, setLessonStatuses] = useState({});

  const { data: status } = useGetCourseStatusQuery(courseId);

  const [isPlaying, setIsPlaying] = useState(false);

  const currentPlayingVideoRef = useRef(null);



  const lessons = course?.lessons || [];
  const currentLesson = lessons[currentLessonIndex];
  const currentVideoUrl = currentLesson?.video_url?.[currentVideoInLessonIndex];

  const [selectedPdf, setSelectedPdf] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openPdfInNewWindow = (pdfUrl) => {
    const newWindow = window.open("", "_blank", "width=800,height=600");
    if (newWindow) {
      newWindow.document.write(`
        <html>
          <head>
            <title>View PDF</title>
            <style>
              body {
                margin: 0;
                background: #f4f4f4;
                text-align: center;
              }
              iframe {
                width: 100vw;
                height: 100vh;
                border: none;
              }
            </style>
          </head>
          <body>
            <iframe 
              src="https://docs.google.com/gview?url=${pdfUrl}&embedded=true" 
              allow="fullscreen"
            ></iframe>
            <script>
              document.addEventListener('contextmenu', event => event.preventDefault());
              document.addEventListener('keydown', event => {
                if (event.ctrlKey && (event.key === 's' || event.key === 'p')) {
                  event.preventDefault();
                }
              });
            </script>
          </body>
        </html>
      `);
    }
  };

  useEffect(() => {
    if (lessonstatus) {
      setLessonStatuses(data.lessonStatuses || {});
      setCourseStatus(data.courseStatus || "Not Started");
    }
  }, [data]);

  useEffect(() => {
    if (status?.status) {
      setCourseStatus(status.status);
    }
  }, [status?.status]);
  console.log(courseStatus, 'status')
  console.log(reviewData, 'data-review')

  useEffect(() => {
    console.log('hey')
    if (course && courseStatus === 'Completed' && reviewData?.review === null) {
      console.log('hello')
      navigate(`/course/questionnaire/${course._id}`, {
        state: { courseName: course.course_title }
      });
    }
  }, [courseStatus, course, reviewData, navigate])

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVideoEnded = async () => {
      console.log("Video ended event triggered");
      setIsPlaying(false); // Update state when video ends

      // Check if there are more videos in the current lesson
      if (
        currentLesson &&
        currentVideoInLessonIndex < currentLesson.video_url.length - 1
      ) {
        setCurrentVideoInLessonIndex((prevIndex) => prevIndex + 1);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.load();
            videoRef.current.play();
            setIsPlaying(true);
          }
        }, 200);
      } else if (currentLesson && currentLessonIndex === 0) {
        if (completedLessons[currentLesson._id]) return;

        try {
          const response = await markLessonCompleted({
            userId: user_id,
            courseId,
            lessonId: currentLesson._id,
            action: "complete",
          }).unwrap();

          message.success("Lesson marked as completed!");
          setCompletedLessons((prev) => ({
            ...prev,
            [currentLesson._id]: true,
          }));

          setCourseStatus(response.progress.status);
        } catch (error) {
          console.error("Error marking lesson as completed:", error);
          message.error(
            error.data?.message || "Failed to mark lesson as completed!"
          );
        }
      }



      else {
        if (completedLessons[currentLesson._id]) return;

        try {
          const response = await markLessonCompleted({
            userId: user_id,
            courseId,
            lessonId: currentLesson._id,
            action: "complete",
          }).unwrap();

          message.success("Lesson marked as completed!");
          setCompletedLessons((prev) => ({
            ...prev,
            [currentLesson._id]: true,
          }));

          setCourseStatus(response.progress.status);
        } catch (error) {
          console.error("Error marking lesson as completed:", error);
          message.error(
            error.data?.message || "Failed to mark lesson as completed!"
          );
        }
      }
    };

    const handlePlay = () => {
      setIsPlaying(true);

      const currentLessonStatus = lessonStatuses[currentLesson._id] || "not_started";

      if (
        video.currentTime === 0 &&
        currentLesson &&
        currentLessonStatus === "not_started"
      ) {
        handleVideoPlay();
      }
    };

    const handlePause = () => setIsPlaying(false);

    video.addEventListener("ended", handleVideoEnded);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("ended", handleVideoEnded);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, [
    currentLessonIndex,
    currentLesson?._id,
    currentVideoInLessonIndex, // Add to dependency array
    completedLessons,
    markLessonCompleted,
    courseId,
    user_id,
    currentLesson?.video_url?.length, // Add to dependency array
  ]);


  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Reset isPlaying state and current video in lesson index when current lesson changes
    setIsPlaying(false); // Assume video is paused when a new lesson is loaded
    setCurrentVideoInLessonIndex(0); // Reset video index for new lesson

    const handleTimeUpdate = () => {
      if (video.duration - video.currentTime < 0.5 && video.duration > 0) {
        console.log(
          "Video almost ended, current time:",
          video.currentTime,
          "duration:",
          video.duration
        );
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [currentLessonIndex]);


  console.log(completedLessons, 'completed-lesson')


  console.log(course, "course");

  if (isLoading) return <Spin size="large" />;


  const handlePrevious = () => {
    // If there's a previous video in the current lesson, play that
    if (currentVideoInLessonIndex > 0) {
      setCurrentVideoInLessonIndex((prevIndex) => prevIndex - 1);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
          videoRef.current.play();
          setIsPlaying(true);
        }
      }, 200);
    } else if (currentLessonIndex > 0) {
      // If no previous video in current lesson, go to the last video of the previous lesson
      setCurrentLessonIndex((prevIndex) => {
        const newIndex = prevIndex - 1;
        const previousLesson = lessons[newIndex];
        if (previousLesson && previousLesson.video_url) {
          setCurrentVideoInLessonIndex(previousLesson.video_url.length - 1);
        } else {
          setCurrentVideoInLessonIndex(0); // Default to first video if no video_url
        }
        return newIndex;
      });
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
          videoRef.current.play();
          setIsPlaying(true);
        }
      }, 200);
    }
  };


  const handleNext = () => {
    if (
      currentLesson &&
      currentLesson.video_url &&
      currentVideoInLessonIndex < currentLesson.video_url.length - 1
    ) {
      setCurrentVideoInLessonIndex((prevIndex) => prevIndex + 1);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
          videoRef.current.play();
          setIsPlaying(true);
        }
      }, 200);
    } else if (currentLessonIndex < course.lessons.length - 1) {
      // If no more videos in current lesson, go to the next lesson
      setCurrentLessonIndex((prevIndex) => prevIndex + 1);
      setCurrentVideoInLessonIndex(0); // Reset video index for the new lesson
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.load();
          videoRef.current.play();
          setIsPlaying(true);
        }
      }, 200);
    }
  };

  const playSelectedLesson = (index) => {
    setCurrentLessonIndex(index);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current.play();
        setIsPlaying(true);
      }
    }, 200);
  };

  const handleVideoEnded = async () => {
    setIsPlaying(false);

    const currentLessonStatus = lessonStatuses[currentLesson._id] || "not_started";

    // Check if there are more videos in the current lesson
    if (
      currentLesson &&
      currentVideoInLessonIndex < currentLesson.video_url.length - 1
    ) {
      setCurrentVideoInLessonIndex((prevIndex) => prevIndex + 1);
      // Continue to next video...
    } else {
      // Mark lesson as completed only if not already completed
      if (currentLesson && currentLessonStatus !== "completed") {
        try {
          const response = await markLessonCompleted({
            userId: user_id,
            courseId,
            lessonId: currentLesson._id,
            action: "complete",
          }).unwrap();

          // Update local lesson status
          setLessonStatuses(prev => ({
            ...prev,
            [currentLesson._id]: "completed"
          }));

          setCourseStatus(response.progress.status);
          message.success("Lesson completed!");

        } catch (error) {
          console.error("Error marking lesson as completed:", error);
        }
      }
    }
  };

  const handleVideoPlay = async () => {
    setIsPlaying(true);

    if (!currentLesson || !currentLesson._id) return;

    const currentLessonStatus = lessonStatuses[currentLesson._id] || "not_started";

    if (currentLessonStatus === "not_started") {
      try {
        const response = await markLessonCompleted({
          userId: user_id,
          courseId,
          lessonId: currentLesson._id,
          action: "start",
        }).unwrap();

        setLessonStatuses(prev => ({
          ...prev,
          [currentLesson._id]: "ongoing"
        }));

        setCourseStatus(response.progress.status);

      } catch (error) {
        console.error("Error updating progress:", error);
      }
    }
  };


  const togglePlayPause = () => {
    const video = videoRef.current;
    if (video) {
      if (video.paused) {
        video.play();
        // setIsPlaying(true); // This will be handled by the 'play' event listener
      } else {
        video.pause();
        // setIsPlaying(false); // This will be handled by the 'pause' event listener
      }
    }
  };


  const hasAccessInfo = !!course?.access;
  console.log(hasAccessInfo, 'INFO')

  console.log(hasAccessInfo, "info");
  const accessInfo = course?.access;
  console.log(accessInfo, "access");

  const getLessonExpiryInfo = (lessonId) => {
    if (!hasAccessInfo) return null;

    const lessonAccess = accessInfo.grantedLessons.find(
      (item) => item.lessonId === lessonId
    );

    if (!lessonAccess) return null;

    const expiryDate = new Date(lessonAccess.accessExpiresAt);
    const now = new Date();
    const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));

    return {
      expiryDate,
      daysLeft,
      expired: now > expiryDate,
    };
  };

  console.log(currentLesson, 'lesson')


  return (
    <>
      {course && course.lessons && course.lessons.length > 0 ? (
        <div className="course-details-container" style={{ padding: "20px" }}>

          <Button
            type="default"
            className="back-button"
            style={{ marginBottom: "25px" }}
            onClick={() => navigate("/course")}
          >
            Back
          </Button>
          <Row gutter={[24, 24]}>
            <Col xs={24} md={16}>
              <Card className="video-card">
                {currentLesson.video_url && currentLesson.video_url.length > 0 ? (
                  <>
                    <video
                      ref={videoRef}
                      key={`${currentLessonIndex}-${currentVideoInLessonIndex}`}
                      width="100%"
                      height="350px"
                      controls
                      controlsList="nodownload"
                      poster={course.course_image}
                      style={{ objectFit: "cover" }}
                      crossOrigin="anonymous" // Required for subtitle tracks
                      onPlay={(e) => {
                        if (
                          currentPlayingVideoRef.current &&
                          currentPlayingVideoRef.current !== e.target
                        ) {
                          currentPlayingVideoRef.current.pause();
                        }
                        currentPlayingVideoRef.current = e.target;
                        handleVideoPlay();
                      }}
                    >
                      {/* Main video source */}
                      <source
                        src={`https://${currentVideoUrl}`}
                        type="video/mp4"
                      />

                      {/* Caption tracks - add multiple languages if needed */}
                      <track
                        kind="captions"
                        src={`https://${currentVideoUrl.replace('.mp4', '.vtt')}`} // Assuming VTT file has same name
                        srcLang="en"
                        label="English"
                        default
                      />

                      {/* Additional caption tracks for other languages */}
                      <track
                        kind="captions"
                        src={`https://${currentVideoUrl.replace('.mp4', '_es.vtt')}`}
                        srcLang="es"
                        label="Tamil"
                      />

                      {/* Subtitles (if different from captions) */}
                      <track
                        kind="subtitles"
                        src={`https://${currentVideoUrl.replace('.mp4', '_subtitles.vtt')}`}
                        srcLang="en"
                        label="English Subtitles"
                      />

                      Your browser does not support the video tag.
                    </video>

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
                        disabled={
                          currentLessonIndex === 0 &&
                          currentVideoInLessonIndex === 0
                        } // Disab
                        icon={<StepBackwardOutlined />}
                      ></Button>

                      <Button
                        onClick={togglePlayPause}
                        icon={
                          isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />
                        }
                      />

                      <Button
                        onClick={handleNext}
                        disabled={
                          currentLessonIndex === course.lessons.length - 1 &&
                          currentVideoInLessonIndex ===
                          (currentLesson?.video_url?.length || 1) - 1
                        }
                        icon={<StepForwardOutlined />}
                      ></Button>
                    </div>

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
                        disabled={
                          currentLessonIndex === 0 &&
                          currentVideoInLessonIndex === 0
                        }
                        icon={<StepBackwardOutlined />}
                      ></Button>

                      <Button
                        onClick={togglePlayPause}
                        icon={
                          isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />
                        }
                      />

                      <Button
                        onClick={handleNext}
                        disabled={
                          currentLessonIndex === course.lessons.length - 1 &&
                          currentVideoInLessonIndex ===
                          (currentLesson?.video_url?.length || 1) - 1
                        }
                        icon={<StepForwardOutlined />}
                      ></Button>
                    </div>

                    <div style={{ marginTop: 20 }}>
                      <h3>{currentLesson.title}</h3>
                      <p>
                        {currentLesson.description ||
                          "No description available for this course"}
                      </p>
                    </div>
                  </>
                )}
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card title="Course Lessons" className="course-content-card">
                {hasAccessInfo && (
                  <Text
                    type="warning"
                    style={{ marginBottom: "10px", display: "block" }}
                  >
                    Offline mode: Only showing granted lessons
                  </Text>
                )}
                <Collapse accordion>
                  {lessons.map((lesson, index) => {
                    const expiryInfo = getLessonExpiryInfo(lesson._id);

                    return (
                      <Panel
                        key={lesson._id || index}
                        header={
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              cursor: "pointer",
                              width: "100%",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                              }}
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent collapse from toggling
                                playSelectedLesson(index);
                              }}
                            >
                              <PlayCircleOutlined
                                style={{
                                  marginRight: 8,
                                  color:
                                    currentLessonIndex === index
                                      ? "blue"
                                      : "black",
                                }}
                              />
                              <span>
                                {lesson.title || `Lesson ${index + 1}`}
                              </span>
                            </div>
                            {expiryInfo && (
                              <Tag
                                color={
                                  expiryInfo.daysLeft < 3 ? "red" : "orange"
                                }
                              >
                                {expiryInfo.expired
                                  ? "Expired"
                                  : `${expiryInfo.daysLeft} days left`}
                              </Tag>
                            )}
                          </div>
                        }
                      >
                        {lesson.video_url &&
                          (Array.isArray(lesson.video_url) ? lesson.video_url : [lesson.video_url])
                            .flatMap((url) => (typeof url === "string" ? url.split(",") : []))
                            .filter(Boolean)
                            .map((url, idx) => (
                              <div
                                key={idx}
                                style={{ marginBottom: "10px", cursor: 'pointer' }}
                                onClick={() => playSelectedLesson(index, idx)} // Play specific video in lesson
                              >
                                <PlayCircleOutlined style={{ marginRight: 8, color: currentLessonIndex === index && currentVideoInLessonIndex === idx ? "blue" : "black" }} />
                                <Button
                                  size="small"
                                  icon={<PlayCircleOutlined />}
                                >
                                  Video {idx + 1}
                                </Button>
                              </div>

                            ))}

                        <Text strong>Description:</Text>
                        <p>
                          {lesson.description || "No description available"}
                        </p>
                        {lesson.attachments &&
                          lesson.attachments.length > 0 && (
                            <div style={{ marginTop: 10 }}>
                              <Text strong>Attachments:</Text>
                              <ul>
                                {lesson.attachments.map((attachment, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() =>
                                      openPdfInNewWindow(attachment.pdf_url)
                                    }
                                    style={{
                                      color: "#1890ff",
                                      background: "none",
                                      border: "none",
                                      cursor: "pointer",
                                    }}
                                  >
                                    View Lesson PDF
                                  </button>
                                ))}
                              </ul>
                            </div>
                          )}
                        {expiryInfo && (
                          <div style={{ marginTop: 10 }}>
                            <Text strong>Access expires:</Text>
                            <p>{expiryInfo.expiryDate.toLocaleString()}</p>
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
                <p className="course-detail">
                  <ClockCircleOutlined className="icon" /> Duration:{" "}
                  {course.course_duration} mins
                </p>
                <p className="course-detail">
                  <PlayCircleOutlined className="icon" /> Lessons:{" "}
                  {course.lessons.length || 0}
                </p>
                <p className="course-pdf">
                  <PaperClipOutlined className="icon" />   Attachments:{" "}

                  <button

                    onClick={() =>
                      openPdfInNewWindow(course.course_pdf)
                    }
                    style={{
                      color: "#1890ff",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    View Course PDF
                  </button>
                </p>


              </Panel>
            </Collapse>


          </Card>

          {/* <ReviewSection courseId={course._id} /> */}
        </div>
      ) : (
        <div
          className="error-container"
          style={{ padding: "50px", textAlign: "center" }}
        >
          <Result
            status="warning"
            title={
              !hasAccessInfo
                ? "Your granted lesson has expired"
                : "No Course Data Available"
            }
            subTitle={
              !hasAccessInfo
                ? "Please contact the administrator for further assistance."
                : "Sorry, we couldn't find the course you're looking for."
            }
            extra={
              <Button
                type="primary"
                style={{ backgroundColor: "#006d75", borderColor: "#003a8c" }}
                onClick={() => navigate("/course")}
              >
                Back to Courses
              </Button>
            }
          />
        </div>
      )}
    </>

  );
};

export default UserCourseDetails;
