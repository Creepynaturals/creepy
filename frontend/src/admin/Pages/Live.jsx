import { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  message,
  Spin,
  Tabs,
} from "antd";
import {
  useUpdateLiveSessionMutation,
  useGetLiveVideoQuery,
} from "../../../../frontend/src/Slices/AdminApi";
import GallerySection from "../../../../frontend/src/admin/Components/GallerySection";
import AdminHeroSection from "../../../../frontend/src/admin/Components/AdminHeroSection";
import AboutContentEdit from "../../../../frontend/src/admin/Components/AboutContentEdit";
import ReviewSection from "../../../../frontend/src/admin/Components/ReviewSection";
import AlumniManagement from "../../../../frontend/src/admin/Components/AluminiManagement";
const { Title, Text } = Typography;

const Live = () => {
  const { data, isLoading: isFetching } = useGetLiveVideoQuery();
  const [updateLiveSession, { isLoading: isUpdating }] =
    useUpdateLiveSessionMutation();
  const [form] = Form.useForm();
  const [liveVideoUrl, setLiveVideoUrl] = useState("");
  const [activeTab, setActiveTab] = useState("1");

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
    if (url.includes("facebook.com")) {
      return url.replace(
        "www.facebook.com",
        "www.facebook.com/plugins/video.php?href="
      );
    }
    if (url.includes("instagram.com") || url.includes("meet.google.com")) {
      return "external";
    }
    if (url.match(/\.(mp4|webm|ogg)$/)) {
      return url;
    }

    return null;
  };

  const onFinish = async (values) => {
    try {
      const response = await updateLiveSession(values).unwrap();
      setLiveVideoUrl(values.live_video_url);
      message.success(response?.message || "Live session updated successfully");
      form.resetFields();
    } catch (error) {
      message.error(error?.data?.message || "Failed to update live session");
    }
  };

  const items = [
    {
      key: "1",
      label: "Live Video",
      children: (
        <div style={{ padding: "16px 0" }}>
          {isFetching ? (
            <Spin />
          ) : (
            liveVideoUrl && (
              <div style={{ marginBottom: 20 }}>
                <Text strong>Current Live Video URL:</Text>
                <Text type="secondary" style={{ display: "block" }}>
                  {liveVideoUrl}
                </Text>

                <div
                  style={{
                    marginTop: 20,
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16 / 9",
                    borderRadius: "8px",
                    overflow: "hidden",
                    background: "#000",
                  }}
                >
                  {getEmbedUrl(liveVideoUrl) ? (
                    getEmbedUrl(liveVideoUrl) === "external" ? (
                      <p>
                        <a
                          href={liveVideoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Click here to watch the live video
                        </a>
                      </p>
                    ) : liveVideoUrl.includes("youtube") ||
                      liveVideoUrl.includes("youtu.be") ? (
                      <iframe
                        src={getEmbedUrl(liveVideoUrl)}
                        title="Live Video"
                        frameBorder="0"
                        allowFullScreen
                        style={{ width: "100%", height: "100%" }}
                      ></iframe>
                    ) : (
                      <video
                        width="100%"
                        height="100%"
                        controls
                        style={{ borderRadius: "8px" }}
                      >
                        <source
                          src={getEmbedUrl(liveVideoUrl)}
                          type="video/mp4"
                        />
                        Your browser does not support the video tag.
                      </video>
                    )
                  ) : (
                    <Text type="danger">Invalid video URL</Text>
                  )}
                </div>
              </div>
            )
          )}

          <Form
            form={form}
            onFinish={onFinish}
            layout="vertical"
            style={{ marginTop: 20 }}
          >
            <Form.Item
              label="Live Video URL"
              name="live_video_url"
              rules={[
                { required: true, message: "Please enter the live video URL" },
              ]}
            >
              <Input placeholder="Enter live video URL" />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isUpdating}
              style={{ backgroundColor: "#006d75" }}
            >
              Update Live Video
            </Button>
          </Form>
        </div>
      ),
    },
    {
      key: "2",
      label: "Home",
      children: (
        <div style={{ padding: "16px 0" }}>
          <AdminHeroSection />
        </div>
      ),
    },
    {
      key: "3",
      label: "About",
      children: (
        <div style={{ padding: "16px 0" }}>
          <AboutContentEdit />
        </div>
      ),
    },
    {
      key: "4",
      label: "Gallery",
      children: (
        <div style={{ padding: "16px 0" }}>
          <GallerySection />
        </div>
      ),
    },
    {
      key: "5",
      label: "Review",
      children: (
        <div style={{ padding: "16px 0" }}>
          <ReviewSection />
        </div>
      ),
    },
    {
      key: "6",
      label: "Alumni",
      children: (
        <div style={{ padding: "16px 0" }}>
          <AlumniManagement />
        </div>
      ),
    },
  ];

  return (
    <>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={items}
          centered
          size="large"
          style={{
            marginBottom: 16,
          }}
          tabBarStyle={{
            marginBottom: 16,
            overflowX: "auto",
            scrollbarWidth: "none",
            WebkitOverflowScrolling: "touch",
          }}
          tabBarGutter={16}
          destroyInactiveTabPane={false}
        />
      </div>
    </>
  );
};

export default Live;
