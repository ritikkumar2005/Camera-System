from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import cv2
import face_recognition
import numpy as np
import os
import json
from datetime import datetime
import base64
import pickle
from pathlib import Path

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Configuration
UPLOAD_FOLDER = 'uploads/students'
ENCODINGS_FILE = 'face_encodings.pkl'
LOGS_FILE = 'detection_logs.json'
Path(UPLOAD_FOLDER).mkdir(parents=True, exist_ok=True)

# Global variables
known_face_encodings = []
known_face_names = []
known_face_ids = []
students_data = {}
detection_logs = []
camera = None

# Load existing data
def load_face_encodings():
    global known_face_encodings, known_face_names, known_face_ids, students_data
    if os.path.exists(ENCODINGS_FILE):
        with open(ENCODINGS_FILE, 'rb') as f:
            data = pickle.load(f)
            known_face_encodings = data.get('encodings', [])
            known_face_names = data.get('names', [])
            known_face_ids = data.get('ids', [])
            students_data = data.get('students', {})

def save_face_encodings():
    with open(ENCODINGS_FILE, 'wb') as f:
        pickle.dump({
            'encodings': known_face_encodings,
            'names': known_face_names,
            'ids': known_face_ids,
            'students': students_data
        }, f)

def load_logs():
    global detection_logs
    if os.path.exists(LOGS_FILE):
        with open(LOGS_FILE, 'r') as f:
            detection_logs = json.load(f)

def save_logs():
    with open(LOGS_FILE, 'w') as f:
        json.dump(detection_logs, f, indent=2)

# Initialize data
load_face_encodings()
load_logs()

# API Routes
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'Server is running'})

@app.route('/api/students', methods=['GET'])
def get_students():
    students_list = []
    for student_id, data in students_data.items():
        students_list.append({
            'id': student_id,
            'name': data['name'],
            'roll_number': data['roll_number'],
            'department': data['department'],
            'year': data['year'],
            'email': data['email'],
            'phone': data['phone'],
            'registered_date': data['registered_date'],
            'image_path': data['image_path']
        })
    return jsonify({'students': students_list})

@app.route('/api/students', methods=['POST'])
def add_student():
    try:
        data = request.form
        image = request.files.get('image')
        
        if not image:
            return jsonify({'error': 'No image provided'}), 400
        
        # Generate unique student ID
        student_id = f"STU{len(students_data) + 1:04d}"
        
        # Save image
        image_filename = f"{student_id}_{data['roll_number']}.jpg"
        image_path = os.path.join(UPLOAD_FOLDER, image_filename)
        image.save(image_path)
        
        # Load image and get face encoding
        face_image = face_recognition.load_image_file(image_path)
        face_encodings = face_recognition.face_encodings(face_image)
        
        if len(face_encodings) == 0:
            os.remove(image_path)
            return jsonify({'error': 'No face detected in image'}), 400
        
        # Store student data
        students_data[student_id] = {
            'name': data['name'],
            'roll_number': data['roll_number'],
            'department': data['department'],
            'year': data['year'],
            'email': data['email'],
            'phone': data['phone'],
            'registered_date': datetime.now().isoformat(),
            'image_path': image_path
        }
        
        # Add face encoding
        known_face_encodings.append(face_encodings[0])
        known_face_names.append(data['name'])
        known_face_ids.append(student_id)
        
        # Save data
        save_face_encodings()
        
        return jsonify({
            'message': 'Student added successfully',
            'student_id': student_id
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    try:
        if student_id not in students_data:
            return jsonify({'error': 'Student not found'}), 404
        
        # Find index
        idx = known_face_ids.index(student_id)
        
        # Remove image file
        if os.path.exists(students_data[student_id]['image_path']):
            os.remove(students_data[student_id]['image_path'])
        
        # Remove from lists
        del known_face_encodings[idx]
        del known_face_names[idx]
        del known_face_ids[idx]
        del students_data[student_id]
        
        # Save data
        save_face_encodings()
        
        return jsonify({'message': 'Student deleted successfully'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/logs', methods=['GET'])
def get_logs():
    # Get query parameters
    limit = request.args.get('limit', type=int, default=100)
    detection_type = request.args.get('type')  # 'student' or 'intruder'
    
    filtered_logs = detection_logs
    if detection_type:
        filtered_logs = [log for log in detection_logs if log['type'] == detection_type]
    
    return jsonify({'logs': filtered_logs[-limit:][::-1]})

@app.route('/api/stats', methods=['GET'])
def get_stats():
    total_students = len(students_data)
    total_detections = len(detection_logs)
    
    student_detections = sum(1 for log in detection_logs if log['type'] == 'student')
    intruder_detections = sum(1 for log in detection_logs if log['type'] == 'intruder')
    
    # Today's stats
    today = datetime.now().date().isoformat()
    today_detections = [log for log in detection_logs if log['timestamp'].startswith(today)]
    today_students = sum(1 for log in today_detections if log['type'] == 'student')
    today_intruders = sum(1 for log in today_detections if log['type'] == 'intruder')
    
    return jsonify({
        'total_students': total_students,
        'total_detections': total_detections,
        'student_detections': student_detections,
        'intruder_detections': intruder_detections,
        'today_students': today_students,
        'today_intruders': today_intruders
    })

# Camera detection function
def generate_frames():
    global camera
    camera = cv2.VideoCapture(0)
    
    face_locations = []
    face_encodings = []
    face_names = []
    process_this_frame = True
    
    while True:
        success, frame = camera.read()
        if not success:
            break
        
        # Resize frame for faster processing
        small_frame = cv2.resize(frame, (0, 0), fx=0.25, fy=0.25)
        rgb_small_frame = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)
        
        # Only process every other frame
        if process_this_frame:
            face_locations = face_recognition.face_locations(rgb_small_frame)
            face_encodings = face_recognition.face_encodings(rgb_small_frame, face_locations)
            
            face_names = []
            for face_encoding in face_encodings:
                matches = face_recognition.compare_faces(known_face_encodings, face_encoding)
                name = "Intruder"
                student_id = None
                confidence = 0
                
                if len(known_face_encodings) > 0:
                    face_distances = face_recognition.face_distance(known_face_encodings, face_encoding)
                    best_match_index = np.argmin(face_distances)
                    
                    if matches[best_match_index]:
                        name = known_face_names[best_match_index]
                        student_id = known_face_ids[best_match_index]
                        confidence = (1 - face_distances[best_match_index]) * 100
                
                face_names.append((name, student_id, confidence))
                
                # Log detection
                log_entry = {
                    'timestamp': datetime.now().isoformat(),
                    'type': 'student' if student_id else 'intruder',
                    'name': name,
                    'student_id': student_id,
                    'confidence': round(confidence, 2)
                }
                
                # Add to logs if not duplicate recent entry
                if not detection_logs or detection_logs[-1]['timestamp'][:16] != log_entry['timestamp'][:16] or detection_logs[-1]['name'] != name:
                    detection_logs.append(log_entry)
                    save_logs()
                    
                    # Send real-time update via WebSocket
                    socketio.emit('new_detection', log_entry)
        
        process_this_frame = not process_this_frame
        
        # Draw rectangles and labels
        for (top, right, bottom, left), (name, student_id, confidence) in zip(face_locations, face_names):
            # Scale back up face locations
            top *= 4
            right *= 4
            bottom *= 4
            left *= 4
            
            # Draw rectangle
            color = (0, 255, 0) if student_id else (0, 0, 255)
            cv2.rectangle(frame, (left, top), (right, bottom), color, 2)
            
            # Draw label
            cv2.rectangle(frame, (left, bottom - 35), (right, bottom), color, cv2.FILLED)
            font = cv2.FONT_HERSHEY_DUPLEX
            label = f"{name} ({confidence:.1f}%)" if student_id else name
            cv2.putText(frame, label, (left + 6, bottom - 6), font, 0.6, (255, 255, 255), 1)
        
        # Encode frame as JPEG
        ret, buffer = cv2.imencode('.jpg', frame)
        frame = buffer.tobytes()
        
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route('/api/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connection_response', {'status': 'connected'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    print("Starting AI Camera Surveillance System...")
    print("Server running on http://localhost:5000")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
