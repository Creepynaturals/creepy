import { useState, useEffect } from "react";
import { FaChevronUp } from "react-icons/fa";

const ScrollToTop = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollTop / docHeight) * 100;

      setScrollProgress(progress);
      setIsVisible(scrollTop > 200); // Show when scrolled down 200px
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getSize = () => {
    if (window.innerWidth < 480) return 40; // Small screens (mobile)
    if (window.innerWidth < 768) return 50; // Tablets
    return 55; // Default for larger screens
  };

  return (
    isVisible && (
      <div
        onClick={scrollToTop}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: `${getSize()}px`,
          height: `${getSize()}px`,
          borderRadius: "50%",
          background: `conic-gradient(#FFD700 ${scrollProgress}%, #222 ${scrollProgress}%)`, // Gold fill on scroll
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0px 4px 10px rgba(0,0,0,0.3)",
          transition: "all 0.3s ease-in-out",
          border: "2px solid #FFD700", // Gold outline
        }}
      >
        <FaChevronUp size={getSize() * 0.5} color="#fff" />
      </div>
    )
  );
};

export default ScrollToTop;
