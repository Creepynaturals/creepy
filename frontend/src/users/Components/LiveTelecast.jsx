import { useEffect, useState } from "react";
import { Typography, Spin, Button, Card } from "antd";
import { useNavigate } from "react-router-dom";
import { useFetchLiveVideoMutation, useFetchYoutubeUrlMutation } from "../../Slices/UserApi";

const { Title, Text } = Typography;

const LiveTelecast = () => {
  const navigate = useNavigate();
  const [secureVideoUrl, setSecureVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [liveInfo, setLiveInfo] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetchLiveVideo, { isLoading }] = useFetchLiveVideoMutation();
  const [youtubeUrl] = useFetchYoutubeUrlMutation();

  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  useEffect(() => {
    if (userInfo) {
      getLiveSession();
    }
  }, []);

  const getLiveSession = async () => {
    try {
      setError("");
      const data = await fetchLiveVideo().unwrap();
      console.log("Response data:", data.thumbnail_url, 'url');

      setSecureVideoUrl(data.live_video_url);
      setThumbnailUrl(data.thumbnail_url);
      setLiveInfo(data.latestLive);
    } catch (error) {
      console.error("Error fetching live session:", error);
      setError("Failed to fetch video URL");
    }
  };



  const handleWatchVideo = async () => {
    console.log('video');
    
    if (secureVideoUrl) {
        try {
            const token = secureVideoUrl.split("/").pop();
            const response = await youtubeUrl(token);

            console.log("Fetched response:", response);

            if (response?.data.videoUrl) {
              const newTab = window.open();
              newTab.location.href = response.data.videoUrl;
            } else {
                console.error("No video URL found");
            }
        } catch (error) {
            console.log("Error fetching video:", error.message);
        }
    }
};

  return (
    <section style={{ padding: "50px 5%", textAlign: "center", background: "#F9F8FF" }}>
      <Title level={2}>Live Telecast</Title>
      <Text>Stay tuned for real-time updates!</Text>

      {isLoading ? (
        <Spin style={{ marginTop: 20 }} />
      ) : (
        <>
          {error && <div style={{ color: "red", margin: "10px 0" }}>{error}</div>}

          {thumbnailUrl && (
            <Card
              hoverable
              style={{
                width: '100%',
                maxWidth: 600,
                margin: '20px auto',
                overflow: 'hidden'
              }}
              cover={
                <div
                  style={{
                    position: 'relative',
                    cursor: 'pointer',
                    overflow: 'hidden'
                  }}
                  onClick={handleWatchVideo}
                >
                  <img
                    alt="Live Stream Thumbnail"
                    src={thumbnailUrl}
                    style={{
                      width: '100%',
                      transition: 'transform 0.3s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: 'rgba(0, 0, 0, 0.7)',
                      borderRadius: '50%',
                      width: '60px',
                      height: '60px',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}
                  >
                    <div
                      style={{
                        width: 0,
                        height: 0,
                        borderTop: '10px solid transparent',
                        borderBottom: '10px solid transparent',
                        borderLeft: '20px solid white',
                        marginLeft: '5px'
                      }}
                    />
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      backgroundColor: 'rgba(255, 0, 0, 0.8)',
                      color: 'white',
                      padding: '5px 10px',
                      borderRadius: '4px',
                      fontWeight: 'bold'
                    }}
                  >
                    LIVE
                  </div>
                </div>
              }
            >
              <Card.Meta
                title={liveInfo?.title || "Live Stream"}
                description={liveInfo?.description || "Click to watch our live stream"}
              />
              <Button
                type="primary"
                onClick={handleWatchVideo}
                style={{ marginTop: '15px' }}
                block
              >
                Watch Now
              </Button>
            </Card>
          )}

          {!thumbnailUrl && !secureVideoUrl && (
            <Button onClick={getLiveSession} type="primary" style={{ marginTop: "20px" }}>
              Fetch Live Video
            </Button>
          )}
        </>
      )}
    </section>
  );
};

export default LiveTelecast;