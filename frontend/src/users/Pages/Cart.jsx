import React, { useState } from "react";
import {
  Card,
  Button,
  List,
  InputNumber,
  Row,
  Col,
  Divider,
  Typography,
} from "antd";
import { ShoppingCartOutlined, DeleteOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const Cart = () => {
  // Mock data for cart items
  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: "Product A",
      price: 100,
      quantity: 1,
      image: "https://via.placeholder.com/100",
    },
    {
      id: 2,
      name: "Product B",
      price: 150,
      quantity: 2,
      image: "https://via.placeholder.com/100",
    },
  ]);

  // Mock data for available products
  const availableItems = [
    {
      id: 3,
      name: "Product C",
      price: 200,
      image: "https://via.placeholder.com/100",
    },
    {
      id: 4,
      name: "Product D",
      price: 250,
      image: "https://via.placeholder.com/100",
    },
  ];

  // Function to update quantity
  const updateQuantity = (id, quantity) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  // Function to remove item
  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Function to add item to cart
  const addToCart = (item) => {
    setCartItems((prev) => [...prev, { ...item, quantity: 1 }]);
  };

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const tax = totalPrice * 0.1;
  const grandTotal = totalPrice + tax;

  return (
    <Row gutter={[16, 16]} style={{ padding: "20px" }}>
      {/* Cart Items Section */}
      <Col xs={24} md={16}>
        <Card title="Your Cart" bordered>
          {cartItems.length > 0 ? (
            <List
              itemLayout="horizontal"
              dataSource={cartItems}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <InputNumber
                      min={1}
                      max={10}
                      value={item.quantity}
                      onChange={(value) => updateQuantity(item.id, value)}
                    />,
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => removeItem(item.id)}
                    />,
                  ]}
                >
                  <List.Item.Meta
                    avatar={
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: 50, borderRadius: 8 }}
                      />
                    }
                    title={item.name}
                    description={`$${item.price} x ${item.quantity}`}
                  />
                  <Text strong>${item.price * item.quantity}</Text>
                </List.Item>
              )}
            />
          ) : (
            <Text>No items in your cart</Text>
          )}
        </Card>

        {/* Available Items Section */}
        <Divider />
        <Card title="Available Items">
          <Row gutter={[16, 16]}>
            {availableItems.map((item) => (
              <Col xs={24} sm={12} md={8} key={item.id}>
                <Card
                  cover={
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ padding: "10px", borderRadius: "8px" }}
                    />
                  }
                  actions={[
                    <Button
                      type="primary"
                      icon={<ShoppingCartOutlined />}
                      onClick={() => addToCart(item)}
                    >
                      Add to Cart
                    </Button>,
                  ]}
                >
                  <Card.Meta title={item.name} description={`$${item.price}`} />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      </Col>

      {/* Cart Summary Section */}
      <Col xs={24} md={8}>
        <Card title="Cart Summary" bordered>
          <Row justify="space-between">
            <Text>Subtotal:</Text>
            <Text strong>${totalPrice.toFixed(2)}</Text>
          </Row>
          <Row justify="space-between">
            <Text>Tax (10%):</Text>
            <Text strong>${tax.toFixed(2)}</Text>
          </Row>
          <Divider />
          <Row justify="space-between">
            <Title level={4}>Total:</Title>
            <Title level={4}>${grandTotal.toFixed(2)}</Title>
          </Row>
          <Button type="primary" block style={{ marginTop: "10px" }}>
            Checkout
          </Button>
        </Card>
      </Col>
    </Row>
  );
};

export default Cart;
