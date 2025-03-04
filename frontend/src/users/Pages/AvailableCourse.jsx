import React, { useState } from "react";
import { Card, Button, Row, Col, message } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";
import { useAddToCartMutation } from "../../Slices/UserApi";
import { useGetAllCoursesQuery } from "../../Slices/AdminApi";
import PaymentModal from "../Components/PaymentModal";

const AvailableCourses = () => {
  const { data, isLoading } = useGetAllCoursesQuery();
  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();
  const courses = data?.courses;
  const [loadingStates, setLoadingStates] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const handleAddToCart = async (courseId) => {
    setLoadingStates((prev) => ({ ...prev, [courseId]: true }));
    try {
      await addToCart({ courseId }).unwrap();
      message.success("Course added to cart successfully!");
    } catch (error) {
      message.error(error.data?.message || "Failed to add course to cart.");
    } finally {
      setLoadingStates((prev) => ({ ...prev, [courseId]: false }));
    }
  };

  const openPaymentModal = (course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  const closePaymentModal = () => {
    setIsModalOpen(false);
    setSelectedCourse(null);
  };

  if (isLoading) return <h2>Loading courses...</h2>;

  return (
    <div style={{ padding: "20px" }}>
      <h1>Available Courses</h1>
      <Row gutter={[24, 24]}>
        {courses?.map((course) => (
          <Col key={course._id} xs={24} sm={12} md={8} lg={6}>
            <Card
              title={course.course_title || "Unnamed Course"}
              cover={
                <img
                  alt={course.course_title}
                  src={course.course_image}
                  style={{
                    height: "180px",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
              }
              actions={[
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  loading={loadingStates[course._id] || false}
                  onClick={() => handleAddToCart(course._id)}
                >
                  Add to Cart
                </Button>,

                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  onClick={() => openPaymentModal(course)}
                >
                  Buy now
                </Button>,
              ]}
              style={{
                borderRadius: "10px",
                boxShadow: "0px 4px 8px rgba(0,0,0,0.1)",
              }}
            >
              <p>{course.description}</p>
              <p>
                <strong>Price:</strong> ₹{course.price}
              </p>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Payment Modal Component */}
      <PaymentModal
        isModalOpen={isModalOpen}
        closeModal={closePaymentModal}
        course={selectedCourse}
      />
    </div>
  );
};

export default AvailableCourses;
