import React from "react";
import { Card, Table, Typography, Spin, Row, Col, Tooltip } from "antd";
import { StarFilled } from "@ant-design/icons";
import { useGetReviewsQuery } from "../../../../frontend/src/Slices/AdminApi";

const { Title } = Typography;

const HighestRatedCoursesTable = () => {
  const { data, isLoading } = useGetReviewsQuery();
  const reviews = data?.review || [];

  const categoryRatings = reviews.reduce((acc, review) => {
    const course = review.course || {};
    const categoryName = course.category?.name || "Uncategorized";
    const courseId = course._id || review.course;

    if (!acc[categoryName]) acc[categoryName] = {};

    if (!acc[categoryName][courseId]) {
      acc[categoryName][courseId] = {
        course_title: course.course_title || "Unknown Course",
        category: categoryName,
        price: course.price || "N/A",
        course_duration: course.course_duration || "N/A",
        course_image: course.course_image || "https://via.placeholder.com/50",
        totalRating: 0,
        reviewCount: 0,
      };
    }

    acc[categoryName][courseId].totalRating += review.rating;
    acc[categoryName][courseId].reviewCount += 1;

    return acc;
  }, {});

  const sortedCourses = Object.values(categoryRatings)
    .flatMap((courses) =>
      Object.values(courses).map((course) => ({
        ...course,
        avgRating: (course.totalRating / course.reviewCount).toFixed(1),
      }))
    )
    .sort((a, b) => b.avgRating - a.avgRating);

  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 70,
      render: (text, record, index) => index + 1,
    },{
      title: "Course",
      dataIndex: "course_image",
      key: "course_image",
      align: "center",
      width: 100,
      render: (text, record) => (
        <Tooltip title={record.course_title}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              ":hover .title-text": {
                display: "inline-block"
              }
            }}
          >
            <img
              src={text}
              alt={record.course_title}
              style={{
                width: "40px",
                height: "40px",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
            <span
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 120,
                display: "none", // Hidden by default
              }}
              className="title-text"
            >
              {record.course_title}
            </span>
          </div>
        </Tooltip>
      ),
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      align: "center",
      width: 150,
      ellipsis: true,
    },
    {
      title: "Price ($)",
      dataIndex: "price",
      key: "price",
      align: "center",
      width: 100,
      responsive: ["md"],
    },
    {
      title: "Duration (min)",
      dataIndex: "course_duration",
      key: "course_duration",
      align: "center",
      width: 120,
      responsive: ["md"],
    },
    {
      title: "Avg. Rating",
      dataIndex: "avgRating",
      key: "avgRating",
      align: "center",
      width: 120,
      render: (rating) => (
        <span>
          <StarFilled style={{ color: "#fadb14" }} /> {rating}
        </span>
      ),
    },
  ];

  return (
    <>
      <Row justify="center" style={{ marginBottom: 20 }}>
        <Col>
          <Title
            level={4}
            style={{
              color: "#006d75",
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <StarFilled style={{ color: "#fadb14" }} />
            Highest Rated Courses
          </Title>
        </Col>
      </Row>
      {isLoading ? (
        <Row justify="center" style={{ height: 200 }}>
          <Spin size="large" />
        </Row>
      ) : (
        <Table
          columns={columns}
          dataSource={sortedCourses}
          pagination={{ pageSize: 5, responsive: true }}
          bordered
          rowKey="course_title"
          scroll={{ x: "max-content" }}
          style={{ borderRadius: "8px", overflow: "hidden" }}
        />
      )}
      <style>
        {`
    .table-row-light {
      background-color: #f9f9f9;
    }
    .table-row-dark {
      background-color: #ffffff;
    }
    .ant-table-thead > tr > th {
      background: #006d75 !important;
      color: #fff !important;
      font-weight: bold !important;
    }
    .ant-table-tbody > tr:hover {
      background: rgba(12, 8, 71, 0.1) !important;
    }
    @media (max-width: 768px) {
      .ant-table {
        font-size: 12px;
      }
      .ant-table-thead > tr > th {
        font-size: 12px;
      }
    }
  `}
      </style>
    </>
  );
};

export default HighestRatedCoursesTable;