import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Videocam as VideocamIcon,
  People as PeopleIcon,
  Warning as WarningIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  Videocam as CameraIcon,
} from '@mui/icons-material';
import io from 'socket.io-client';
import LiveFeed from './LiveFeed';
import Statistics from './Statistics';
import StudentManagement from './StudentManagement';
import DetectionLogs from './DetectionLogs';
import CameraControl from './CameraControl';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
const socket = io('http://localhost:5000');

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index} style={{ width: '100%' }}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

function Dashboard() {
  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({
    total_students: 0,
    total_detections: 0,
    student_detections: 0,
    intruder_detections: 0,
    today_students: 0,
    today_intruders: 0,
  });
  const [students, setStudents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [newAlerts, setNewAlerts] = useState(0);

  useEffect(() => {
    fetchStats();
    fetchStudents();
    fetchLogs();

    // Socket.IO real-time updates
    socket.on('connect', () => {
      console.log('Connected to server');
    });

    socket.on('new_detection', (detection) => {
      console.log('New detection:', detection);
      setLogs((prevLogs) => [detection, ...prevLogs]);
      fetchStats();
      
      if (detection.type === 'intruder') {
        setNewAlerts((prev) => prev + 1);
        // Play alert sound or show notification
        showNotification('Intruder Detected!', detection.name);
      }
    });

    return () => {
      socket.off('connect');
      socket.off('new_detection');
    };
  }, []);

  const showNotification = (title, body) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/students`);
      setStudents(response.data.students);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await axios.get(`${API_URL}/logs?limit=50`);
      setLogs(response.data.logs);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    if (newValue === 3) {
      setNewAlerts(0); // Reset alerts when viewing logs
    }
  };

  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#0a0a0a' }}>
      <AppBar position="static" sx={{ 
        background: 'linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <Toolbar>
          <VideocamIcon sx={{ mr: 2, fontSize: 32 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Camera Surveillance System
          </Typography>
          <IconButton color="inherit" onClick={() => setActiveTab(3)}>
            <Badge badgeContent={newAlerts} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Paper sx={{ 
          width: '100%', 
          mb: 3,
          bgcolor: 'rgba(30, 30, 30, 0.8)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            centered
            sx={{
              '& .MuiTab-root': { color: '#999' },
              '& .Mui-selected': { color: '#fff' },
              '& .MuiTabs-indicator': { bgcolor: '#fff' }
            }}
          >
            <Tab icon={<AssessmentIcon />} label="Dashboard" />
            <Tab icon={<VideocamIcon />} label="Live Feed" />
            <Tab icon={<PeopleIcon />} label="Students" />
            <Tab
              icon={
                <Badge badgeContent={newAlerts} color="error">
                  <WarningIcon />
                </Badge>
              }
              label="Detection Logs"
            />
            <Tab icon={<CameraIcon />} label="Camera Control" />
          </Tabs>
        </Paper>

        <TabPanel value={activeTab} index={0}>
          <Statistics stats={stats} students={students} logs={logs} />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <LiveFeed />
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <StudentManagement
            students={students}
            onStudentAdded={fetchStudents}
            onStudentDeleted={fetchStudents}
          />
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          <DetectionLogs logs={logs} />
        </TabPanel>

        <TabPanel value={activeTab} index={4}>
          <CameraControl />
        </TabPanel>
      </Container>
    </Box>
  );
}

export default Dashboard;
