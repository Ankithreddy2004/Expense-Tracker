// Updated ExpenseForm.jsx
import React, { useState } from 'react';
import './Form.css';

const ExpenseForm = ({ onAddExpense }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newExpense = {
      category: title,    // renamed 'title' to 'category' to match backend
      date,
      amount: parseFloat(amount),
      note: notes,        // renamed 'notes' to 'note'
    };

    try {
      const response = await fetch('http://localhost:5000/add_expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExpense),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Server error:', errorData);
        alert('Failed to add expense: ' + (errorData.message || response.statusText));
        return;
      }

      const savedExpense = await response.json();
      onAddExpense && onAddExpense(savedExpense);

      setTitle('');
      setDate('');
      setAmount('');
      setNotes('');
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Network error: Could not add expense.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>Add Expense</h2>
      <input type="text" placeholder="What did you spend on?" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
      <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      <textarea placeholder="Extra notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button type="submit">Add Expense</button>
    </form>
  );
};

export default ExpenseForm;