import { useState, useEffect } from "react";
import { Typography, Button, message, notification } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "../../../../frontend/src/assets/scss/questionnare.scss";
import { getQuestionnaireForCourse } from "../../../../frontend/src/data/QaData";
import { useUpdateQaMutation, useGetReviewQuery } from '../../../../frontend/src/Slices/UserApi';
import ReviewModal from "../../../../frontend/src/users/Components/ReviewModal";

const { Title } = Typography;

const Questionnare = () => {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [questionnaire, setQuestionnaire] = useState({ title: "", questions: [] });
  const { courseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const courseName = location.state?.courseName || "Unknown Course";
  const [updateQA] = useUpdateQaMutation();
  const { data: reviewData } = useGetReviewQuery();
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  // Fetch course data including Q&A
  const { data: courseData, isLoading, error } = useGetCourseByIdQuery(courseId);

  useEffect(() => {
    if (courseData) {
      // Check if course has Q&A data
      if (courseData.qanda && courseData.qanda.length > 0) {
        // Filter only active Q&A items and sort by order
        const activeQuestions = courseData.qanda
          .filter(qa => qa.isActive)
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        if (activeQuestions.length > 0) {
          const formattedQuestionnaire = {
            title: `${courseData.title} - Questionnaire`,
            questions: activeQuestions.map(qa => ({
              id: qa._id,
              question: qa.question,
              options: qa.options,
              correctAnswer: qa.correctAnswer
            }))
          };

          setQuestionnaire(formattedQuestionnaire);

          // Initialize answers
          const initialAnswers = {};
          activeQuestions.forEach((q) => {
            initialAnswers[q._id] = null;
          });
          setSelectedAnswers(initialAnswers);
        } else {
          // No active questions, show review modal directly
          setShowReviewModal(true);
        }
      } else {
        // No Q&A data for this course, show review modal directly
        setShowReviewModal(true);
      }
    }
  }, [courseData]);

  useEffect(() => {
    if (error) {
      message.error("Failed to load course data");
      navigate(`/course/${courseId}`);
    }
  }, [error, navigate, courseId]);

  const handleSelect = (questionId, option) => {
    if (!submitted) {
      setSelectedAnswers((prev) => ({
        ...prev,
        [questionId]: option,
      }));
    }
  };

  const handleSubmit = async () => {
    const unanswered = Object.values(selectedAnswers).some((val) => val === null);
    
    if (unanswered) {
      message.warning("Please answer all the questions before submitting.");
      return;
    }
    
    setSubmitted(true);

    try {
      const res = await updateQA({ courseId }).unwrap();
      message.success(res.message || "QA submitted!");
      notification.info({
        message: "What's next?",
        description: "The review popup will appear in 30 seconds. Please stay on this page to verify your answers!",
        placement: "topRight",
        duration: 30,
      });
      setTimeout(() => {
        setShowReviewModal(true);
      }, 30000);
    } catch (err) {
      console.error("QA submit failed:", err);
      message.error(err?.data?.message || "Failed to submit QA");
    }
  };

  // Show loading spinner
  if (isLoading) {
    return (
      <div className="quiz-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
        <span style={{ marginLeft: '16px' }}>Loading questionnaire...</span>
      </div>
    );
  }

  // If no questions available, only show the review modal
  if (!questionnaire.questions || questionnaire.questions.length === 0) {
    return (
      <div className="quiz-container">
        {showReviewModal && courseId && (
          <ReviewModal
            courseId={courseId}
            isVisible={showReviewModal}
            onClose={() => {
              setShowReviewModal(false);
              navigate(`/course/${courseId}`);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <Title level={2}>Complete the Questionnaire!</Title>
      <div style={{ marginBottom: '20px', color: '#666' }}>
        Course: {courseName}
      </div>

      {questionnaire.questions.map((q, qIndex) => (
        <div key={q.id} style={{ marginBottom: "30px" }}>
          <Title level={4}>
            {qIndex + 1}. {q.question}
          </Title>

          <div className="options-container">
            {q.options.map((option, idx) => {
              const isSelected = selectedAnswers[q.id] === option;
              const isCorrect = submitted && option === q.correctAnswer;
              const isWrong =
                submitted && isSelected && option !== q.correctAnswer;

              return (
                <div
                  key={idx}
                  className={`option-box 
                    ${isSelected ? "selected" : ""}
                    ${isCorrect ? "correct" : ""}
                    ${isWrong ? "wrong" : ""}
                  `}
                  onClick={() => handleSelect(q.id, option)}
                >
                  <span className="option-text">"{option}"</span>
                  <span className="radio-circle">
                    {isCorrect && <CheckCircleOutlined style={{ color: "#52c41a" }} />}
                    {isWrong && <CloseCircleOutlined style={{ color: "red" }} />}
                    {!submitted && isSelected && <CheckCircleOutlined />}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <Button
        type="primary"
        style={{ marginTop: "20px" }}
        onClick={handleSubmit}
        disabled={submitted}
      >
        Submit
      </Button>

      {showReviewModal && courseId && (
        <ReviewModal
          courseId={courseId}
          isVisible={showReviewModal}
          onClose={() => {
            setShowReviewModal(false);
            navigate(`/course/${courseId}`);
          }}
        />
      )}
    </div>
  );
};

export default Questionnare;
