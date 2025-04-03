import React, { useEffect, useState } from "react";

const Preloader = () => {
  const [animationStarted, setAnimationStarted] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      setAnimationStarted(true);
    }, 300);
  }, []);

  const letters = "LOADING...".split("");

  return (
    <div style={styles.backdrop}>
      <div style={styles.loaderContainer}>
        <img src="/Creepy-logo.png" alt="Logo" style={styles.logo} />

        <div style={styles.loadingContainer}>
          {letters.map((letter, index) => (
            <span
              key={index}
              style={{
                ...styles.letter,
                animation: animationStarted
                  ? `jumpAnimation 0.5s ease-in-out ${
                      index * 0.1
                    }s infinite alternate`
                  : "none",
              }}
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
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
    background: "rgba(20, 20, 20, 0.9)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
    zIndex: 1000,
  },
  loaderContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px",
  },
  logo: {
    width: "200px", 
    marginBottom: "30px",
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    marginTop: "20px",
  },
  letter: {
    display: "inline-block",
    color: "#4CD3C2",
    fontSize: "24px",
    fontWeight: "bold",
    margin: "0 4px",
    position: "relative",
    textShadow: "0 0 5px rgba(76, 211, 194, 0.7)",
  },
  "@keyframes jumpAnimation": {
    "0%": {
      transform: "translateY(0)",
    },
    "100%": {
      transform: "translateY(-15px)",
    },
  },
};

const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = `
  @keyframes jumpAnimation {
    0% { transform: translateY(0); }
    100% { transform: translateY(-15px); }
  }
`;
document.head.appendChild(styleSheet);

export default Preloader;
