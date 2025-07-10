import React, { useEffect, useState } from "react";
import { Typography } from "antd";
import { useSelector } from "react-redux";
import {
  useGetAllUserCoursesQuery,
  useUpdateInitialStatusMutation,
  useGetAllCourseStatusQuery,
} from "../../../../frontend/src/Slices/UserApi";
import PurchasedCoursesTable from "../../../../frontend/src/users/Components/PurchasedCourseTable";
import { UserRoundIcon } from "lucide-react";

const { Title } = Typography;

const AvailableCourses = () => {
  const [status, setStatus] = useState("");
  const { data: purchasedData, isLoading: isPurchasedLoading,refetch } =
    useGetAllUserCoursesQuery();
  console.log(purchasedData,'daa')



  const courseIds =
    purchasedData?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => course?.course?._id)
    ) || [];

  console.log(courseIds, "ids");

  const { data: courseStatus } = useGetAllCourseStatusQuery();
  console.log(courseStatus, "status");

  const [updateStatus] = useUpdateInitialStatusMutation();

  console.log("Purchased Data:", purchasedData);
  console.log(courseIds.length, "ln");

  useEffect(() => {
  refetch();
}, []);


  useEffect(() => {
    if (
      courseIds.length > 0 &&
      (!courseStatus || Object.keys(courseStatus).length === 0)
    ) {
      const updateStatusToNotStarted = async () => {
        try {
          console.log("Sending course IDs:", courseIds);
          const response = await updateStatus({ courseIds });
          console.log("Mutation response:", response);
        } catch (error) {
          console.error("Error updating course status:", error.message);
        }
      };

      updateStatusToNotStarted();
    }
  }, [courseStatus]);

  const purchasedCourses =
    purchasedData?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => ({
        ...course,
        createdAt: purchase.createdAt,
        amount: purchase.amount
      }))
    ) || [];

  console.log(purchasedCourses, "courses");

  console.log("Extracted Purchased Courses:", purchasedCourses);

  if (isPurchasedLoading) {
    return <h2 style={{ textAlign: "center" }}>Loading courses...</h2>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <Title level={2}>My Courses</Title>
      <PurchasedCoursesTable purchasedCourses={purchasedCourses} courseStatus={courseStatus} />
    </div>
  );
};

export default AvailableCourses;
