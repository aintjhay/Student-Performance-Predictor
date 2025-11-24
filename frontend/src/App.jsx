import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [formData, setFormData] = useState({
    study_hours: '',
    attendance: '',
    assignments_completed: '',
    practice_tests: '',
    sleep_hours: ''
  });
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const { study_hours, attendance, assignments_completed, practice_tests, sleep_hours } = formData;
    
    if (!study_hours || !attendance || !assignments_completed || !practice_tests || !sleep_hours) {
      setError('All fields are required');
      return false;
    }

    if (study_hours < 5 || study_hours > 30) {
      setError('Study hours should be between 5 and 30');
      return false;
    }

    if (attendance < 0 || attendance > 100) {
      setError('Attendance should be between 0 and 100');
      return false;
    }

    if (assignments_completed < 0 || assignments_completed > 100) {
      setError('Assignments completed should be between 0 and 100');
      return false;
    }

    if (practice_tests < 0 || practice_tests > 10) {
      setError('Practice tests should be between 0 and 10');
      return false;
    }

    if (sleep_hours < 4 || sleep_hours > 12) {
      setError('Sleep hours should be between 4 and 12');
      return false;
    }

    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_URL}/predict`, {
        study_hours: parseFloat(formData.study_hours),
        attendance: parseFloat(formData.attendance),
        assignments_completed: parseFloat(formData.assignments_completed),
        practice_tests: parseFloat(formData.practice_tests),
        sleep_hours: parseFloat(formData.sleep_hours)
      });

      setPrediction(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get prediction');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      study_hours: '',
      attendance: '',
      assignments_completed: '',
      practice_tests: '',
      sleep_hours: ''
    });
    setPrediction(null);
    setError('');
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="container">
          <h1>Student Performance Predictor</h1>
          <p>Analyze your study habits and predict academic performance</p>
        </div>
      </header>

      <main className="main">
        <div className="container">
          {/* Prediction Form */}
          <div className="form-section">
            <div className="card">
              <div className="card-header">
                <h2>Enter Your Study Data</h2>
                <p>Provide your current academic habits for analysis</p>
              </div>
              
              <form onSubmit={handleSubmit} className="prediction-form">
                {error && <div className="error-message">{error}</div>}
                
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="study_hours">
                      📚 Weekly Study Hours
                    </label>
                    <input
                      type="number"
                      id="study_hours"
                      name="study_hours"
                      value={formData.study_hours}
                      onChange={handleInputChange}
                      min="5"
                      max="30"
                      step="0.5"
                      placeholder="e.g., 15"
                      required
                    />
                    <span className="helper-text">Hours per week (5-30)</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="attendance">
                      🎯 Class Attendance (%)
                    </label>
                    <input
                      type="number"
                      id="attendance"
                      name="attendance"
                      value={formData.attendance}
                      onChange={handleInputChange}
                      min="0"
                      max="100"
                      placeholder="e.g., 85"
                      required
                    />
                    <span className="helper-text">Percentage (0-100)</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="assignments_completed">
                      📝 Assignments Completed (%)
                    </label>
                    <input
                      type="number"
                      id="assignments_completed"
                      name="assignments_completed"
                      value={formData.assignments_completed}
                      onChange={handleInputChange}
                      min="0"
                      max="100"
                      placeholder="e.g., 90"
                      required
                    />
                    <span className="helper-text">Percentage (0-100)</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="practice_tests">
                      🧪 Practice Tests Taken
                    </label>
                    <input
                      type="number"
                      id="practice_tests"
                      name="practice_tests"
                      value={formData.practice_tests}
                      onChange={handleInputChange}
                      min="0"
                      max="10"
                      placeholder="e.g., 3"
                      required
                    />
                    <span className="helper-text">Number of tests (0-10)</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="sleep_hours">
                      😴 Daily Sleep Hours
                    </label>
                    <input
                      type="number"
                      id="sleep_hours"
                      name="sleep_hours"
                      value={formData.sleep_hours}
                      onChange={handleInputChange}
                      min="4"
                      max="12"
                      step="0.5"
                      placeholder="e.g., 7.5"
                      required
                    />
                    <span className="helper-text">Hours per night (4-12)</span>
                  </div>
                </div>

                <div className="form-actions">
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? '🔮 Analyzing...' : '📊 Predict Performance'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={resetForm}
                  >
                    🔄 Reset
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Prediction Results */}
          {prediction && (
            <div className="results-section">
              <div className="card">
                <div className="card-header">
                  <h2>Performance Analysis</h2>
                </div>
                
                <div className="prediction-results">
                  {/* Score Display */}
                  <div className="score-display" style={{ borderColor: prediction.color }}>
                    <div className="score-circle">
                      <div 
                        className="score-value" 
                        style={{ color: prediction.color }}
                      >
                        {prediction.predicted_score}
                      </div>
                      <div className="score-label">Predicted Score</div>
                    </div>
                    <div className="performance-level" style={{ color: prediction.color }}>
                      {prediction.performance_level}
                    </div>
                  </div>

                  {/* Input Analysis */}
                  <div className="analysis-section">
                    <h3>📈 Input Analysis</h3>
                    <ul className="analysis-list">
                      {prediction.input_analysis.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Recommendations */}
                  <div className="recommendations-section">
                    <h3>💡 Improvement Recommendations</h3>
                    <ul className="recommendations-list">
                      {prediction.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
        </div>
      </footer>
    </div>
  );
}

export default App;