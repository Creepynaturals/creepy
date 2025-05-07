import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Rate,
  Button,
  message,
  Typography,
  Spin,
  Row,
  Col,
  Card
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  usePostReviewMutation,
  useGetReviewQuery,
} from "../../../../frontend/src/Slices/UserApi"; // Adjust the import path

const { Title, Text } = Typography;

const ReviewModal = ({ courseId, isVisible = false, onClose }) => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [isModalVisible, setIsModalVisible] = useState(isVisible);
  const { data, isLoading: isFetching, refetch } = useGetReviewQuery(courseId);
  const existingReview = data?.review;
  const [postReview, { isLoading: isPosting }] = usePostReviewMutation();
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    setIsModalVisible(isVisible);
    if (isVisible) {
      refetch();
    }
  }, [isVisible, refetch]);

  useEffect(() => {
    if (existingReview) {
      form.setFieldsValue({
        rating: existingReview.rating,
        review: existingReview.review,
      });
      setReviewSubmitted(true);
    }
  }, [existingReview, form]);

  const showModal = () => {
    setIsModalVisible(true);
    refetch(); 
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    if (onClose) onClose();
  };

  const handleSubmit = async (values) => {
    try {
      await postReview({ reviewData: values, courseId }).unwrap();
      message.success("Review submitted successfully!");
      setReviewSubmitted(true);
      setIsModalVisible(false);
      
      if (onClose) onClose();
      navigate(`/course/${courseId}`);
      
      refetch();
    } catch (error) {
      message.error(error?.data?.message || "Failed to submit review!");
    }
  };

  return (
    <>
      {!isVisible && (
        <Button 
          type="primary" 
          onClick={showModal}
          style={{ backgroundColor: "#006d75" }}
        >
          {reviewSubmitted ? "View Your Review" : "Write a Review"}
        </Button>
      )}

      <Modal
        title={<Title level={3}>Course Review</Title>}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
        maskClosable={false}
      >
        {isFetching ? (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <Spin size="large" />
          </div>
        ) : (
          <>
            {reviewSubmitted ? (
              <Card style={{ background: "#f5f5f5", padding: "10px" }}>
                <Text strong>Your Review:</Text>
                <Rate disabled value={existingReview?.rating} />
                <p>{existingReview?.review}</p>
                <Text type="secondary">You have already submitted a review.</Text>
                <div style={{ marginTop: "16px", textAlign: "right" }}>
                  <Button onClick={handleCancel}>Close</Button>
                </div>
              </Card>
            ) : (
              <Form form={form} layout="vertical" onFinish={handleSubmit}>
                {/* Rating Field */}
                <Form.Item
                  name="rating"
                  label="Rating"
                  rules={[
                    { required: true, message: "Please provide a rating!" },
                  ]}
                >
                  <Rate />
                </Form.Item>

                {/* Review Field */}
                <Form.Item
                  name="review"
                  label="Your Review"
                  rules={[{ required: true, message: "Please write a review!" }]}
                >
                  <Input.TextArea
                    rows={4}
                    placeholder="Share your thoughts..."
                  />
                </Form.Item>

                {/* Submit Button */}
                <Form.Item>
                  <Row justify="end" gutter={16}>
                    <Col>
                      <Button onClick={handleCancel}>Cancel</Button>
                    </Col>
                    <Col>
                      <Button
                        type="primary"
                        htmlType="submit"
                        loading={isPosting}
                        style={{ backgroundColor: "#006d75" }}
                      >
                        Submit Review
                      </Button>
                    </Col>
                  </Row>
                </Form.Item>
              </Form>
            )}
          </>
        )}
      </Modal>
    </>
  );
};

export default ReviewModal;