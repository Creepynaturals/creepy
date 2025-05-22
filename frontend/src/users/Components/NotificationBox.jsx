import React, { useState, useEffect } from "react";
import { Dropdown, Badge, Button, Menu, Card } from "antd";
import { BellOutlined, DeleteOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useMarkNotificationAsReadMutation } from "../../../../frontend/src/Slices/UserApi";




const NotificationContainer = styled(Card)`
  width: 100%;
  max-width: 300px;
  min-width: 250px;
  max-height: 250px;
  overflow-y: auto;
  @media (max-width: 480px) {
    max-width: 250px;
    min-width: 200px;
  }
`;

const NotificationBox = ({ notifications: initialNotifications }) => {
  const [notifications, setNotifications] = useState([]);
  const [markAsRead] = useMarkNotificationAsReadMutation();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialNotifications) {
      setNotifications(initialNotifications)
    }
  }, [initialNotifications])

  const latestNotifications = notifications.slice(0, 6);

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleViewMore = () => {
    navigate("/notifications");
    document.body.click();
  };

  const handleMarkAsRead = async (id) => {
    console.log('heyy')
    try {
      await markAsRead(id).unwrap();

      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const menu = (
    <NotificationContainer title="Notifications" bordered={false}>
      {notifications.length > 0 ? (
        <>
          <Menu>
            {latestNotifications.map((n) => (
              <Menu.Item key={n._id}>
                <div>
                  <div>{n.message}</div>
                  {!n.isRead && (
                    <Button
                      type="link"
                      size="small"
                      onClick={() => handleMarkAsRead(n._id)}
                    >
                      Mark as Read
                    </Button>
                  )}
                </div>
              </Menu.Item>
            ))}
          </Menu>

          <div style={{ textAlign: "center", padding: "8px" }}>
            {notifications.length > 6 && (
              <Button type="link" onClick={handleViewMore}>
                View More
              </Button>
            )}
          </div>
        </>
      ) : (
        <p style={{ textAlign: "center", color: "#999", margin: 0 }}>No Notifications</p>
      )}
    </NotificationContainer>
  );
  return (
     <Dropdown
       overlay={menu}
       placement="bottomRight"
       trigger={["click"]}
       arrow
     >
       <Badge count={notifications.filter(n => !n.isRead).length} offset={[5, 0]}>
         <Button
           type="text"
           shape="circle"
           icon={<BellOutlined style={{ fontSize: "18px", color: "white" }} />}
           style={{
             width: 40,
             height: 40,
             display: "flex",
             alignItems: "center",
             justifyContent: "center",
           }}
         />
       </Badge>
     </Dropdown>
   );
};

export default NotificationBox;
