import React, { useState } from 'react';
import axios from 'axios';
import '../styles/SuggestionPage.css';

const SuggestionPage = () => {
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchSuggestion = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/suggestions');
      setResponse(res.data.suggestions);
    } catch (err) {
      console.error(' Error fetching suggestions:', err);
      setResponse('Error generating suggestions. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Smart Spending Suggestions</h2>
      <button onClick={fetchSuggestion} disabled={loading}>
        {loading ? 'Generating...' : 'Get Suggestions'}
      </button>
      {response && (
        <div style={{ marginTop: '2rem', background: '#f9f9f9', padding: '1rem' }}>
          <h3>Suggestions:</h3>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
};

export default SuggestionPage;
