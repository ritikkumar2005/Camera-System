import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  TextField,
  MenuItem,
  Grid,
  Alert,
  Avatar,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Person as PersonIcon,
} from '@mui/icons-material';

function DetectionLogs({ logs }) {
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter((log) => {
    const matchesType = filterType === 'all' || log.type === filterType;
    const matchesSearch = log.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <Box>
      <Card sx={{ 
        bgcolor: 'rgba(30, 30, 30, 0.8)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: '#fff'
      }}>
        <CardContent>
          <Typography variant="h5" fontWeight="bold" gutterBottom color="#fff">
            Detection Logs
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search by name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Type to search..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    '&.Mui-focused fieldset': { borderColor: '#777' },
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.6)' },
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                select
                label="Filter by type"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' },
                    '&.Mui-focused fieldset': { borderColor: '#777' },
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255, 255, 255, 0.6)' },
                }}
              >
                <MenuItem value="all">All Detections</MenuItem>
                <MenuItem value="student">Students Only</MenuItem>
                <MenuItem value="intruder">Intruders Only</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          {filteredLogs.length === 0 ? (
            <Alert 
              severity="info"
              sx={{ 
                bgcolor: 'rgba(50, 50, 50, 0.8)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              No detection logs found. The system will start logging as soon as it detects faces.
            </Alert>
          ) : (
            <TableContainer component={Paper} sx={{ 
              maxHeight: 600,
              bgcolor: 'rgba(20, 20, 20, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'rgba(40, 40, 40, 0.8)' }}>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Status</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Snapshot</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Timestamp</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Name</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Student ID</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Type</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold', bgcolor: 'rgba(40, 40, 40, 0.9)' }}>Confidence</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredLogs.map((log, index) => (
                    <TableRow
                      key={index}
                      sx={{
                        bgcolor: log.type === 'intruder' ? 'rgba(244, 67, 54, 0.15)' : 'transparent',
                        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.05)' },
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                      }}
                    >
                      <TableCell>
                        {log.type === 'student' ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <WarningIcon color="error" />
                        )}
                      </TableCell>
                      <TableCell>
                        {log.snapshot ? (
                          <Avatar
                            src={`http://localhost:5000/api/detection_image/${log.snapshot}`}
                            sx={{ width: 50, height: 50 }}
                            alt={log.name}
                          />
                        ) : (
                          <Avatar sx={{ bgcolor: log.type === 'student' ? 'success.main' : 'error.main' }}>
                            <PersonIcon />
                          </Avatar>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="#ccc">
                          {formatTimestamp(log.timestamp)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="bold" color="#fff">{log.name}</Typography>
                      </TableCell>
                      <TableCell>
                        {log.student_id ? (
                          <Chip 
                            label={log.student_id} 
                            size="small" 
                            sx={{ 
                              bgcolor: 'rgba(100, 100, 100, 0.6)',
                              color: '#fff',
                              border: '1px solid rgba(255, 255, 255, 0.1)'
                            }}
                          />
                        ) : (
                          <Typography color="rgba(255, 255, 255, 0.4)">-</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.type === 'student' ? 'Student' : 'Intruder'}
                          size="small"
                          sx={{
                            bgcolor: log.type === 'student' ? 'rgba(100, 100, 100, 0.6)' : 'rgba(244, 67, 54, 0.8)',
                            color: '#fff',
                            border: '1px solid rgba(255, 255, 255, 0.1)'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${log.confidence.toFixed(1)}%`}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: 'rgba(255, 255, 255, 0.2)',
                            color: '#ccc'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Total logs: {filteredLogs.length}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default DetectionLogs;
