import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Rate,
  Button,
  message,
  Typography,
  Spin,
  Row,
  Col,
} from "antd";
import {
  usePostReviewMutation,
  useGetReviewQuery,
} from "../../../../frontend/src/Slices/UserApi"; // Adjust the import path

const { Title, Text } = Typography;

const ReviewSection = ({ courseId }) => {
  const [form] = Form.useForm();
  const { data, isLoading: isFetching, refetch } = useGetReviewQuery(courseId);
  const existingReview = data?.review;
  const [postReview, { isLoading: isPosting }] = usePostReviewMutation();
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (existingReview) {
      form.setFieldsValue({
        rating: existingReview.rating,
        review: existingReview.review,
      });
      setReviewSubmitted(true);
    }
  }, [existingReview, form]);

  const handleSubmit = async (values) => {
    try {
      await postReview({ reviewData: values, courseId }).unwrap();
      message.success("Review submitted successfully!");
      setReviewSubmitted(true);
      refetch();
    } catch (error) {
      message.error(error?.data?.message || "Failed to submit review!");
    }
  };

  return (
    <Card className="review-section-card" style={{ marginTop: "20px" }}>
      <Title level={3}>Leave a Review</Title>

      {isFetching ? (
        <Spin />
      ) : (
        <>
          {reviewSubmitted ? (
            <Card style={{ background: "#f5f5f5", padding: "10px" }}>
              <Text strong>Your Review:</Text>
              <Rate disabled value={existingReview?.rating} />
              <p>{existingReview?.review}</p>
              <Text type="secondary">You have already submitted a review.</Text>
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
                <Rate disabled={reviewSubmitted} />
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
                  disabled={reviewSubmitted}
                />
              </Form.Item>

              {/* Submit Button */}
              <Form.Item>
                <Row justify="center">
                  <Col xs={16} sm={12} md={8} lg={6}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isPosting}
                      style={{ backgroundColor: "#0c0847", width: "100%" }}
                      disabled={reviewSubmitted}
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
    </Card>
  );
};

export default ReviewSection;
