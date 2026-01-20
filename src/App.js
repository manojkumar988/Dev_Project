import { useState } from "react";
import AppRoutes from "./Routes/AppRoutes";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  return (
    <AppRoutes 
      activePage={activePage} 
      setActivePage={setActivePage} 
    />
  );
}

export default App;

