from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import cv2
import numpy as np
import os
import json
from datetime import datetime
import pickle
from pathlib import Path

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Configuration
UPLOAD_FOLDER = 'uploads/students'
DETECTION_IMAGES_FOLDER = 'uploads/detections'
ENCODINGS_FILE = 'face_data.pkl'
LOGS_FILE = 'detection_logs.json'
Path(UPLOAD_FOLDER).mkdir(parents=True, exist_ok=True)
Path(DETECTION_IMAGES_FOLDER).mkdir(parents=True, exist_ok=True)

# Load Haar Cascade for face detection
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Global variables
students_data = {}
student_faces = {}  # Store normalized face images for comparison
detection_logs = []
camera = None
face_recognizer = cv2.face.LBPHFaceRecognizer_create()
is_trained = False
label_map = {}  # Maps label indices to student IDs

# Load existing data
def load_student_data():
    global students_data, student_faces, is_trained
    if os.path.exists(ENCODINGS_FILE):
        with open(ENCODINGS_FILE, 'rb') as f:
            data = pickle.load(f)
            students_data = data.get('students', {})
            student_faces = data.get('faces', {})
            
            # Train recognizer if we have data
            if student_faces:
                train_recognizer()

def save_student_data():
    with open(ENCODINGS_FILE, 'wb') as f:
        pickle.dump({
            'students': students_data,
            'faces': student_faces
        }, f)

def load_logs():
    global detection_logs
    if os.path.exists(LOGS_FILE):
        with open(LOGS_FILE, 'r') as f:
            detection_logs = json.load(f)

def save_logs():
    with open(LOGS_FILE, 'w') as f:
        json.dump(detection_logs, f, indent=2)

def train_recognizer():
    global is_trained, label_map
    if not student_faces:
        is_trained = False
        return
    
    faces = []
    labels = []
    label_map = {}
    
    for idx, (student_id, face_data) in enumerate(student_faces.items()):
        faces.append(face_data)
        labels.append(idx)
        label_map[idx] = student_id
    
    if faces:
        face_recognizer.train(faces, np.array(labels))
        is_trained = True

# Initialize data
load_student_data()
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
        
        # Load image and detect face
        img = cv2.imread(image_path)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.3, 5)
        
        if len(faces) == 0:
            os.remove(image_path)
            return jsonify({'error': 'No face detected in image'}), 400
        
        # Get the first face and normalize it
        (x, y, w, h) = faces[0]
        face_roi = gray[y:y+h, x:x+w]
        face_roi = cv2.resize(face_roi, (100, 100))
        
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
        
        # Store face data
        student_faces[student_id] = face_roi
        
        # Retrain recognizer
        train_recognizer()
        
        # Save data
        save_student_data()
        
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
        
        # Remove image file
        if os.path.exists(students_data[student_id]['image_path']):
            os.remove(students_data[student_id]['image_path'])
        
        # Remove from data
        del students_data[student_id]
        if student_id in student_faces:
            del student_faces[student_id]
        
        # Retrain recognizer
        train_recognizer()
        
        # Save data
        save_student_data()
        
        return jsonify({'message': 'Student deleted successfully'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/logs', methods=['GET'])
def get_logs():
    limit = request.args.get('limit', type=int, default=100)
    detection_type = request.args.get('type')
    
    filtered_logs = detection_logs
    if detection_type:
        filtered_logs = [log for log in detection_logs if log['type'] == detection_type]
    
    return jsonify({'logs': filtered_logs[-limit:][::-1]})

@app.route('/api/detection_image/<path:filename>')
def get_detection_image(filename):
    """Serve detection snapshot images"""
    from flask import send_from_directory
    return send_from_directory(DETECTION_IMAGES_FOLDER, filename)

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
    global camera, is_trained
    
    # Try multiple camera backends for Windows
    camera = None
    backends = [
        (cv2.CAP_DSHOW, "DirectShow"),
        (cv2.CAP_MSMF, "Media Foundation"),
        (cv2.CAP_ANY, "Any Available")
    ]
    
    for backend, name in backends:
        print(f"Trying to open camera with {name} backend...")
        camera = cv2.VideoCapture(0, backend)
        if camera.isOpened():
            print(f"✓ Camera opened successfully with {name}!")
            break
        camera.release()
    
    if not camera or not camera.isOpened():
        print("✗ Could not open camera. Please check:")
        print("  1. Camera permissions in Windows Settings")
        print("  2. No other app is using the camera")
        print("  3. Camera drivers are installed")
        return
    
    frame_count = 0
    last_detection = {}
    detected_persons = set()  # Track who has been detected and saved
    
    while True:
        success, frame = camera.read()
        if not success:
            break
        
        frame_count += 1
        
        # Process every 3rd frame for performance
        if frame_count % 3 == 0:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)
            
            for (x, y, w, h) in faces:
                # Extract face ROI
                face_roi = gray[y:y+h, x:x+w]
                face_roi_resized = cv2.resize(face_roi, (100, 100))
                
                name = "Intruder"
                student_id = None
                confidence = 0
                
                # Try to recognize the face
                if is_trained and len(students_data) > 0:
                    label, conf = face_recognizer.predict(face_roi_resized)
                    
                    # Lower confidence = better match (conf is distance)
                    if conf < 100:  # Threshold for recognition
                        student_id = label_map.get(label)
                        if student_id:
                            name = students_data[student_id]['name']
                            confidence = max(0, 100 - conf)  # Convert distance to confidence
                
                # Draw rectangle and label
                color = (0, 255, 0) if student_id else (0, 0, 255)
                cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)
                
                # Draw label background
                label_text = f"{name} ({confidence:.1f}%)" if student_id else name
                cv2.rectangle(frame, (x, y-30), (x+w, y), color, cv2.FILLED)
                cv2.putText(frame, label_text, (x+5, y-10), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
                
                # Log detection (avoid duplicates within 5 seconds)
                current_time = datetime.now()
                detection_key = f"{name}_{student_id}"
                
                if detection_key not in last_detection or \
                   (current_time - last_detection[detection_key]).seconds > 5:
                    
                    # Save snapshot image only once per person
                    snapshot_filename = None
                    if detection_key not in detected_persons:
                        # Save the face snapshot
                        timestamp_str = current_time.strftime("%Y%m%d_%H%M%S")
                        person_type = "student" if student_id else "intruder"
                        safe_name = "".join(c if c.isalnum() else "_" for c in name)
                        filename = f"{person_type}_{safe_name}_{timestamp_str}.jpg"
                        snapshot_path = os.path.join(DETECTION_IMAGES_FOLDER, filename)
                        
                        # Save the cropped face
                        face_img = frame[y:y+h, x:x+w]
                        cv2.imwrite(snapshot_path, face_img)
                        detected_persons.add(detection_key)
                        snapshot_filename = filename  # Store just filename, not full path
                    
                    log_entry = {
                        'timestamp': current_time.isoformat(),
                        'type': 'student' if student_id else 'intruder',
                        'name': name,
                        'student_id': student_id,
                        'confidence': round(confidence, 2),
                        'snapshot': snapshot_filename
                    }
                    
                    detection_logs.append(log_entry)
                    save_logs()
                    last_detection[detection_key] = current_time
                    
                    # Send real-time update
                    socketio.emit('new_detection', log_entry)
        
        # Encode frame
        ret, buffer = cv2.imencode('.jpg', frame)
        frame = buffer.tobytes()
        
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')

@app.route('/api/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

# Camera Control API Endpoints
@app.route('/api/camera/status', methods=['GET'])
def get_camera_status():
    """Get current camera status"""
    global camera
    
    is_active = camera is not None and camera.isOpened()
    
    # Try to detect if camera is available
    is_available = False
    message = "Camera not detected"
    
    if is_active:
        is_available = True
        message = "Camera is active and running"
    else:
        # Try to open camera briefly to check availability
        test_camera = cv2.VideoCapture(0)
        if test_camera.isOpened():
            is_available = True
            message = "Camera detected but not active"
            test_camera.release()
        else:
            message = "Camera not available. Check permissions and connections."
    
    return jsonify({
        'isActive': is_active,
        'isAvailable': is_available,
        'message': message
    })

@app.route('/api/camera/start', methods=['POST'])
def start_camera():
    """Start the camera feed"""
    global camera
    
    try:
        if camera is not None and camera.isOpened():
            return jsonify({
                'isActive': True,
                'isAvailable': True,
                'message': 'Camera is already running'
            })
        
        camera = cv2.VideoCapture(0)
        if not camera.isOpened():
            camera = None
            return jsonify({
                'isActive': False,
                'isAvailable': False,
                'message': 'Failed to start camera. Check permissions.'
            }), 500
        
        return jsonify({
            'isActive': True,
            'isAvailable': True,
            'message': 'Camera started successfully'
        })
    except Exception as e:
        return jsonify({
            'isActive': False,
            'isAvailable': False,
            'message': f'Error starting camera: {str(e)}'
        }), 500

@app.route('/api/camera/stop', methods=['POST'])
def stop_camera():
    """Stop the camera feed"""
    global camera
    
    try:
        if camera is not None:
            camera.release()
            camera = None
        
        return jsonify({
            'isActive': False,
            'isAvailable': True,
            'message': 'Camera stopped successfully'
        })
    except Exception as e:
        return jsonify({
            'isActive': False,
            'isAvailable': False,
            'message': f'Error stopping camera: {str(e)}'
        }), 500

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connection_response', {'status': 'connected'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    print("=" * 60)
    print("AI Camera Surveillance System")
    print("=" * 60)
    print("Server running on: http://localhost:5000")
    print("Registered students:", len(students_data))
    print("Face recognizer trained:", is_trained)
    print("=" * 60)
    socketio.run(app, debug=True, host='0.0.0.0', port=5000)
