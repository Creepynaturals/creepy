import { useState } from "react";
import { Form, Input, Button, Rate, message, Card } from "antd";
import { useAddReviewByAdminMutation } from "../../../../frontend/src/Slices/AdminApi";
import axios from "axios";

const ReviewSection = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [addReview] = useAddReviewByAdminMutation();

    const onFinish = async (values) => {
        try {
            setLoading(true);
            const res = await addReview({
                userName: values.userName,
                rating: values.rating,
                review: values.review,
            }).unwrap();
            console.log(res, 'res')

            message.success(res.message || "Review added successfully");
            form.resetFields();
        } catch (error) {
            message.error(error?.data?.message || "Failed to add review");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card title="Add Admin Review" style={{ maxWidth: 500, margin: "0 auto" }}>
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
            >

                <Form.Item
                    name="userName"
                    label="User Name"
                    rules={[{ required: true, message: "Please enter the user's name" }]}
                >
                    <Input placeholder="Enter user name" />
                </Form.Item>

                <Form.Item
                    name="rating"
                    label="Rating"
                    rules={[{ required: true, message: "Please give a rating" }]}
                >
                    <Rate />
                </Form.Item>

                <Form.Item
                    name="review"
                    label="Review"
                    rules={[{ required: true, message: "Please enter a review" }]}
                >
                    <Input.TextArea rows={4} placeholder="Write your review here..." />
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} style={{ backgroundColor: "#006d75" }}>
                        Submit Review
                    </Button>
                </Form.Item>
            </Form>
        </Card>
    );
};

export default ReviewSection;
