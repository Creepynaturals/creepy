import { Typography } from "antd";

const { Title, Text } = Typography;

const LiveTelecast = () => {
  return (
    <section
      style={{
        padding: "50px 5%",
        textAlign: "center",
        background: "#F9F8FF",
      }}
    >
      <Title level={2}>Live Telecast</Title>
      <Text>Stay tuned for real-time updates!</Text>

      {/* Responsive Video Container */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "900px",
          margin: "20px auto",
          height: "auto",
          aspectRatio: "16 / 9", // Ensures proper scaling without extra space
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <iframe
          src="https://www.youtube.com/embed/vq_om_ZEj74?si=x2OXuKwW2PpKGTR9"
          title="Live Telecast"
          frameBorder="0"
          allowFullScreen
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "8px",
          }}
        ></iframe>
      </div>
    </section>
  );
};

export default LiveTelecast;
