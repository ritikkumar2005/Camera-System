# 🎥 AI Camera Surveillance System

A comprehensive AI-powered camera surveillance system with face detection and recognition capabilities, designed specifically for college security management. The system can automatically identify registered students and flag unknown individuals as intruders.

## ✨ Features

### 🔐 Security Features
- **Real-time Face Detection & Recognition** - Instantly identifies faces using advanced AI algorithms
- **Student vs Intruder Detection** - Automatically distinguishes between registered students and unknown persons
- **Live Camera Feed** - Real-time video streaming with face detection overlays
- **Instant Alerts** - Browser notifications for intruder detection
- **Detection Logging** - Comprehensive logs of all detections with timestamps

### 👨‍🎓 Student Management
- **Easy Registration** - Simple interface to register new students with photos
- **Student Database** - Complete student information management
- **Face Encoding Storage** - Secure storage of facial recognition data
- **Bulk Student View** - Table view of all registered students
- **Quick Delete** - Remove students from the system instantly

### 📊 Admin Dashboard
- **Beautiful UI** - Modern, gradient-based design with dark theme
- **Real-time Statistics** - Live updates of detections and activity
- **Interactive Charts** - Visual representation of data using Recharts
- **Weekly Trends** - Line charts showing detection patterns
- **Department Analytics** - Bar charts for student distribution
- **Detection Distribution** - Pie charts for student vs intruder ratio
- **Multiple Tabs** - Organized interface with Dashboard, Live Feed, Students, and Logs

### 🔔 Real-time Updates
- **WebSocket Integration** - Instant updates without page refresh
- **Live Notifications** - Alert badges for new intruder detections
- **Auto-updating Stats** - Statistics refresh automatically

## 🛠️ Technology Stack

### Backend
- **Python 3.8+** - Core programming language
- **Flask** - Web framework
- **Flask-SocketIO** - Real-time WebSocket communication
- **OpenCV** - Computer vision and camera handling
- **face_recognition** - Face detection and recognition library
- **NumPy** - Numerical computations

### Frontend
- **React 18** - UI framework
- **Material-UI (MUI)** - Component library
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Router** - Navigation

## 📋 Prerequisites

Before installation, ensure you have:

- **Python 3.8 or higher**
- **Node.js 14 or higher**
- **npm or yarn**
- **Webcam/Camera** connected to your system
- **Git** (optional, for cloning)

## 🚀 Installation Guide

### Step 1: Clone or Download the Project

```bash
cd c:\Users\iamth\Desktop\camera
```

### Step 2: Backend Setup

1. Navigate to the backend folder:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# On Windows
.\venv\Scripts\activate
```

4. Install Python dependencies:
```bash
pip install -r requirements.txt
```

**Note:** Installing `face_recognition` may take some time and requires:
- **CMake** - Download from https://cmake.org/download/
- **dlib** - Will be installed automatically with face_recognition
- **Visual Studio Build Tools** (Windows) - Download from https://visualstudio.microsoft.com/downloads/

If you encounter issues with `face_recognition`, try:
```bash
pip install cmake
pip install dlib
pip install face_recognition
```

### Step 3: Frontend Setup

1. Open a new terminal and navigate to the frontend folder:
```bash
cd c:\Users\iamth\Desktop\camera\frontend
```

2. Install Node.js dependencies:
```bash
npm install
```

## 🎮 Running the Application

### Start the Backend Server

1. Navigate to backend folder (if not already there):
```bash
cd c:\Users\iamth\Desktop\camera\backend
```

2. Activate virtual environment (if not already activated):
```bash
.\venv\Scripts\activate
```

3. Start the Flask server:
```bash
python app.py
```

The backend server will start at: **http://localhost:5000**

### Start the Frontend Application

1. Open a new terminal and navigate to frontend folder:
```bash
cd c:\Users\iamth\Desktop\camera\frontend
```

2. Start the React development server:
```bash
npm start
```

The frontend will automatically open in your browser at: **http://localhost:3000**

## 📖 How to Use

### 1. **Dashboard Overview**
- View real-time statistics
- Monitor today's activity
- See detection trends and charts
- Get instant alerts for intruders

### 2. **Live Camera Feed**
- Click on "Live Feed" tab
- The camera will automatically start
- Green boxes indicate **registered students**
- Red boxes indicate **intruders/unknown persons**
- Names and confidence scores are displayed

### 3. **Register Students**
- Go to "Students" tab
- Click "Add New Student" button
- Fill in student details:
  - Full Name (required)
  - Roll Number (required)
  - Department (required)
  - Year
  - Email
  - Phone
- Upload a clear photo of the student's face
- Click "Add Student"

**Tips for best face recognition:**
- Use clear, well-lit photos
- Face should be clearly visible
- Front-facing photos work best
- Avoid sunglasses or masks

### 4. **View Detection Logs**
- Click on "Detection Logs" tab
- See all detection history
- Filter by type (Students/Intruders)
- Search by name
- View timestamps and confidence scores

### 5. **Manage Students**
- View all registered students in a table
- See student details (department, year, contact info)
- Delete students if needed

## 🎯 Features Breakdown

### Real-time Face Detection
The system processes camera feed in real-time:
- Detects faces in the frame
- Compares with registered students
- Displays confidence scores
- Logs all detections automatically

### Intruder Alert System
When an unknown person is detected:
- Red box appears around their face
- Labeled as "Intruder"
- Logged in the detection logs
- Browser notification sent (if enabled)
- Alert badge updated in the header

### Student Recognition
When a registered student is detected:
- Green box appears around their face
- Student name displayed
- Confidence percentage shown
- Logged with student ID
- Statistics updated

## 🔧 Configuration

### Backend Configuration
Edit `backend/app.py` to customize:

```python
# Port configuration
port=5000

# Camera source (0 for default webcam, 1 for external camera)
camera = cv2.VideoCapture(0)

# Face detection settings
process_this_frame = True  # Process every frame (True) or alternate frames (False)
```

### Frontend Configuration
Edit `frontend/src/components/Dashboard.js` to change:

```javascript
// API URL
const API_URL = 'http://localhost:5000/api';

// WebSocket URL
const socket = io('http://localhost:5000');
```

## 📁 Project Structure

```
camera/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── requirements.txt       # Python dependencies
│   ├── face_encodings.pkl     # Stored face data (auto-generated)
│   ├── detection_logs.json    # Detection history (auto-generated)
│   └── uploads/
│       └── students/          # Student photos (auto-generated)
│
├── frontend/
│   ├── public/
│   │   └── index.html         # HTML template
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js          # Main dashboard component
│   │   │   ├── LiveFeed.js          # Camera feed component
│   │   │   ├── Statistics.js        # Stats and charts component
│   │   │   ├── StudentManagement.js # Student CRUD component
│   │   │   └── DetectionLogs.js     # Logs display component
│   │   ├── App.js             # Main App component
│   │   ├── index.js           # Entry point
│   │   └── index.css          # Global styles
│   ├── package.json           # Node dependencies
│   └── README.md
│
└── README.md                  # This file
```

## 🔒 Security Considerations

1. **Data Privacy**: Student photos and data are stored locally
2. **Access Control**: Consider adding authentication for production use
3. **Network Security**: Use HTTPS in production environments
4. **Face Data**: Face encodings are stored securely in pickle format

## 🐛 Troubleshooting

### Camera Not Working
- Ensure webcam is connected and not used by another application
- Check camera permissions in your browser/OS
- Try changing camera index in `app.py`: `cv2.VideoCapture(1)`

### Face Not Detected
- Ensure good lighting
- Face should be clearly visible and front-facing
- Try moving closer to the camera
- Check if photo quality is good

### Installation Issues (face_recognition)
- Install CMake first: `pip install cmake`
- Install Visual Studio Build Tools (Windows)
- Try installing dlib separately: `pip install dlib`

### Port Already in Use
- Change port in `backend/app.py`: `port=5001`
- Update API_URL in `frontend/src/components/Dashboard.js`

### WebSocket Connection Failed
- Ensure backend is running
- Check CORS settings
- Verify URLs in frontend match backend port

## 🌟 Advanced Features (Future Enhancements)

- Multiple camera support
- Email/SMS alerts for intruders
- Attendance tracking system
- Export logs to CSV/PDF
- Advanced analytics dashboard
- Mobile app integration
- Cloud storage for photos
- User authentication and roles
- Custom alert rules
- Integration with security systems

## 📝 Notes for College Deployment

1. **Network Setup**: Ensure both systems are on the same network
2. **Camera Placement**: Install cameras at entry points, corridors, and common areas
3. **Testing**: Test with a small group before full deployment
4. **Training**: Train security staff on using the admin panel
5. **Backup**: Regularly backup student data and logs
6. **Maintenance**: Monitor system performance and update regularly

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the console/terminal for error messages
3. Ensure all dependencies are properly installed
4. Verify camera permissions and connections

## 📄 License

This project is for educational and security purposes. Ensure compliance with local privacy laws when deploying in a college environment.

---

## 🚀 Quick Start Commands

**Backend:**
```bash
cd backend
.\venv\Scripts\activate
python app.py
```

**Frontend:**
```bash
cd frontend
npm start
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

**Built with ❤️ for College Security**

Happy Monitoring! 🎓🔒
