import React from "react";
import { Typography } from "antd";
import { useGetAllUserCoursesQuery } from "../../Slices/UserApi";
import PurchasedCoursesTable from "../Components/PurchasedCourseTable";

const { Title } = Typography;

const AvailableCourses = () => {
  const { data: purchasedData, isLoading: isPurchasedLoading } =
    useGetAllUserCoursesQuery();

  console.log("Purchased Data:", purchasedData);

  const purchasedCourses =
    purchasedData?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => ({
        ...course,
        createdAt: purchase.createdAt, // Attach the purchase date to each course
      }))
    ) || [];

  console.log("Extracted Purchased Courses:", purchasedCourses);

  if (isPurchasedLoading) {
    return <h2 style={{ textAlign: "center" }}>Loading courses...</h2>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <Title level={2}>My Courses</Title>
      <PurchasedCoursesTable purchasedCourses={purchasedCourses} />
    </div>
  );
};

export default AvailableCourses;
