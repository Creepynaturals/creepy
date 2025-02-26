import React from "react";
import { Button } from "primereact/button"; // Import PrimeReact component

const MyPage = () => {
  return (
    <div>
      <h2>Welcome to My Page</h2>
      <Button label="Click Me" icon="pi pi-check" onClick={() => alert("Button clicked!")} />
    </div>
  );
};

export default MyPage;
