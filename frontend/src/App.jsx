import { useState } from "react";
import AppRoutes from "./routes";
import { PrimeReactProvider } from "primereact/api";
import ScrollToTop from "./users/Global/Scroll";

function App() {
  return (
    <>
      <AppRoutes /> {/* This will now correctly handle all routes */}
      <ScrollToTop />
    </>
  );
}

export default App;
