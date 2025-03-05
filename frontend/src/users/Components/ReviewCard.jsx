import { Card, Typography, Rate } from "antd";

const { Text } = Typography;

const ReviewCard = ({ reviewData }) => {
  if (!reviewData) return null;
  console.log(reviewData);
  const { user, rating, review, courseId } = reviewData;
  const userName = user?.username || "Anonymous";
  const userEmail = user?.email || "N/A";

  return (
    <Card
      style={{
        width: 300,
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
      }}
    >
      <Text strong>{userName}</Text>
      <br />
      <Text type="secondary">{userEmail}</Text>
      <br />
      <Rate disabled value={rating} style={{ marginTop: "8px" }} />{" "}
      {/* Star Rating */}
      <p style={{ marginTop: "10px", color: "#555" }}>{review}</p>
    </Card>
  );
};

export default ReviewCard;
