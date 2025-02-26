import { useState } from "react";
import AppRoutes from "./routes";
import { PrimeReactProvider } from "primereact/api";

function App() {

  return (
    <>
      <AppRoutes />  {/* This will now correctly handle all routes */}
    </>
  );
}

export default App;   

