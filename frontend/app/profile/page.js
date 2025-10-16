'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Typography, Box, Container, Paper, Avatar, Divider, Button } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <Container maxWidth="md" className="py-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <Typography variant="h6" className="text-gray-600">
            Loading your profile...
          </Typography>
        </motion.div>
      </Container>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.4 },
    },
  };

  return (
    <Container maxWidth="md" className="py-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="text-center mb-8">
          <Typography variant="h3" className="text-3xl font-bold text-gray-900 mb-2">
            Your Profile
          </Typography>
          <Typography variant="h6" className="text-gray-600">
            Welcome back, {user?.name}!
          </Typography>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Paper className="p-8 rounded-xl shadow-lg">
            <Box className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <motion.div
                variants={cardVariants}
                className="flex-shrink-0"
              >
                <Avatar
                  className="bg-primary-600 text-white text-3xl font-bold"
                  sx={{ width: 120, height: 120 }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </Avatar>
              </motion.div>

              <Box className="flex-grow space-y-6">
                <motion.div variants={cardVariants}>
                  <Typography variant="h5" className="text-xl font-semibold text-gray-900 mb-4">
                    Personal Information
                  </Typography>
                  
                  <Box className="space-y-4">
                    <Box className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <Typography variant="subtitle1" className="text-gray-600 font-medium min-w-[120px]">
                        Full Name:
                      </Typography>
                      <Typography variant="body1" className="text-gray-900">
                        {user?.name || 'Not provided'}
                      </Typography>
                    </Box>

                    <Box className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <Typography variant="subtitle1" className="text-gray-600 font-medium min-w-[120px]">
                        Email:
                      </Typography>
                      <Typography variant="body1" className="text-gray-900">
                        {user?.email || 'Not provided'}
                      </Typography>
                    </Box>

                    <Box className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <Typography variant="subtitle1" className="text-gray-600 font-medium min-w-[120px]">
                        Member Since:
                      </Typography>
                      <Typography variant="body1" className="text-gray-900">
                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}
                      </Typography>
                    </Box>
                  </Box>
                </motion.div>

                <Divider />

                <motion.div variants={cardVariants}>
                  <Typography variant="h5" className="text-xl font-semibold text-gray-900 mb-4">
                    Account Actions
                  </Typography>
                  
                  <Box className="flex flex-col sm:flex-row gap-3">
                    <Button
                      variant="outlined"
                      color="primary"
                      className="border-primary-600 text-primary-600 hover:bg-primary-50"
                    >
                      Edit Profile
                    </Button>
                    
                    <Button
                      variant="outlined"
                      color="secondary"
                      className="border-gray-600 text-gray-600 hover:bg-gray-50"
                    >
                      Change Password
                    </Button>
                    
                    <Button
                      variant="contained"
                      color="error"
                      onClick={logout}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Logout
                    </Button>
                  </Box>
                </motion.div>
              </Box>
            </Box>
          </Paper>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-8">
          <Paper className="p-6 rounded-xl shadow-lg bg-gradient-to-r from-primary-50 to-blue-50">
            <Typography variant="h6" className="text-primary-700 font-semibold mb-3">
              🚀 Ready to get started?
            </Typography>
            <Typography variant="body1" className="text-primary-600 mb-4">
              Your mental health journey begins here. Start a conversation with our AI chatbot 
              to get personalized support and guidance.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              className="bg-primary-600 hover:bg-primary-700"
            >
              Start Chat
            </Button>
          </Paper>
        </motion.div>
      </motion.div>
    </Container>
  );
} 