import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./assets/pages/Home";
import Tasks from "./assets/pages/Tasks";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tasks" element={<Tasks />} />
      </Route>
    </Routes>
  );
}

export default App;