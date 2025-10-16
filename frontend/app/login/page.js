'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Typography, Box, Container, Paper, Alert } from '@mui/material';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Link from 'next/link';

export default function LoginPage() {
  const { login, loading, error } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [validationErrors, setValidationErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const result = await login(
      formData.email.trim(),
      formData.password
    );

    if (!result.success) {
      // Error is already set in the auth context
      return;
    }
  };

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

  return (
    <Container maxWidth="sm" className="py-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Paper className="form-container">
          <motion.div variants={itemVariants} className="text-center mb-8">
            <Typography variant="h4" className="text-2xl font-bold text-gray-900 mb-2">
              Welcome Back
            </Typography>
            <Typography variant="body1" className="text-gray-600">
              Sign in to your account to continue
            </Typography>
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <Alert severity="error" className="text-sm">
                {error}
              </Alert>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div variants={itemVariants}>
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                error={validationErrors.email}
                required
                placeholder="Enter your email address"
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Input
                label="Password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                error={validationErrors.password}
                required
                placeholder="Enter your password"
              />
            </motion.div>

            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                loading={loading}
                disabled={loading}
                className="py-3"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>
            </motion.div>
          </form>

          <motion.div
            variants={itemVariants}
            className="text-center mt-6"
          >
            <Typography variant="body2" className="text-gray-600">
              Don't have an account?{' '}
              <Link href="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign up here
              </Link>
            </Typography>
          </motion.div>
        </Paper>
      </motion.div>
    </Container>
  );
} 