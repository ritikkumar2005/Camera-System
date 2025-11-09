import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Paper,
  Alert,
} from '@mui/material';
import {
  FiberManualRecord as RecordIcon,
  Videocam as VideocamIcon,
} from '@mui/icons-material';

function LiveFeed() {
  const [isLive, setIsLive] = useState(true);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card sx={{ 
          bgcolor: 'rgba(30, 30, 30, 0.8)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#fff'
        }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <VideocamIcon sx={{ mr: 1, fontSize: 28, color: '#fff' }} />
                <Typography variant="h5" fontWeight="bold" color="#fff">
                  Live Camera Feed
                </Typography>
              </Box>
              <Chip
                icon={<RecordIcon />}
                label={isLive ? 'LIVE' : 'OFFLINE'}
                color={isLive ? 'error' : 'default'}
                sx={{ 
                  fontWeight: 'bold',
                  bgcolor: isLive ? 'transparent' : 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              />
            </Box>

            <Paper
              sx={{
                bgcolor: '#000',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden',
                borderRadius: 2,
                minHeight: '500px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <img
                src="http://localhost:5000/api/video_feed"
                alt="Live Camera Feed"
                style={{
                  width: '100%',
                  height: 'auto',
                  maxHeight: '600px',
                  objectFit: 'contain',
                }}
                onError={() => setIsLive(false)}
                onLoad={() => setIsLive(true)}
              />
            </Paper>

            <Box sx={{ mt: 2 }}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Face Detection Active:</strong> The system automatically identifies registered students 
                  (shown with green boxes) and flags unknown individuals as intruders (shown with red boxes).
                </Typography>
              </Alert>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Detection Status
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Box sx={{ width: 20, height: 20, bgcolor: 'success.main', mr: 2, borderRadius: 1 }} />
                <Typography>Registered Student - Access Granted</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ width: 20, height: 20, bgcolor: 'error.main', mr: 2, borderRadius: 1 }} />
                <Typography>Unknown Person - Intruder Alert</Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight="bold">
              Camera Information
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Camera ID:</strong> CAM-001
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Location:</strong> Main Entrance
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Resolution:</strong> 1280x720
              </Typography>
              <Typography variant="body2">
                <strong>Status:</strong> <Chip label={isLive ? 'Active' : 'Inactive'} size="small" color={isLive ? 'success' : 'error'} />
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default LiveFeed;
