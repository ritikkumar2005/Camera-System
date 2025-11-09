import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
} from '@mui/material';
import {
  People as PeopleIcon,
  Security as SecurityIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <Card sx={{ 
      bgcolor: 'rgba(30, 30, 30, 0.8)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      color: '#fff'
    }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography color="rgba(255, 255, 255, 0.6)" gutterBottom variant="overline">
              {title}
            </Typography>
            <Typography variant="h3" fontWeight="bold" color={color}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="rgba(255, 255, 255, 0.6)" sx={{ mt: 1 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Paper
            sx={{
              p: 1.5,
              bgcolor: color,
              color: 'white',
              borderRadius: 2,
            }}
          >
            <Icon sx={{ fontSize: 32 }} />
          </Paper>
        </Box>
      </CardContent>
    </Card>
  );
}

function Statistics({ stats, students, logs }) {
  // Prepare data for charts
  const pieData = [
    { name: 'Students', value: stats.student_detections, color: '#888' },
    { name: 'Intruders', value: stats.intruder_detections, color: '#f44336' },
  ];

  // Get last 7 days data
  const getLast7DaysData = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayLogs = logs.filter(log => log.timestamp.startsWith(dateStr));
      const studentCount = dayLogs.filter(log => log.type === 'student').length;
      const intruderCount = dayLogs.filter(log => log.type === 'intruder').length;
      
      days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        students: studentCount,
        intruders: intruderCount,
      });
    }
    
    return days;
  };

  const weekData = getLast7DaysData();

  // Department distribution
  const getDepartmentData = () => {
    const deptCount = {};
    students.forEach(student => {
      deptCount[student.department] = (deptCount[student.department] || 0) + 1;
    });
    
    return Object.entries(deptCount).map(([name, value]) => ({ name, value }));
  };

  const departmentData = getDepartmentData();

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Students"
            value={stats.total_students}
            icon={PeopleIcon}
            color="#555"
            subtitle="Registered in system"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Detections"
            value={stats.total_detections}
            icon={SecurityIcon}
            color="#666"
            subtitle="All time"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Activity"
            value={stats.today_students}
            icon={TrendingUpIcon}
            color="#777"
            subtitle="Students detected today"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Intruder Alerts"
            value={stats.today_intruders}
            icon={WarningIcon}
            color="#f44336"
            subtitle="Today's intruders"
          />
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={8}>
          <Card sx={{ 
            bgcolor: 'rgba(30, 30, 30, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff'
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold" color="#fff">
                Weekly Detection Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weekData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="date" stroke="#999" />
                  <YAxis stroke="#999" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 30, 30, 0.9)', 
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff'
                    }} 
                  />
                  <Legend />
                  <Line type="monotone" dataKey="students" stroke="#888" strokeWidth={2} name="Students" />
                  <Line type="monotone" dataKey="intruders" stroke="#f44336" strokeWidth={2} name="Intruders" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ 
            bgcolor: 'rgba(30, 30, 30, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff'
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold" color="#fff">
                Detection Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 30, 30, 0.9)', 
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#fff'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {departmentData.length > 0 && (
          <Grid item xs={12}>
            <Card sx={{ 
              bgcolor: 'rgba(30, 30, 30, 0.8)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#fff'
            }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold" color="#fff">
                  Students by Department
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="#999" />
                    <YAxis stroke="#999" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(30, 30, 30, 0.9)', 
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        color: '#fff'
                      }} 
                    />
                    <Legend />
                    <Bar dataKey="value" fill="#777" name="Students" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}

export default Statistics;
