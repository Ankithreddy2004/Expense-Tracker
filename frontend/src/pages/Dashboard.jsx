import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  ResponsiveContainer
} from 'recharts';

const COLORS = ['#00C49F', '#FF8042', '#FFBB28', '#0088FE', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C']; // Extended for more categories

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [incomeInput, setIncomeInput] = useState('');
  const [showIncomeInput, setShowIncomeInput] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/expenses')
      .then((res) => res.json())
      .then((data) => setExpenses(data));

    axios.get('http://localhost:5000/api/income')
      .then((res) => {
        setMonthlyIncome(res.data.income);
        setIncomeInput(res.data.income);
      });
  }, []);

  const handleSetIncome = () => {
    const parsedIncome = parseFloat(incomeInput);
    if (!isNaN(parsedIncome)) {
      axios.post('http://localhost:5000/api/income', { income: parsedIncome })
        .then(() => {
          setMonthlyIncome(parsedIncome);
          setShowIncomeInput(false);
        });
    }
  };

  // Get current month's data only
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  
  // Filter expenses for current month only
  const currentMonthExpenses = expenses.filter(exp => {
    const expenseDate = new Date(exp.date);
    return expenseDate >= startOfMonth && expenseDate <= today;
  });

  const totalSpentThisMonth = currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0);
  const availableBalance = Math.max(monthlyIncome - totalSpentThisMonth, 0);

  const pieData = [
    { name: 'Spent', value: totalSpentThisMonth },
    { name: 'Remaining', value: availableBalance },
  ];

  // Category data for current month
  const categoryData = Object.values(currentMonthExpenses.reduce((acc, expense) => {
    acc[expense.category] = acc[expense.category] || { name: expense.category, value: 0 };
    acc[expense.category].value += expense.amount;
    return acc;
  }, {}));

  // Enhanced Prediction Logic
  const daysSoFar = today.getDate();
  const daysInMonth = endOfMonth.getDate();
  const remainingDays = daysInMonth - daysSoFar;

  // Calculate daily average spending for current month
  const dailyAverage = daysSoFar > 0 ? totalSpentThisMonth / daysSoFar : 0;
  const predictedRemainingSpend = dailyAverage * remainingDays;
  const predictedTotalMonthlySpend = totalSpentThisMonth + predictedRemainingSpend;

  // Category-wise prediction data for bar chart
  const categoryPredictionData = categoryData.map((category, index) => {
    const categoryDailyAvg = category.value / daysSoFar;
    const categoryPredicted = category.value + (categoryDailyAvg * remainingDays);
    return {
      name: category.name,
      'Current Spending': category.value,
      'Predicted Total': categoryPredicted,
      color: COLORS[index % COLORS.length]
    };
  });

  // Overall prediction data
  const overallPredictionData = [
    { 
      name: 'This Month', 
      'Actual Spent': totalSpentThisMonth,
      'Predicted Total': predictedTotalMonthlySpend,
      'Monthly Income': monthlyIncome 
    }
  ];

  // Create color legend data
  const colorLegend = categoryData.map((category, index) => ({
    name: category.name,
    color: COLORS[index % COLORS.length],
    value: category.value
  }));

  return (
    <div className="dashboard-container" style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>Expense Dashboard</h1>

      {/* Income Section */}
      <div style={{ 
        marginBottom: '30px', 
        padding: '15px', 
        backgroundColor: '#f5f5f5', 
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h3 style={{ margin: '0 0 10px 0' }}>Monthly Income: ₹{monthlyIncome.toLocaleString()}</h3>
        <h4 style={{ margin: '0 0 15px 0', color: '#666' }}>
          Spent This Month: ₹{totalSpentThisMonth.toLocaleString()} | 
          Remaining: ₹{availableBalance.toLocaleString()}
        </h4>
        <button 
          onClick={() => setShowIncomeInput(!showIncomeInput)}
          style={{
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {showIncomeInput ? 'Cancel' : 'Set / Edit Income'}
        </button>
        {showIncomeInput && (
          <div style={{ marginTop: '10px' }}>
            <input
              type="number"
              value={incomeInput}
              onChange={(e) => setIncomeInput(e.target.value)}
              placeholder="Enter monthly income"
              style={{
                padding: '8px',
                marginRight: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            />
            <button 
              onClick={handleSetIncome}
              style={{
                padding: '8px 16px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Save
            </button>
          </div>
        )}
      </div>

      {/* Charts Section */}
      <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px' }}>
        
        {/* Category Spending Pie Chart */}
        <div style={{ textAlign: 'center' }}>
          <h3>Spending by Category (This Month)</h3>
          <PieChart width={350} height={300}>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cat-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Amount']} />
          </PieChart>
          
          {/* Color Legend */}
          <div style={{ marginTop: '15px' }}>
            <h4>Category Legend:</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
              {colorLegend.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                  <div 
                    style={{
                      width: '15px',
                      height: '15px',
                      backgroundColor: item.color,
                      marginRight: '8px',
                      borderRadius: '3px'
                    }}
                  ></div>
                  <span style={{ fontSize: '12px' }}>
                    {item.name}: ₹{item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Budget Overview Pie Chart */}
        <div style={{ textAlign: 'center' }}>
          <h3>Budget Overview (This Month)</h3>
          <PieChart width={350} height={300}>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {pieData.map((entry, index) => (
                <Cell key={`budget-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Amount']} />
          </PieChart>
        </div>
      </div>

      {/* Prediction Charts */}
      <div style={{ marginTop: '30px' }}>
        <h2 style={{ textAlign: 'center' }}>Monthly Spending Predictions</h2>
        
        {/* Overall Prediction */}
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h3>Overall Monthly Prediction</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={overallPredictionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`} />
              <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, '']} />
              <Legend />
              <Bar dataKey="Actual Spent" fill="#8884d8" name="Actually Spent" />
              <Bar dataKey="Predicted Total" fill="#82ca9d" name="Predicted Total" />
              <Bar dataKey="Monthly Income" fill="#ffc658" name="Monthly Income" />
            </BarChart>
          </ResponsiveContainer>
          
          <div style={{ marginTop: '15px', fontSize: '14px' }}>
            <p><strong>Days passed this month:</strong> {daysSoFar} / {daysInMonth}</p>
            <p><strong>Daily average spending:</strong> ₹{dailyAverage.toFixed(2)}</p>
            <p style={{ fontWeight: 'bold', fontSize: '16px', color: predictedTotalMonthlySpend > monthlyIncome ? '#dc3545' : '#28a745' }}>
              <strong>Predicted Total Monthly Spending:</strong> ₹{predictedTotalMonthlySpend.toLocaleString()}
            </p>
            {predictedTotalMonthlySpend > monthlyIncome && (
              <p style={{ color: '#dc3545', fontWeight: 'bold' }}>
                ⚠️ Warning: You may exceed your monthly income by ₹{(predictedTotalMonthlySpend - monthlyIncome).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {/* Category-wise Prediction */}
        {categoryPredictionData.length > 0 && (
          <div style={{ textAlign: 'center' }}>
            <h3>Category-wise Spending Prediction</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={categoryPredictionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`} />
                <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, '']} />
                <Legend />
                <Bar dataKey="Current Spending" fill="#8884d8" name="Current Spending" />
                <Bar dataKey="Predicted Total" fill="#82ca9d" name="Predicted Total" />
              </BarChart>
            </ResponsiveContainer>
            
            {/* Category Legend with Colors */}
            <div style={{ marginTop: '20px' }}>
              <h4>Category Color Guide:</h4>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '10px',
                maxWidth: '800px',
                margin: '0 auto'
              }}>
                {categoryPredictionData.map((item, index) => (
                  <div key={index} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '8px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '5px'
                  }}>
                    <div 
                      style={{
                        width: '20px',
                        height: '20px',
                        backgroundColor: item.color,
                        marginRight: '10px',
                        borderRadius: '3px'
                      }}
                    ></div>
                    <div style={{ fontSize: '12px', textAlign: 'left' }}>
                      <div><strong>{item.name}</strong></div>
                      <div>Current: ₹{item['Current Spending'].toLocaleString()}</div>
                      <div>Predicted: ₹{item['Predicted Total'].toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
