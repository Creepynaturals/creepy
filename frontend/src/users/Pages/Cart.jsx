import React, { useState, useMemo, useEffect } from "react";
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
  Select,
} from "antd";
import {
  useGetCartQuery,
  useAddToCartMutation,
  useRemoveFromCartMutation,
} from "../../../../frontend/src/Slices/UserApi";
import { DeleteOutlined } from "@ant-design/icons";
import {
  useGetUserCoursesQuery,
  useGetAllUserCoursesQuery,
  useGetAllUserCouponQuery,
} from "../../../../frontend/src/Slices/UserApi";
import PaymentModal from "../../../../frontend/src/users/Components/PaymentModal";
import moment from "moment";

const { Title, Text } = Typography;
const { Option } = Select;

const Cart = () => {
  const { data: cartData, refetch } = useGetCartQuery();
  const { data: coursesData, isLoading: coursesLoading } =
    useGetUserCoursesQuery();
  const [updateCart] = useAddToCartMutation();
  const [removeFromCart] = useRemoveFromCartMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [cart, setCart] = useState([])

  const { data: user } = useGetAllUserCoursesQuery();
  const userCourses =
    user?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => ({
        ...course.course,
        validUntil: course.validUntil,
      }))
    ) || [];

  const { data: couponData } = useGetAllUserCouponQuery();
  console.log("Coupons Data:", couponData);

  const cartItems =
    cartData?.cart?.courses?.filter((item) => item.course !== null) || [];
  const totalPrice = cartItems.reduce(
    (total, item) => total + parseFloat(item.price),
    0
  );

  useEffect(() => {
    refetch();
  }, [refetch]);


  const activeCoupons = useMemo(() => {
    return (
      couponData?.coupon?.filter((coupon) => {
        return moment(coupon.expiry).isAfter(moment()); // Expiry should be in the future
      }) || []
    );
  }, [couponData]);

  const handleApplyCoupon = (coupon) => {
    if (totalPrice < Number(coupon.min_order)) {
      message.warning(
        `This coupon requires a minimum order of ₹${coupon.min_order}`
      );
      return;
    }

    setAppliedCoupon(coupon);
    message.success(`Coupon ${coupon.coupon_code} applied successfully!`);
  };

  useEffect(() => {
    if (appliedCoupon) {
      const isStillValid = totalPrice >= Number(appliedCoupon.min_order);
      if (!isStillValid) {
        setAppliedCoupon(null);
      }
    }
  }, [cartItems, totalPrice]);


  console.log("Applying Coupon:", appliedCoupon);
  const discountedTotal = useMemo(() => {
    if (!appliedCoupon) return totalPrice;
    console.log("Total Price Before Discount:", totalPrice);
    let discount = 0;
    if (appliedCoupon.coupon_type === "percentage") {
      discount = (totalPrice * appliedCoupon.percentage) / 100;
    } else if (appliedCoupon.coupon_type === "fixed") {
      discount = appliedCoupon.percentage;
    }
    return Math.max(totalPrice - discount, 0);
  }, [appliedCoupon, totalPrice]);
  console.log("Discount Type:", appliedCoupon?.coupon_type);
  console.log(appliedCoupon, 'coupom')

  useEffect(() => {
    console.log("Applied Coupon Updated:", appliedCoupon);
  }, [appliedCoupon]);

  const cartCourseIds = new Set(cartItems.map((item) => item.course._id));
  const suggestedCourses =
    coursesData?.courses?.filter((course) => !cartCourseIds.has(course._id)) ||
    [];

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setIsModalOpen(true);
  };

  const handleAddToCart = async (course) => {
    const isAlreadyPurchased = userCourses.some(
      (purchasedCourse) => purchasedCourse._id === course._id
    );

    if (isAlreadyPurchased) {
      message.warning(`${course.course_title} is already purchased.`);
      return;
    }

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

  console.log(cartItems, 'items')

  return (
    <Row gutter={[16, 16]} style={{ padding: "20px" }}>

      <Col xs={24} md={12}>
        <Card title="Your Cart" bordered>
          {cartItems.length > 0 ? (
            <List
              itemLayout="vertical"
              dataSource={cartItems}
              renderItem={(item) => (
                <List.Item>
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
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '12px',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    <Text strong style={{ fontSize: '16px' }}>₹{item.price}</Text>
                    <Button
                      icon={<DeleteOutlined />}
                      type="link"
                      danger
                      onClick={() => handleRemoveFromCart(item.course._id)}
                      style={{ minWidth: '100px' }}
                    >
                      Remove
                    </Button>
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <Text>Your cart is empty</Text>
          )}
        </Card>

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
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '12px',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}>
                    <Text strong style={{ fontSize: '16px' }}>₹{course.price}</Text>
                    <Button
                      type="primary"
                      onClick={() => handleAddToCart(course)}
                      style={{
                        backgroundColor: "#006d75",
                        minWidth: '100px'
                      }}
                    >
                      Add to Cart
                    </Button>
                  </div>
                </List.Item>
              )}
            />
          ) : (
            <Text>No suggestions available</Text>
          )}
        </Card>
      </Col>

      <Col xs={24} md={12}>
        <Card title="Cart Summary" bordered>
          {cartItems.map((item) => (
            <Row
              key={item._id}
              align="middle"
              style={{
                marginBottom: 12,
                borderBottom: "1px solid #f0f0f0",
                paddingBottom: 12,
              }}
            >
              {/* Image Column */}
              <Col xs={4} style={{ paddingRight: 8 }}>
                <img
                  src={item.course.thumbnail || item.course.course_image}
                  style={{
                    width: "80%",
                    height: "auto",
                    borderRadius: 6,
                    objectFit: "cover",
                  }}
                />
              </Col>

              {/* Title and Price */}
              <Col xs={20}>
                <Row justify="space-between" align="middle">
                  <Col>
                    <Text strong style={{ wordBreak: "break-word", fontSize: 14 }}>
                      {item.course.course_title}
                    </Text>
                  </Col>
                  <Col>
                    <Text strong style={{ fontSize: 14 }}>
                      ₹{Number(item.price).toFixed(2)}
                    </Text>
                  </Col>
                </Row>
              </Col>
            </Row>
          ))}

          {/* Subtotal */}
          <Divider />
          <Row justify="space-between">
            <Text strong style={{ fontSize: 14 }}>Subtotal:</Text>
            <Text strong>₹{totalPrice.toFixed(2)}</Text>
          </Row>

          {/* Coupon Dropdown */}
          {cartItems.length > 0 &&
            activeCoupons.filter((coupon) => totalPrice >= coupon.min_order).length > 0 && (
              <>
                <Divider />
                <Text strong>Apply Coupon:</Text>
                <Select
                  style={{ width: "100%", marginTop: "8px" }}
                  placeholder="Select a coupon"
                  allowClear
                  onChange={(code) => {
                    if (!code) {
                      setAppliedCoupon(null);
                      return;
                    }

                    const selectedCoupon = activeCoupons.find(
                      (c) => c.coupon_code === code
                    );
                    handleApplyCoupon(selectedCoupon);
                  }}
                >
                  {activeCoupons
                    .filter((coupon) => totalPrice >= coupon.min_order)
                    .map((coupon) => (
                      <Option key={coupon.coupon_code} value={coupon.coupon_code}>
                        {coupon.coupon_code} -{" "}
                        {coupon.coupon_type === "percentage"
                          ? `${coupon.percentage}% off`
                          : `₹${coupon.percentage} off`}
                      </Option>
                    ))}
                </Select>
              </>
            )}

          {/* Final Total */}
          <Divider />
          <Row justify="space-between">
            <Title level={4}>Total:</Title>
            <Title level={4}>₹{discountedTotal.toFixed(2)}</Title>
          </Row>

          {/* Checkout Button */}
          <Button
            type="primary"
            block
            style={{
              marginTop: "10px",
              backgroundColor: cartItems.length > 0 ? "#006d75" : "transparent",
              borderColor: cartItems.length > 0 ? "#006d75" : "#d9d9d9",
              color: cartItems.length > 0 ? "#ffffff" : "#999999",
              cursor: cartItems.length > 0 ? "pointer" : "not-allowed",
            }}
            onClick={handleCheckout}
            disabled={cartItems.length === 0}
          >
            Checkout
          </Button>
        </Card>
      </Col>


      <PaymentModal
        isModalOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
        cart={{ courses: cartItems }}
        discountedTotal={discountedTotal}
         refetch={ refetch}
      />
    </Row>
  );
};

export default Cart;