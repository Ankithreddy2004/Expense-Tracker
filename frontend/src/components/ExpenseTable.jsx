import React, { useEffect, useState } from 'react';
import './Table.css';

const ExpenseTable = () => {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    const fetchExpenses = async () => {
      const response = await fetch('http://localhost:5000/api/expenses');
      const data = await response.json();
      setExpenses(data);
    };
    fetchExpenses();
  }, []);

  return (
    <div className="table-wrapper">
      <h2>Expense History</h2>
      <table className="table">
        <thead>
          <tr>
            <th>id</th>
            <th>categoty</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Notes</th>
            
          </tr>
        </thead>
        <tbody>
          {expenses.map((exp, idx) => (
            <tr key={idx}>
      
              <td>{exp.id}</td>
              <td>{exp.category}</td>
              <td>{exp.date}</td>
              <td>{exp.amount}</td>
              <td>{exp.notes}</td>
              
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ExpenseTable;