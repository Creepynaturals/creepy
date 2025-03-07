import { useState, useEffect } from "react";
import { useGetAllReviewsQuery } from "../../Slices/UserApi";
import { Carousel, Spin, Alert } from "antd";
import ReviewCard from "./ReviewCard";

const ReviewsSection = () => {
  const { data, isLoading, error } = useGetAllReviewsQuery();
  const reviews = data?.review || []; // Ensure it's an array
  const [slidesToShow, setSlidesToShow] = useState(4);

  useEffect(() => {
    const updateSlidesToShow = () => {
      if (window.innerWidth >= 1024) {
        setSlidesToShow(4);
      } else if (window.innerWidth >= 768) {
        setSlidesToShow(3);
      } else if (window.innerWidth >= 480) {
        setSlidesToShow(2);
      } else {
        setSlidesToShow(1);
      }
    };

    updateSlidesToShow();
    window.addEventListener("resize", updateSlidesToShow);
    return () => window.removeEventListener("resize", updateSlidesToShow);
  }, []);

  if (isLoading)
    return <Spin size="large" style={{ display: "block", margin: "auto" }} />;
  if (error)
    return <Alert message="Failed to load reviews" type="error" showIcon />;

  return (
    <Carousel
      autoplay
      dots
      slidesToShow={slidesToShow} // Dynamically change slides count
      style={{ width: "100%", margin: "auto", textAlign: "center",  background: "#F9F8FF", }}
    >
      {reviews.map((review) => (
        <div
          key={review._id}
          style={{ display: "flex", justifyContent: "center" }}
        >
          <ReviewCard reviewData={review} />
        </div>
      ))}
    </Carousel>
  );
};

export default ReviewsSection;
