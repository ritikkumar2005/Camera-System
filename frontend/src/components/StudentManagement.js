import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Avatar,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function StudentManagement({ students, onStudentAdded, onStudentDeleted }) {
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    roll_number: '',
    department: '',
    year: '',
    email: '',
    phone: '',
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setError('');
    setSuccess('');
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData({
      name: '',
      roll_number: '',
      department: '',
      year: '',
      email: '',
      phone: '',
    });
    setSelectedImage(null);
    setImagePreview(null);
    setError('');
    setSuccess('');
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    
    if (!selectedImage) {
      setError('Please select an image');
      return;
    }

    if (!formData.name || !formData.roll_number || !formData.department) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', selectedImage);
      formDataToSend.append('name', formData.name);
      formDataToSend.append('roll_number', formData.roll_number);
      formDataToSend.append('department', formData.department);
      formDataToSend.append('year', formData.year);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);

      const response = await axios.post(`${API_URL}/students`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess('Student added successfully!');
      setTimeout(() => {
        handleCloseDialog();
        onStudentAdded();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add student');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await axios.delete(`${API_URL}/students/${studentId}`);
        onStudentDeleted();
      } catch (err) {
        alert('Failed to delete student');
      }
    }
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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" fontWeight="bold" color="#fff">
              Student Management
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenDialog}
              sx={{ 
                background: 'linear-gradient(90deg, #555 0%, #777 100%)',
                '&:hover': {
                  background: 'linear-gradient(90deg, #666 0%, #888 100%)',
                }
              }}
            >
              Add New Student
            </Button>
          </Box>

          {students.length === 0 ? (
            <Alert 
              severity="info"
              sx={{ 
                bgcolor: 'rgba(50, 50, 50, 0.8)',
                color: '#fff',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              No students registered yet. Click "Add New Student" to get started.
            </Alert>
          ) : (
            <TableContainer component={Paper} sx={{ 
              bgcolor: 'rgba(20, 20, 20, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'rgba(40, 40, 40, 0.8)' }}>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Photo</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Name</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Roll Number</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Department</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Year</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Email</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Phone</TableCell>
                    <TableCell sx={{ color: '#fff', fontWeight: 'bold' }}>Registered</TableCell>
                    <TableCell align="center" sx={{ color: '#fff', fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student) => (
                    <TableRow 
                      key={student.id}
                      sx={{ 
                        '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.05)' },
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
                      }}
                    >
                      <TableCell>
                        <Avatar sx={{ bgcolor: '#555' }}>
                          <PersonIcon />
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="bold" color="#fff">{student.name}</Typography>
                      </TableCell>
                      <TableCell sx={{ color: '#ccc' }}>{student.roll_number}</TableCell>
                      <TableCell>
                        <Chip 
                          label={student.department} 
                          size="small" 
                          sx={{ 
                            bgcolor: 'rgba(100, 100, 100, 0.6)',
                            color: '#fff',
                            border: '1px solid rgba(255, 255, 255, 0.1)'
                          }} 
                        />
                      </TableCell>
                      <TableCell sx={{ color: '#ccc' }}>{student.year}</TableCell>
                      <TableCell sx={{ color: '#ccc' }}>{student.email}</TableCell>
                      <TableCell sx={{ color: '#ccc' }}>{student.phone}</TableCell>
                      <TableCell sx={{ color: '#ccc' }}>
                        {new Date(student.registered_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          color="error"
                          onClick={() => handleDelete(student.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add Student Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          <Typography variant="h6" fontWeight="bold">
            Add New Student
          </Typography>
        </DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', mb: 2 }}>
                {imagePreview ? (
                  <Avatar
                    src={imagePreview}
                    sx={{ width: 150, height: 150, mx: 'auto', mb: 2 }}
                  />
                ) : (
                  <Avatar sx={{ width: 150, height: 150, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
                    <PersonIcon sx={{ fontSize: 80 }} />
                  </Avatar>
                )}
                <Button variant="outlined" component="label">
                  Upload Photo *
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Button>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Full Name *"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Roll Number *"
                name="roll_number"
                value={formData.roll_number}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Department *"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                placeholder="e.g., Computer Science"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Year"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                placeholder="e.g., 2nd Year"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            sx={{ background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)' }}
          >
            {loading ? 'Adding...' : 'Add Student'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default StudentManagement;
