import React from "react";

const Preloader = () => {
  return (
    <div style={styles.backdrop}>
      <img src="/Render.gif" alt="Loading..." style={styles.logo} />
    </div>
  );
};



const styles = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    zIndex: 1000,
    overflow: "hidden",
  },
  logo: {
    width: "100vw",
    height: "100vh",
    objectFit: "cover",
  },
};

export default Preloader;
