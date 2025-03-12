import { useState } from "react";
import AppRoutes from "../../frontend/src/routes";
import { PrimeReactProvider } from "primereact/api";
import ScrollToTop from "../../frontend/src/users/Global/Scroll";

function App() {
  return (
    <>
      <AppRoutes /> {/* This will now correctly handle all routes */}
      <ScrollToTop />
    </>
  );
}

export default App;
