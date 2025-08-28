import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ExpenseTable from './components/ExpenseTable';
import SuggestionPage from './pages/SuggestionPage'; 


function App() {
  return (
    <Router>
      <div style={{ padding: '1rem', backgroundColor: '#f0f0f0' }}>
        <h1 style={{ textAlign: 'center', color: '#333' }}>Personal Expense Tracker (₹)</h1>
        <nav style={{ marginBottom: '1rem', textAlign: 'center' }}>
          <Link to="/" style={{ marginRight: '1rem', textDecoration: 'none' }}>Home</Link>
          
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/add-expense" element={<ExpenseForm />} />
          <Route path="/expenses" element={<ExpenseTable />} />
          <Route path="/suggestionsPage" element={<SuggestionPage />} />


        </Routes>
      </div>
    </Router>
  );
}

export default App;
