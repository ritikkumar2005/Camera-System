import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Paper,
  Chip,
  Alert,
  Switch,
  FormControlLabel,
  Slider,
  Divider,
} from '@mui/material';
import {
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function CameraControl() {
  const [cameraStatus, setCameraStatus] = useState({
    isActive: false,
    isAvailable: false,
    message: 'Checking camera status...',
  });
  const [settings, setSettings] = useState({
    autoStart: true,
    detectInterval: 3,
    confidenceThreshold: 50,
  });

  useEffect(() => {
    checkCameraStatus();
  }, []);

  const checkCameraStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/camera/status`);
      setCameraStatus(response.data);
    } catch (error) {
      setCameraStatus({
        isActive: false,
        isAvailable: false,
        message: 'Failed to connect to backend',
      });
    }
  };

  const handleStartCamera = async () => {
    try {
      const response = await axios.post(`${API_URL}/camera/start`);
      setCameraStatus(response.data);
    } catch (error) {
      alert('Failed to start camera: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleStopCamera = async () => {
    try {
      const response = await axios.post(`${API_URL}/camera/stop`);
      setCameraStatus(response.data);
    } catch (error) {
      alert('Failed to stop camera: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleSettingChange = (setting, value) => {
    setSettings({ ...settings, [setting]: value });
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Camera Status Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            bgcolor: 'rgba(30, 30, 30, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SettingsIcon sx={{ mr: 1, fontSize: 28, color: '#fff' }} />
                <Typography variant="h5" fontWeight="bold" color="#fff">
                  Camera Status
                </Typography>
              </Box>

              <Paper
                sx={{
                  p: 3,
                  bgcolor: cameraStatus.isActive ? 'rgba(100, 100, 100, 0.8)' : 'rgba(80, 80, 80, 0.6)',
                  color: 'white',
                  textAlign: 'center',
                  mb: 2,
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)'
                }}
              >
                {cameraStatus.isActive ? (
                  <VideocamIcon sx={{ fontSize: 64, mb: 1 }} />
                ) : (
                  <VideocamOffIcon sx={{ fontSize: 64, mb: 1 }} />
                )}
                <Typography variant="h6" fontWeight="bold">
                  {cameraStatus.isActive ? 'CAMERA ACTIVE' : 'CAMERA OFFLINE'}
                </Typography>
                <Chip
                  label={cameraStatus.isActive ? 'LIVE' : 'STOPPED'}
                  color={cameraStatus.isActive ? 'success' : 'error'}
                  sx={{ mt: 1 }}
                />
              </Paper>

              <Alert
                severity={cameraStatus.isAvailable ? 'success' : 'warning'}
                icon={cameraStatus.isAvailable ? <CheckCircleIcon /> : <ErrorIcon />}
                sx={{ mb: 2 }}
              >
                <Typography variant="body2">
                  <strong>Status:</strong> {cameraStatus.message}
                </Typography>
              </Alert>

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="success"
                    startIcon={<VideocamIcon />}
                    onClick={handleStartCamera}
                    disabled={cameraStatus.isActive}
                  >
                    Start Camera
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="error"
                    startIcon={<VideocamOffIcon />}
                    onClick={handleStopCamera}
                    disabled={!cameraStatus.isActive}
                  >
                    Stop Camera
                  </Button>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={checkCameraStatus}
                    sx={{
                      borderColor: 'rgba(255, 255, 255, 0.2)',
                      color: '#fff',
                      '&:hover': {
                        borderColor: 'rgba(255, 255, 255, 0.4)',
                        bgcolor: 'rgba(255, 255, 255, 0.05)'
                      }
                    }}
                  >
                    Refresh Status
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Camera Settings Card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ 
            bgcolor: 'rgba(30, 30, 30, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SettingsIcon sx={{ mr: 1, fontSize: 28, color: '#fff' }} />
                <Typography variant="h5" fontWeight="bold" color="#fff">
                  Camera Settings
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={settings.autoStart}
                      onChange={(e) => handleSettingChange('autoStart', e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: '#888',
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#666',
                        },
                      }}
                    />
                  }
                  label="Auto-start camera on page load"
                  sx={{ color: '#ccc' }}
                />
              </Box>

              <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom color="#ccc">
                  Detection Interval: Every {settings.detectInterval} frames
                </Typography>
                <Slider
                  value={settings.detectInterval}
                  onChange={(e, value) => handleSettingChange('detectInterval', value)}
                  min={1}
                  max={10}
                  marks
                  valueLabelDisplay="auto"
                  sx={{
                    color: '#888',
                    '& .MuiSlider-thumb': {
                      backgroundColor: '#999',
                    },
                    '& .MuiSlider-track': {
                      backgroundColor: '#777',
                    },
                    '& .MuiSlider-rail': {
                      backgroundColor: '#444',
                    },
                  }}
                />
                <Typography variant="caption" color="rgba(255, 255, 255, 0.5)">
                  Lower values = more accurate but slower. Higher values = faster but may miss faces.
                </Typography>
              </Box>

              <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.1)' }} />

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom color="#ccc">
                  Confidence Threshold: {settings.confidenceThreshold}%
                </Typography>
                <Slider
                  value={settings.confidenceThreshold}
                  onChange={(e, value) => handleSettingChange('confidenceThreshold', value)}
                  min={0}
                  max={100}
                  valueLabelDisplay="auto"
                  sx={{
                    color: '#888',
                    '& .MuiSlider-thumb': {
                      backgroundColor: '#999',
                    },
                    '& .MuiSlider-track': {
                      backgroundColor: '#777',
                    },
                    '& .MuiSlider-rail': {
                      backgroundColor: '#444',
                    },
                  }}
                />
                <Typography variant="caption" color="rgba(255, 255, 255, 0.5)">
                  Minimum confidence required to identify a student. Lower = more lenient.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Troubleshooting Guide */}
        <Grid item xs={12}>
          <Card sx={{ 
            bgcolor: 'rgba(30, 30, 30, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff'
          }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom color="#fff">
                📋 Camera Troubleshooting Guide
              </Typography>
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} md={4}>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(50, 50, 50, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff'
                  }}>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      ✅ Check Permissions
                    </Typography>
                    <Typography variant="body2">
                      1. Open Windows Settings<br />
                      2. Go to Privacy & Security → Camera<br />
                      3. Enable "Let desktop apps access your camera"
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(50, 50, 50, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff'
                  }}>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      🔒 Close Other Apps
                    </Typography>
                    <Typography variant="body2">
                      Make sure these apps are closed:<br />
                      • Microsoft Teams<br />
                      • Zoom / Skype<br />
                      • Windows Camera app<br />
                      • Discord (if using video)
                    </Typography>
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'rgba(50, 50, 50, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#fff'
                  }}>
                    <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                      🔧 Check Device Manager
                    </Typography>
                    <Typography variant="body2">
                      1. Press Windows + X<br />
                      2. Open Device Manager<br />
                      3. Check "Cameras" or "Imaging devices"<br />
                      4. Ensure camera is enabled
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default CameraControl;
