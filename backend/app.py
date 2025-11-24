from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import pandas as pd
import os

app = Flask(__name__)
CORS(app)

# Initialize or load the prediction model
def initialize_model():
    # Sample training data based on student study habits and performance
    # Features: [study_hours, attendance, assignments_completed, practice_tests, sleep_hours]
    # Target: performance_score (0-100)
    
    np.random.seed(42)
    n_samples = 1000
    
    # Generate synthetic training data
    study_hours = np.random.normal(15, 5, n_samples).clip(5, 30)
    attendance = np.random.normal(85, 10, n_samples).clip(60, 100)
    assignments_completed = np.random.normal(80, 15, n_samples).clip(50, 100)
    practice_tests = np.random.normal(3, 1, n_samples).clip(1, 5)
    sleep_hours = np.random.normal(7, 1, n_samples).clip(5, 10)
    
    # Calculate performance score with some randomness
    performance_score = (
        study_hours * 1.5 +
        attendance * 0.4 +
        assignments_completed * 0.3 +
        practice_tests * 3 +
        sleep_hours * 2 +
        np.random.normal(0, 5, n_samples)
    ).clip(50, 100)
    
    X = np.column_stack([study_hours, attendance, assignments_completed, practice_tests, sleep_hours])
    y = performance_score
    
    # Train model
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    # Create scaler
    scaler = StandardScaler()
    scaler.fit(X)
    
    return model, scaler

# Initialize model and scaler
model, scaler = initialize_model()

@app.route('/')
def home():
    return jsonify({"message": "Student Performance Predictor API is running!"})

@app.route('/api/predict', methods=['POST'])
def predict_performance():
    try:
        data = request.json
        
        # Validate input
        required_fields = ['study_hours', 'attendance', 'assignments_completed', 'practice_tests', 'sleep_hours']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing field: {field}'}), 400
            
            value = data[field]
            if not isinstance(value, (int, float)) or value < 0:
                return jsonify({'error': f'Invalid value for {field}'}), 400

        # Extract features
        features = np.array([[
            data['study_hours'],
            data['attendance'],
            data['assignments_completed'],
            data['practice_tests'],
            data['sleep_hours']
        ]])
        
        # Scale features
        features_scaled = scaler.transform(features)
        
        # Make prediction
        prediction = model.predict(features_scaled)[0]
        prediction = max(50, min(100, prediction))  # Ensure within reasonable range
        
        # Calculate performance level and recommendations
        performance_level, color, recommendations = get_performance_analysis(prediction, data)
        
        return jsonify({
            'predicted_score': round(prediction, 1),
            'performance_level': performance_level,
            'color': color,
            'recommendations': recommendations,
            'input_analysis': analyze_inputs(data)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def get_performance_analysis(score, inputs):
    if score >= 90:
        level = "Excellent"
        color = "#10b981"
        recs = [
            "Maintain your current study routine",
            "Consider mentoring other students",
            "Explore advanced topics in your field"
        ]
    elif score >= 80:
        level = "Very Good"
        color = "#3b82f6"
        recs = [
            "Focus on consistent practice",
            "Review challenging topics regularly",
            "Increase practice test frequency"
        ]
    elif score >= 70:
        level = "Good"
        color = "#f59e0b"
        recs = [
            "Increase study hours by 2-3 per week",
            "Improve assignment completion rate",
            "Focus on attendance consistency"
        ]
    elif score >= 60:
        level = "Needs Improvement"
        color = "#ef4444"
        recs = [
            "Develop a structured study schedule",
            "Aim for perfect attendance",
            "Complete all assignments on time",
            "Consider seeking academic support"
        ]
    else:
        level = "At Risk"
        color = "#dc2626"
        recs = [
            "Create a detailed study plan with academic advisor",
            "Focus on improving attendance immediately",
            "Complete all pending assignments",
            "Seek tutoring or academic support services"
        ]
    
    # Add specific recommendations based on inputs
    if inputs['study_hours'] < 10:
        recs.append("Aim for at least 15-20 study hours per week")
    if inputs['attendance'] < 80:
        recs.append("Improve attendance to above 85%")
    if inputs['sleep_hours'] < 6:
        recs.append("Ensure 7-8 hours of sleep for better retention")
    
    return level, color, recs

def analyze_inputs(inputs):
    analysis = []
    
    if inputs['study_hours'] >= 20:
        analysis.append("Your study hours are excellent")
    elif inputs['study_hours'] >= 15:
        analysis.append("Study hours are good, consider slight increase")
    else:
        analysis.append("Study hours need significant improvement")
    
    if inputs['attendance'] >= 90:
        analysis.append("Excellent attendance record")
    elif inputs['attendance'] >= 80:
        analysis.append("Good attendance, aim for consistency")
    else:
        analysis.append("Attendance needs immediate improvement")
    
    if inputs['sleep_hours'] >= 7:
        analysis.append("Good sleep habits support learning")
    else:
        analysis.append("Insufficient sleep may affect performance")
    
    return analysis

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "model_loaded": True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)