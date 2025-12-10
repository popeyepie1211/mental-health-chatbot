'use client';

import { motion } from 'framer-motion';
import { TextField } from '@mui/material';

const Input = ({ 
  label, 
  type = 'text', 
  value, 
  onChange, 
  error, 
  helperText, 
  required = false, 
  fullWidth = true,
  variant = 'outlined',
  size = 'medium',
  className = '',
  ...props 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={className}
    >
      <TextField
        label={label}
        type={type}
        value={value}
        onChange={onChange}
        error={!!error}
        helperText={error || helperText}
        required={required}
        fullWidth={fullWidth}
        variant={variant}
        size={size}
        className="w-full"
        sx={{
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#3b82f6',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#3b82f6',
            },
          },
          '& .MuiInputLabel-root.Mui-focused': {
            color: '#3b82f6',
          },
        }}
        {...props}
      />
    </motion.div>
  );
};

export default Input; 