import axios from "axios";
import { useEffect, useState } from "react";
import { Container, Card, Table, Button, Col, Row } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";

function EmployeeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [employee, setEmployee] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [projects,setProjects]=useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [employeeRes, departmentRes, employeesRes,projectsRes] =
                    await Promise.all([
                        axios.get(`http://localhost:9999/employees/${id}`),
                        axios.get("http://localhost:9999/departments"),
                        axios.get("http://localhost:9999/employees"),
                        axios.get(" http://localhost:9999/projects"),
                    ]);

                setEmployee(employeeRes.data);
                setDepartments(departmentRes.data);
                setEmployees(employeesRes.data);
                setProjects(projectsRes.data)
            } catch (error) {
                console.log(error);
            }
        };

        fetchData();
    }, [id]);

    const getDepartmentName = (depId) => {
        const department = departments.find(
            (d) => Number(d.id) === Number(depId)
        );

        return department ? department.depName : "";
    };

    const getSupervisorName = (supervisorId) => {
        if (!supervisorId) return "No Supervisor";

        const supervisor = employees.find(
            (e) => Number(e.id) === Number(supervisorId)
        );

        return supervisor
            ? `${supervisor.empName.firstName} ${supervisor.empName.lastName}`
            : "Unknown";
    };

    if (!employee) {
        return <h3 className="text-center mt-5">Loading...</h3>;
    }

    return (
        <Container className="mt-4">
            

            <Card>
                <Card.Header>
                    <h3>Employee Detail :  <strong>{employee.empName.firstName}{" "}{employee.empName.lastName}</strong></h3>
                </Card.Header>

                <Card.Body>
                    <Row>
                        <Col md={6}>

                            <p>
                                <strong>Mã Nhân Viên :</strong> {employee.id}
                            </p></Col>
                        <Col md={6}>
                            <p>
                                <strong>Giới Tính:</strong>{" "}
                                {employee.empGender}
                            </p></Col>
                    </Row>
                    <Row>
                        <Col md={6}>
                            <p>
                                <strong>Ngày Sinh:</strong>{" "}
                                {employee.empBirthdate}
                            </p>
                        </Col>
                        <Col md={6}>
                            <p>
                                <strong>Mức Lương:</strong>{" "}
                                {employee.empSalary.toLocaleString(
                                    "vi-VN"
                                )}
                            </p>
                        </Col>
                    </Row>
                    <Row>
                        <Col md={6}>
                            <p>
                                <strong>Phòng ban:</strong>{" "}
                                {getDepartmentName(employee.depId)}
                            </p>
                        </Col>
                        <Col md={6}>
                            <p>
                                <strong>Người dám sát:</strong>{" "}
                                {getSupervisorName(
                                    employee.supervisorId
                                )}
                            </p></Col>
                    </Row>
                   

                    {employee.dependents.length > 0 && (
                        <>
                            <h5 className="mt-4">
                                <strong>Người phụ thuộc (
                        {employee.dependents.length})</strong>
                            </h5>

                            <Table striped bordered hover>
                                <thead>
                                    <tr>
                                        <th>Họ và Tên</th>
                                        <th>Ngày Sinh</th>
                                        <th>Quan hệ</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {employee.dependents.map(
                                        (dependent, index) => (
                                            <tr key={index}>
                                                <td>
                                                    {dependent.fullName}
                                                </td>
                                                <td>
                                                    {dependent.birthDate}
                                                </td>
                                                <td>
                                                    {dependent.relationship}
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                                
                                <strong>Dự án đã tham gia :</strong>
                                {projects.proName}
                            </Table>
                            
                        </>
                    )}
                    

                </Card.Body>
                
            </Card>
            <Button
                variant="secondary"
                className="mb-3"
                onClick={() => navigate("/")}
            >
                Quay lại danh sách
            </Button>
        </Container>
    );
}

export default EmployeeDetails;