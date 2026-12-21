import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './EmployeeList.css';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await axios.get('/api/employees');
        setEmployees(response.data.slice(0, 5));
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  if (loading) return <div className="employee-list-loading">Loading employees...</div>;

  const mockPerformance = {
    'John Kazembe': 95,
    'Amara Ndiaye': 92,
    'Thabiso Mokoena': 78,
  };

  return (
    <div className="employee-list">
      {employees.length === 0 ? (
        <p className="no-employees">No employees found</p>
      ) : (
        <table className="employee-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Performance</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td className="emp-name">{emp.first_name} {emp.last_name}</td>
                <td>{emp.department || 'N/A'}</td>
                <td>
                  <div className="performance-bar">
                    <div
                      className="performance-fill"
                      style={{ width: `${mockPerformance[emp.first_name + ' ' + emp.last_name] || 85}%` }}
                    ></div>
                  </div>
                </td>
                <td>
                  <span className="status-badge active">Active</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default EmployeeList;
