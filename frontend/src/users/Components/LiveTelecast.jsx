import { useEffect, useState } from "react";
import { Typography, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { useGetLiveVideoQuery } from "../../Slices/AdminApi";

const { Title, Text } = Typography;

const LiveTelecast = () => {
  const navigate = useNavigate();
  const { data, isLoading } = useGetLiveVideoQuery();
  const [liveVideoUrl, setLiveVideoUrl] = useState("");

  const userInfo = JSON.parse(localStorage.getItem("userInfo")); // Get user info

  useEffect(() => {
    if (data?.live_video_url) {
      setLiveVideoUrl(data.live_video_url);
    }
  }, [data]);

  const getEmbedUrl = (url) => {
    if (!url) return null;
    const youtubeMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );

    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    return null;
  };

  const handleVideoClick = () => {
    if (userInfo) {
      window.open(liveVideoUrl, "_blank"); // Open YouTube in a new tab
    } else {
      navigate("/login"); // Redirect to login page
    }
  };

  return (
    <section
      style={{ padding: "50px 5%", textAlign: "center", background: "#F9F8FF" }}
    >
      <Title level={2}>Live Telecast</Title>
      <Text>Stay tuned for real-time updates!</Text>

      {isLoading ? (
        <Spin style={{ marginTop: 20 }} />
      ) : liveVideoUrl ? (
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "900px",
            margin: "20px auto",
            aspectRatio: "16 / 9",
            borderRadius: "8px",
            overflow: "hidden",
            background: "#000",
            cursor: "pointer", // Make it look clickable
          }}
          onClick={handleVideoClick} // Handle click event
        >
          <iframe
            src={getEmbedUrl(liveVideoUrl)}
            title="Live Video"
            frameBorder="0"
            allowFullScreen
            style={{ width: "100%", height: "100%" }}
          ></iframe>
        </div>
      ) : (
        <Text type="danger">Invalid video URL</Text>
      )}
    </section>
  );
};

export default LiveTelecast;
