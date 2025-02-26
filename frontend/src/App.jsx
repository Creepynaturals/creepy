import { useState } from "react";
import AppRoutes from "./routes";

function App() {

  return (
    <>
      <AppRoutes />  {/* This will now correctly handle all routes */}
    </>
  );
}

export default App;   

