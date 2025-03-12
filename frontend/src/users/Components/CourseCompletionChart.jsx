import { useEffect, useState } from "react";
import { Typography } from "antd";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useGetAllUserCoursesQuery } from "../../../../frontend/src/Slices/UserApi";

const { Title } = Typography;

const CourseCompletionChart = () => {
  const { data: coursesData } = useGetAllUserCoursesQuery();
  const purchases = coursesData?.purchases || [];

  const [courseCompletionData, setCourseCompletionData] = useState([]);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    if (purchases.length > 0) {
      const transformedData = purchases.reduce((acc, purchase) => {
        const { month, courses } = purchase;

        let existingEntry = acc.find((item) => item.month === month);
        if (!existingEntry) {
          existingEntry = { month, totalHours: 0 };
          acc.push(existingEntry);
        }

        // Sum up course durations
        const totalHoursSpent = courses.reduce(
          (sum, c) => sum + (c?.course?.course_duration || 0),
          0
        );

        existingEntry.totalHours += totalHoursSpent;

        return acc;
      }, []);

      // Sort by month (for a progressive timeline)
      transformedData.sort((a, b) => new Date(a.month) - new Date(b.month));

      setCourseCompletionData(transformedData);

      // Animate opacity for a smooth wave effect
      setOpacity(0);
      setTimeout(() => setOpacity(1), 200); // Fade-in effect
    }
  }, [purchases]);

  return (
    <>
      <Title level={3} style={{ color: "#1890ff", marginTop: "20px" }}>
        Total Hours Spent on Courses
      </Title>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={courseCompletionData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />

          <Area
            type="monotone"
            dataKey="totalHours"
            stroke={`rgba(24, 144, 255, ${opacity})`} // Animated stroke opacity
            strokeWidth={3}
            fill="url(#waveGradient)"
            animationDuration={1500} // Smooth animation
          />
        </AreaChart>
      </ResponsiveContainer>
    </>
  );
};

export default CourseCompletionChart;
