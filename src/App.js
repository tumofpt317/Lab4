import EmployeeList from "./components/EmployeeList";
import EmployeeDetails from "./components/EmployeeDetails";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EmployeeList />} />

                <Route
          path="/employee/detail/:id"
          element={<EmployeeDetails />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;