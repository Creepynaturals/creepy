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
  console.log(courseId, 'courses-id');

  useEffect(() => {
    const courseQuestionnaire = getQuestionnaireForCourse(courseName);
    setQuestionnaire(courseQuestionnaire);

    const initialAnswers = {};
    courseQuestionnaire.questions.forEach((q) => {
      initialAnswers[q.id] = null;
    });
    setSelectedAnswers(initialAnswers);
  }, [courseName]);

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
    console.log(courseId, 'course-id');
    console.log(unanswered, 'un-answered');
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
        duration: 20,
      });
      setTimeout(() => {
        setShowReviewModal(true);
      }, 30000)
    } catch (err) {
      console.error("QA submit failed:", err);
      message.error(err?.data?.message || "Failed to submit QA");
    }
  };

  // useEffect(() => {
  //   if (reviewData) {
  //     navigate(`/course/${courseId}`);
  //   }
  // }, [reviewData])

  return (
    <div className="quiz-container">
      <Title level={2}>Complete the Questionnaire!</Title>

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
          onClose={() => setShowReviewModal(false)}
        />
      )}
    </div>
  );
};

export default Questionnare;