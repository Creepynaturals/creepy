import { Card, Typography, Rate } from "antd";

const { Text } = Typography;

const ReviewCard = ({ reviewData }) => {
  if (!reviewData) return null;
  
  const { user, rating, review } = reviewData;
  const userName = user?.username || "Anonymous";
  const userEmail = user?.email || "N/A";

  return (
    <Card
      style={{
        width: "100%",
        maxWidth: "350px",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
        margin: "auto",
        textAlign: "center",
        marginBottom: "20px", // Added space between cards
      }}
    >
      <Text strong style={{ fontSize: "1rem" }}>{userName}</Text>
      <br />
      <Text type="secondary" style={{ fontSize: "0.9rem" }}>{userEmail}</Text>
      <br />
      <Rate disabled value={rating} style={{ marginTop: "8px" }} />
      <p style={{ marginTop: "10px", color: "#555", fontSize: "0.9rem" }}>{review}</p>
    </Card>
  );
};

export default ReviewCard;