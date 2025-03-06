// import { useState, useRef, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import {
//   Card,
//   Tag,
//   Button,
//   Row,
//   Col,
//   Collapse,
//   Typography,
//   Spin,
//   Rate,
//   Input,
//   Form,
//   message,
// } from "antd";
// import {
//   PlayCircleOutlined,
//   PauseCircleOutlined,
//   StepBackwardOutlined,
//   StepForwardOutlined,
//   ClockCircleOutlined,
// } from "@ant-design/icons";
// import {
//   useGetCourseByIdQuery,
//   usePostReviewMutation,
//   useGetReviewQuery,
// } from "../../Slices/UserApi";

// const { Title, Text } = Typography;
// const { Panel } = Collapse;

// const UserCourseDetails = () => {
//   const { id: courseId } = useParams();
//   const navigate = useNavigate();
//   const videoRef = useRef(null);

//   const { data, isLoading, isError } = useGetCourseByIdQuery(courseId);
//   const course = data?.course;
//   const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
//   const [rating, setRating] = useState(0);
//   const [review, setReview] = useState("");
//   const [postReview, { isLoading: isPosting }] = usePostReviewMutation();
//   const { data: userReview } = useGetReviewQuery(courseId);

//   useEffect(() => {
//     if (userReview?.review) {
//       setRating(userReview.review.rating);
//       setReview(userReview.review.review);
//     }
//   }, [userReview]);

//   if (isLoading) return <Spin size="large" />;
//   if (isError || !course || course.lessons.length === 0)
//     return <Text type="danger">Failed to load course details</Text>;

//   const currentLesson = course.lessons[currentLessonIndex];
//   const handlePrevious = () => {
//     if (currentLessonIndex > 0) {
//       setCurrentLessonIndex((prevIndex) => prevIndex - 1);
//     }
//   };

//   const handleNext = () => {
//     if (currentLessonIndex < course.lessons.length - 1) {
//       setCurrentLessonIndex((prevIndex) => prevIndex + 1);
//     }
//   };

//   const playSelectedLesson = (index) => {
//     setCurrentLessonIndex(index);
//     setTimeout(() => {
//       if (videoRef.current) {
//         videoRef.current.load();
//         videoRef.current.play();
//       }
//     }, 200);
//   };

//   const handleReviewSubmit = async () => {
//     try {
//       const reviewData = { rating, review }; // Wrap rating and review inside an object
//       await postReview({ reviewData, courseId }).unwrap(); // Match expected mutation structure
//       message.success("Review submitted successfully!");
//     } catch (error) {
//       message.error(error?.data?.message || "Failed to submit review");
//     }
//   };

//   return (
//     <div className="course-details-container" style={{ padding: "20px" }}>
//       <Row gutter={[24, 24]}>
//         <Col xs={24} md={16}>
//           <Card className="video-card">
//             {currentLesson.video_url ? (
//               <>
//                 <video
//                   ref={videoRef}
//                   key={currentLessonIndex}
//                   width="100%"
//                   height="350px"
//                   controls
//                   poster={course.course_image}
//                   style={{ objectFit: "cover" }}
//                 >
//                   <source
//                     src={`https://${currentLesson.video_url}`}
//                     type="video/mp4"
//                   />
//                   Your browser does not support the video tag.
//                 </video>

//                 <div
//                   style={{
//                     display: "flex",
//                     justifyContent: "center",
//                     gap: 10,
//                     marginTop: 10,
//                   }}
//                 >
//                   <Button
//                     onClick={handlePrevious}
//                     disabled={currentLessonIndex === 0}
//                     icon={<StepBackwardOutlined />}
//                   >
//                     Previous
//                   </Button>

//                   <Button
//                     onClick={() =>
//                       videoRef.current.paused
//                         ? videoRef.current.play()
//                         : videoRef.current.pause()
//                     }
//                     icon={
//                       videoRef.current?.paused ? (
//                         <PlayCircleOutlined />
//                       ) : (
//                         <PauseCircleOutlined />
//                       )
//                     }
//                   />

//                   <Button
//                     onClick={handleNext}
//                     disabled={currentLessonIndex === course.lessons.length - 1}
//                     icon={<StepForwardOutlined />}
//                   >
//                     Next
//                   </Button>
//                 </div>
//               </>
//             ) : (
//               <Text type="danger">No video available</Text>
//             )}
//           </Card>
//         </Col>

//         <Col xs={24} md={8}>
//           <Card title="Course Lessons" className="course-content-card">
//             <Collapse accordion>
//               {course.lessons.map((lesson, index) => (
//                 <Panel
//                   key={lesson.id || index}
//                   header={
//                     <div
//                       style={{
//                         display: "flex",
//                         alignItems: "center",
//                         cursor: "pointer",
//                       }}
//                       onClick={() => playSelectedLesson(index)}
//                     >
//                       <PlayCircleOutlined
//                         style={{
//                           marginRight: 8,
//                           color:
//                             currentLessonIndex === index ? "blue" : "black",
//                         }}
//                       />
//                       <span>{lesson.title || `Lesson ${index + 1}`}</span>
//                     </div>
//                   }
//                 >
//                   {lesson.video_url && (
//                     <video
//                       width="100%"
//                       height="200px"
//                       poster={course.course_image}
//                       controls
//                       style={{ objectFit: "cover" }}
//                     >
//                       <source
//                         src={`https://${lesson.video_url}`}
//                         type="video/mp4"
//                       />
//                       Your browser does not support the video tag.
//                     </video>
//                   )}
//                   <Text strong>Description:</Text>
//                   <p>{lesson.description || "No description available"}</p>
//                 </Panel>
//               ))}
//             </Collapse>
//           </Card>
//         </Col>
//       </Row>
//       <Card className="course-info-card" style={{ marginTop: "20px" }}>
//         <Title level={2}>{course.course_title}</Title>

//         <Tag color="blue">{course.category}</Tag>
//         <Title level={4}>About this Course</Title>
//         <Text>{course.course_description}</Text>
//         <Title level={4}>Course Details</Title>
//         <p>
//           <ClockCircleOutlined /> Duration: {course.course_duration} mins
//         </p>
//         <p>
//           <PlayCircleOutlined /> Lessons: {course.lessons.length || 0}
//         </p>

//         <Card title="Rate & Review this Course" style={{ marginTop: "20px" }}>
//           <Form layout="vertical" onFinish={handleReviewSubmit}>
//             <Form.Item label="Your Rating">
//               <Rate
//                 allowHalf
//                 value={rating}
//                 onChange={setRating}
//                 disabled={!!userReview?.review}
//               />
//             </Form.Item>
//             <Form.Item label="Your Review">
//               <Input.TextArea
//                 rows={4}
//                 value={review}
//                 onChange={(e) => setReview(e.target.value)}
//                 disabled={!!userReview?.review}
//               />
//             </Form.Item>
//             <Button
//               type="primary"
//               htmlType="submit"
//               loading={isPosting}
//               disabled={!!userReview?.review}
//             >
//               Submit Review
//             </Button>
//           </Form>
//         </Card>
//         <Button type="default" onClick={() => navigate("/course")}>
//           Back
//         </Button>
//       </Card>
//     </div>
//   );
// };

// export default UserCourseDetails;

import { useState, useRef, useEffect, useLayoutEffect } from "react";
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
  message,
} from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import {
  useGetAllUserCoursesQuery,
  useGetCourseByIdQuery,
  useMarkLessonAsCompletedMutation,
  useGetCourseStatusQuery,
} from "../../Slices/UserApi"; // Import mutation

const { Title, Text } = Typography;
const { Panel } = Collapse;

const UserCourseDetails = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const { data: userData } = useGetAllUserCoursesQuery();
  const user_id = userData?.purchases?.[0]?.user;

  console.log(user_id);

  const { data, isLoading, isError } = useGetCourseByIdQuery(courseId);
  const [markLessonCompleted] = useMarkLessonAsCompletedMutation();
  const course = data?.course;
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [completedLessons, setCompletedLessons] = useState({}); // Track completed lessons
  const [courseStatus, setCourseStatus] = useState("");
  const { data: status } = useGetCourseStatusQuery(courseId);
  console.log(status);
  const currentLesson = course.lessons[currentLessonIndex];


  useEffect(() => {
    if (status?.status) {
      setCourseStatus(status.status);
    }
  }, [status?.status]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    // Define the function inside the effect to ensure it has access to the current state
    const handleVideoEnded = async () => {
      console.log("Video ended event triggered");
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
    };
    
    video.addEventListener("ended", handleVideoEnded);
    
    return () => {
      video.removeEventListener("ended", handleVideoEnded);
    };
  }, [currentLessonIndex, currentLesson?._id, completedLessons, markLessonCompleted, courseId, user_id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    const handleTimeUpdate = () => {
      if (video.duration - video.currentTime < 0.5 && video.duration > 0) {
        console.log("Video almost ended, current time:", video.currentTime, "duration:", video.duration);
      }
    };
    
    video.addEventListener("timeupdate", handleTimeUpdate);
    
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [currentLessonIndex]);
  

  if (isLoading) return <Spin size="large" />;
  if (isError || !course || course.lessons.length === 0)
    return <Text type="danger">Failed to load course details</Text>;


  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex((prevIndex) => prevIndex - 1);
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

  const handleVideoEnd = async () => {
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
      message.error(
        error.data?.message || "Failed to mark lesson as completed!"
      );
    }
  };

  const handleVideoPlay = async () => {
    if (!completedLessons[currentLesson._id] && status !== "Completed") {
      try {
        const response = await markLessonCompleted({
          userId: user_id,
          courseId,
          lessonId: currentLesson._id,
          action: "start",
        }).unwrap();
  
        if (response.progress.status === "Ongoing") {
          setCourseStatus("Ongoing");
        }
      } catch (error) {
        message.error(error.data?.message || "Failed to update progress");
      }
    }
  };
  
  

  return (
    <div className="course-details-container" style={{ padding: "20px" }}>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={16}>
          <Card className="video-card">
            {currentLesson.video_url ? (
              <>
                <video
                  ref={videoRef}
                  key={currentLessonIndex}
                  width="100%"
                  height="350px"
                  controls
                  poster={course.course_image}
                  style={{ objectFit: "cover" }}
                  onPlay={handleVideoPlay}
                >
                  <source
                    src={`https://${currentLesson.video_url}`}
                    type="video/mp4"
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

        <Col xs={24} md={8}>
          <Card title="Course Lessons" className="course-content-card">
            <Collapse accordion>
              {course.lessons.map((lesson, index) => (
                <Panel
                  key={lesson.id || index}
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
                </Panel>
              ))}
            </Collapse>
          </Card>
        </Col>
      </Row>

      <Card className="course-info-card" style={{ marginTop: "20px" }}>
        <Title level={2}>{course.course_title}</Title>
        <Tag color="blue">{course.category}</Tag>
        <Title level={4}>About this Course</Title>
        <Text>{course.course_description}</Text>
        <Title level={4}>Course Details</Title>
        <p>
          <ClockCircleOutlined /> Duration: {course.course_duration} mins
        </p>
        <p>
          <PlayCircleOutlined /> Lessons: {course.lessons.length || 0}
        </p>
        <Button type="default" onClick={() => navigate("/course")}>
          Back
        </Button>
      </Card>
    </div>
  );
};

export default UserCourseDetails;
