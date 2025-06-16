import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card, Descriptions, List, Typography, Divider, Image, Spin } from "antd";
import { useViewOfflineCourseQuery } from "../../../../frontend/src/Slices/AdminApi";


const { Title, Text } = Typography;

const OfflineCourseDetailsPage = () => {
  const { id } = useParams();
  console.log(id,'ddd')
  const [loading, setLoading] = useState(true);
  const { data } = useViewOfflineCourseQuery(id);
  console.log(data,'daaa')
  const course = data?.offline
  console.log(course,'course')
  


//   if (loading) return <Spin size="large" style={{ marginTop: 100 }} />;

  if (!course) return <Text type="danger">Course not found</Text>;

  return (
    <div style={{ padding: 24 }}>
      <Card
        title={<Title level={3}>{course.course_title}</Title>}
        bordered={false}
        style={{ maxWidth: 1000, margin: "0 auto" }}
      >
        {/* Course Image */}
        {course.course_image && (
          <Image
            src={course.course_image}
            alt="Course"
            width={200}
            style={{ marginBottom: 20 }}
          />
        )}

        {/* Basic Info */}
        <Descriptions column={1} bordered size="middle">
          <Descriptions.Item label="Description">{course.course_description}</Descriptions.Item>
          <Descriptions.Item label="Price">₹{course.price}</Descriptions.Item>
          <Descriptions.Item label="Duration">{course.duration} mins</Descriptions.Item>
          {course.certificates && (
            <Descriptions.Item label="Certificates">{course.certificates}</Descriptions.Item>
          )}
        </Descriptions>

        {/* Key Points */}
        {course.keyPoints && course.keyPoints.length > 0 && (
          <>
            <Divider orientation="left">Key Points</Divider>
            <List
              size="small"
              dataSource={course.keyPoints}
              renderItem={(point) => <List.Item>- {point}</List.Item>}
            />
          </>
        )}

        {/* Syllabus */}
        <Divider orientation="left">Syllabus</Divider>
        {course.syllabus?.map((lesson, index) => (
          <Card key={index} type="inner" title={lesson.lesson_name} style={{ marginBottom: 16 }}>
            <List
              size="small"
              dataSource={lesson.lesson_keys}
              renderItem={(key) => <List.Item>- {key}</List.Item>}
            />
          </Card>
        ))}
      </Card>
    </div>
  );
};

export default OfflineCourseDetailsPage;
