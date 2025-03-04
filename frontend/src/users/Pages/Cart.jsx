import React, { useState } from "react";
import {
  Card,
  Button,
  List,
  Row,
  Col,
  Divider,
  Typography,
  Spin,
  Image,
  message,
} from "antd";
import {
  useGetCartQuery,
  useAddToCartMutation,
  useRemoveFromCartMutation,
} from "../../Slices/UserApi";
import { DeleteOutlined } from "@ant-design/icons";
import { useGetAllCoursesQuery } from "../../Slices/AdminApi";
import PaymentModal from "../Components/PaymentModal";

const { Title, Text } = Typography;

const Cart = () => {
  const {
    data: cartData,

    refetch,
  } = useGetCartQuery();
  const { data: coursesData, isLoading: coursesLoading } =
    useGetAllCoursesQuery();
  const [updateCart] = useAddToCartMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const cartItems =
    cartData?.cart?.courses?.filter((item) => item.course !== null) || [];
  const totalPrice = cartItems.reduce(
    (total, item) => total + parseFloat(item.price),
    0
  );

  const grandTotal = totalPrice;

  const cartCourseIds = new Set(cartItems.map((item) => item.course._id));
  const suggestedCourses =
    coursesData?.courses?.filter((course) => !cartCourseIds.has(course._id)) ||
    [];

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setIsModalOpen(true);
  };

  const handleAddToCart = async (course) => {
    try {
      await updateCart({ courseId: course._id }).unwrap();
      message.success(`${course.course_title} added to cart!`);
      refetch();
    } catch (error) {
      message.error("Failed to add course to cart.");
    }
  };

  const handleRemoveFromCart = async (courseId) => {
    try {
      await removeFromCart({ courseId }).unwrap();
      message.success("Course removed from cart!");
      refetch();
    } catch (error) {
      message.error("Failed to remove course from cart.");
    }
  };

  return (
    <Row gutter={[16, 16]} style={{ padding: "20px" }}>
      {/* Cart Section */}
      <Col xs={24} md={16}>
        <Card title="Your Cart" bordered>
          {cartItems.length > 0 ? (
            <List
              itemLayout="vertical"
              dataSource={cartItems}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button
                      icon={<DeleteOutlined />}
                      type="link"
                      danger
                      onClick={() => handleRemoveFromCart(item.course._id)}
                    >
                      Remove
                    </Button>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={<Image width={80} src={item.course.course_image} />}
                    title={item.course.course_title}
                    description={
                      <>
                        <Text>{item.course.course_description}</Text>
                        <br />
                        <Text type="secondary">
                          Lessons: {item.course.lessons.length} | Duration:{" "}
                          {item.course.course_duration} min
                        </Text>
                      </>
                    }
                  />
                  <Text strong>₹{item.price}</Text>
                </List.Item>
              )}
            />
          ) : (
            <Text>Your cart is empty</Text>
          )}
        </Card>

        {/* Suggested Courses Section */}
        <Card
          title="You Might Also Like"
          bordered
          style={{ marginTop: "20px" }}
        >
          {coursesLoading ? (
            <Spin />
          ) : suggestedCourses.length > 0 ? (
            <List
              itemLayout="vertical"
              dataSource={suggestedCourses}
              renderItem={(course) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Image width={80} src={course.course_image} />}
                    title={course.course_title}
                    description={
                      <>
                        <Text>{course.course_description}</Text>
                        <br />
                        <Text type="secondary">
                          Lessons: {course.lessons.length} | Duration:{" "}
                          {course.course_duration} min
                        </Text>
                      </>
                    }
                  />
                  <Button
                    type="primary"
                    onClick={() => handleAddToCart(course)}
                  >
                    Add to Cart
                  </Button>
                </List.Item>
              )}
            />
          ) : (
            <Text>No suggestions available</Text>
          )}
        </Card>
      </Col>

      {/* Cart Summary Section */}
      <Col xs={24} md={8}>
        <Card title="Cart Summary" bordered>
          <Row justify="space-between">
            <Text>Subtotal:</Text>
            <Text strong>₹{totalPrice.toFixed(2)}</Text>
          </Row>
          <Divider />
          <Row justify="space-between">
            <Title level={4}>Total:</Title>
            <Title level={4}>₹{grandTotal.toFixed(2)}</Title>
          </Row>
          <Button
            type="primary"
            block
            style={{ marginTop: "10px" }}
            onClick={handleCheckout}
            disabled={cartItems.length === 0}
          >
            Checkout
          </Button>
        </Card>
      </Col>

      {/* Payment Modal */}
      <PaymentModal
        isModalOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
        cart={{ courses: cartItems }}
      />
    </Row>
  );
};

export default Cart;
