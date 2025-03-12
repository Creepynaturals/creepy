import { useState, useEffect } from "react";
import { useGetAllReviewsQuery } from "../../../../frontend/src/Slices/UserApi";
import { Carousel, Spin, Alert, Grid, Empty } from "antd";
import ReviewCard from "../../../../frontend/src/users/Components/ReviewCard";

const { useBreakpoint } = Grid;

const ReviewsSection = () => {
  const { data, isLoading, error } = useGetAllReviewsQuery();
  const reviews = data?.review || []; // Ensure it's an array
  const screens = useBreakpoint(); // Get screen breakpoints

  const [slidesToShow, setSlidesToShow] = useState(4);

  useEffect(() => {
    if (screens.xl) {
      setSlidesToShow(4);
    } else if (screens.lg) {
      setSlidesToShow(3);
    } else if (screens.md) {
      setSlidesToShow(2);
    } else {
      setSlidesToShow(1);
    }
  }, [screens]);

  if (isLoading)
    return <Spin size="large" style={{ display: "block", margin: "auto" }} />;
  if (error) return <Empty description="No Reviews found" />;

  return (
    <div style={{ width: "100%", padding: "20px 0", background: "#F9F8FF" }}>
      <Carousel
        autoplay
        dots
        slidesToShow={slidesToShow} // Dynamically adjust slides
        slidesToScroll={1} // Move one slide at a time
        responsive={[
          { breakpoint: 1024, settings: { slidesToShow: 3 } },
          { breakpoint: 768, settings: { slidesToShow: 2 } },
          { breakpoint: 480, settings: { slidesToShow: 1 } },
        ]}
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        {reviews.map((review) => (
          <div
            key={review._id}
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "10px",
            }}
          >
            <ReviewCard reviewData={review} />
          </div>
        ))}
      </Carousel>
    </div>
  );
};

export default ReviewsSection;
