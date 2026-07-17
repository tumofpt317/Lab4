import axios from "axios";
import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Table,
  Button,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, depRes, projectRes, workonRes] =
          await Promise.all([
            axios.get("http://localhost:9999/employees"),
            axios.get("http://localhost:9999/departments"),
            axios.get("http://localhost:9999/projects"),
            axios.get("http://localhost:9999/workons"),
          ]);

        setEmployees(empRes.data);
        setDepartments(depRes.data);
        setProjects(projectRes.data);
        setWorkons(workonRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const getDepartmentName = (depId) => {
    const department = departments.find(
      (department) =>
        Number(department.id) === Number(depId)
    );

    return department ? department.depName : "";
  };

  const getEmployeeProjects = (employeeId) => {
    const employeeWorkons = workons.filter(
      (workon) =>
        Number(workon.empId) === Number(employeeId)
    );

    return employeeWorkons.map((workon) => {
      const project = projects.find(
        (project) =>
          Number(project.id) === Number(workon.proId)
      );

      return {
        id: workon.id,
        projectName: project
          ? project.proName
          : "Unknown Project",
        workHours: workon.workHours,
      };
    });
  };

  const getTotalHours = (employeeId) => {
    return workons
      .filter(
        (workon) =>
          Number(workon.empId) === Number(employeeId)
      )
      .reduce(
        (total, workon) =>
          total + Number(workon.workHours),
        0
      );
  };

  const handleDelete = async (employeeId) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn xóa nhân viên này không"
    );

    if (!confirmed) {
      return;
    }

    try {
      const relatedWorkons = workons.filter(
        (workon) =>
          Number(workon.empId) === Number(employeeId)
      );

      await Promise.all(
        relatedWorkons.map((workon) =>
          axios.delete(
            `http://localhost:9999/workons/${workon.id}`
          )
        )
      );

      await axios.delete(
        `http://localhost:9999/employees/${employeeId}`
      );

      setEmployees(
        employees.filter(
          (employee) =>
            Number(employee.id) !== Number(employeeId)
        )
      );

      setWorkons(
        workons.filter(
          (workon) =>
            Number(workon.empId) !== Number(employeeId)
        )
      );

      alert("Delete employee successfully");
    } catch (error) {
      console.error("Error deleting employee:", error);
      alert("Delete employee failed");
    }
  };

  const filteredEmployees = [...employees]
    .filter((employee) => {
      const fullName =
        `${employee.empName.firstName} ${employee.empName.lastName}`.toLowerCase();

      const matchDepartment =
        selectedDepartment === "" ||
        Number(employee.depId) ===
          Number(selectedDepartment);

      const matchSearch = fullName.includes(
        search.toLowerCase().trim()
      );

      return matchDepartment && matchSearch;
    })
    .sort(
      (employeeA, employeeB) =>
        employeeB.empSalary - employeeA.empSalary
    );

  return (
    <Container fluid className="mt-4">
        <h1 className="text-center">EMPLOYEE MANAGEMENT SYSTEM</h1>
      <Row>
        <Col md={3}>
          <h4>Departments</h4>
          <hr></hr>

          {departments.map((department) => (
            <Form.Check
              key={department.id}
              type="checkbox"
              label={department.depName}
              checked={
                Number(selectedDepartment) ===
                Number(department.id)
              }
              onChange={() =>
                setSelectedDepartment(
                  Number(selectedDepartment) ===
                    Number(department.id)
                    ? ""
                    : department.id
                )
              }
              className="mb-2"
            />
          ))}
        </Col>

        <Col md={9}>
          <Row className="mb-3">
            <Col md={8}>
              <Form.Control
                type="text"
                placeholder="Tìm nhân viên theo họ tên"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </Col>

            
          </Row>

          <Table striped bordered hover responsive>
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Salary</th>
                <th>Gender</th>
                <th>Department</th>
                <th>Dependents</th>
                <th>Projects (Total Hours)</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee) => {
                  const employeeProjects =
                    getEmployeeProjects(employee.id);

                  const totalHours =
                    getTotalHours(employee.id);

                  return (
                    <tr key={employee.id}>
                      <td>{employee.id}</td>

                      <td>
                        {employee.empName.lastName}{" "}
                        {employee.empName.firstName}
                        
                      </td>

                      <td>
                        {employee.empSalary.toLocaleString(
                          "vi-VN"
                        )}
                      </td>

                      <td>{employee.empGender}</td>

                      <td>
                        {getDepartmentName(
                          employee.depId
                        )}
                      </td>

                      <td>
                        {employee.dependents.length}
                      </td>

                      <td>
                        {employeeProjects.length > 0 ? (
                          <>
                            {employeeProjects.map(
                              (project) => (
                                <div key={project.id}>
                                  {project.projectName}:{" "}
                                  ({project.workHours} giờ)
                                </div>
                              )
                            )}

                            
                          </>
                        ) : (
                          "No project"
                        )}
                      </td>

                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              navigate(`/employee/detail/${employee.id}`)
                            }
                          >
                            Detail
                          </Button>

                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              handleDelete(employee.id)
                            }
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center"
                  >
                    No employees found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
}

export default EmployeeList;