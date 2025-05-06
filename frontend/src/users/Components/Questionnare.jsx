import { useState, useEffect } from "react";
import { Typography, Button } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import "../../../../frontend/src/assets/scss/questionnare.scss";
import { getQuestionnaireForCourse } from "../../../../frontend/src/data/QaData";

const { Title } = Typography;

const Questionnare = () => {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [questionnaire, setQuestionnaire] = useState({ title: "", questions: [] });
  const { courseId } = useParams();
  const location = useLocation();
  const courseName = location.state?.courseName || "Unknown Course";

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

  const handleSubmit = () => {
    setSubmitted(true);
  };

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
    </div>
  );
};

export default Questionnare;
