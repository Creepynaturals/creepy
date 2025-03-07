import { useState } from "react";
import AppRoutes from "./routes";
import { PrimeReactProvider } from "primereact/api";
import ScrollToTop from "./users/Global/Scroll";
import GlobalStyle from "./GlobalStyles";

function App() {
  return (
    <>
      <GlobalStyle />
      <AppRoutes /> {/* This will now correctly handle all routes */}
      <ScrollToTop />
    </>
  );
}

export default App;
