import { Card, Typography, Rate } from "antd";

const { Text } = Typography;

const ReviewCard = ({ reviewData }) => {
  if (!reviewData) return null;

  const { user, rating, review } = reviewData;
  const userName = user?.username || "Anonymous";
  const userEmail = user?.email || "N/A";
  
  return (
    <Card
    className="card"
      style={{
        width: "100%",
        height: "250px", // Fixed height for all cards
        borderRadius: "10px",
        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
      }}
      bodyStyle={{
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <div>
        <Text strong style={{ fontSize: "1rem" }}>
          {userName}
        </Text>
        <br />
        <Text type="secondary" style={{ fontSize: "0.9rem" }}>
          {userEmail}
        </Text>
        <br />
        <br />
        <Rate disabled value={rating} style={{ marginTop: "8px" }} />
      </div>
      
      <div style={{ 
        marginTop: "10px", 
        color: "#555", 
        fontSize: "0.9rem", 
        overflow: "auto",
        flex: 1,
      }}>
        <p>{review}</p>
      </div>
    </Card>
  );
};

export default ReviewCard;