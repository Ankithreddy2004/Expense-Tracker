import React from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  const goToAddExpense = () => {
    navigate('/add-expense');
  };

  const goToExpenseTable = () => {
    navigate('/expenses');
  };

  const goToDashboard = () => {
    navigate('/dashboard');
  };

  const goToSuggestions = () => {
    navigate('/suggestionsPage');
  };

  return (
    <div style={{ textAlign: 'center', marginTop: '2rem' }}>
      <h2>Welcome to the Expense Tracker</h2>
      <div style={{ marginTop: '2rem' }}>
        <button 
          onClick={goToAddExpense} 
          style={{
            padding: '10px 20px',
            marginRight: '1rem',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}
        >
          ➕ Add Expense
        </button>

        <button 
          onClick={goToExpenseTable} 
          style={{
            padding: '10px 20px',
            marginRight: '1rem',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#2196F3',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}
        >
          📋 View All Expenses
        </button>

        <button 
          onClick={goToDashboard} 
          style={{
            padding: '10px 20px',
            marginRight: '1rem',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#FF9800',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}
        >
          📊 View Dashboard
        </button>

        <button 
          onClick={goToSuggestions} 
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#9C27B0',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}
        >
          💡 Suggestions
        </button>
      </div>
    </div>
  );
}

export default Home;



