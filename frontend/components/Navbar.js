'use client';

import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navbarVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  const logoVariants = {
    hover: { 
      scale: 1.05,
      textShadow: "0 0 20px rgba(59, 130, 246, 0.6)"
    }
  };

  const buttonVariants = {
    hover: { 
      scale: 1.05, 
      y: -2,
      boxShadow: "0 8px 25px rgba(59, 130, 246, 0.3)"
    },
    tap: { scale: 0.95 }
  };

  const menuItemVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  };

  return (
    <motion.nav
      variants={navbarVariants}
      initial="hidden"
      animate="visible"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled 
          ? 'backdrop-blur-xl bg-slate-900/80 border-b border-blue-500/20 shadow-2xl' 
          : 'backdrop-blur-md bg-slate-900/40 border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <motion.div
            variants={logoVariants}
            whileHover="hover"
            className="flex-shrink-0"
          >
            <Link href="/" className="no-underline">
              <motion.h1 
                className="text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 cursor-pointer"
                whileHover={{ 
                  background: "linear-gradient(135deg, #60A5FA 0%, #22D3EE 50%, #14B8A6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}
              >
                Mental Health Chatbot
              </motion.h1>
            </Link>
          </motion.div>

          {/* Navigation Links - Desktop */}
          <div className="hidden md:flex items-center space-x-8">
            <motion.div variants={menuItemVariants}>
              <Link href="/" className="text-slate-300 hover:text-blue-400 transition-colors duration-300 font-medium">
                Home
              </Link>
            </motion.div>
            <motion.div variants={menuItemVariants}>
              <Link href="/about" className="text-slate-300 hover:text-blue-400 transition-colors duration-300 font-medium">
                About
              </Link>
            </motion.div>
            <motion.div variants={menuItemVariants}>
              <Link href="/services" className="text-slate-300 hover:text-blue-400 transition-colors duration-300 font-medium">
                Services
              </Link>
            </motion.div>
            <motion.div variants={menuItemVariants}>
              <Link href="/contact" className="text-slate-300 hover:text-blue-400 transition-colors duration-300 font-medium">
                Contact
              </Link>
            </motion.div>

            {/* NEW Chat link */}
            <motion.div variants={menuItemVariants}>
              <Link href="/chat" className="text-slate-300 hover:text-blue-400 transition-colors duration-300 font-medium">
                Chat
              </Link>
            </motion.div>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <motion.div
                variants={menuItemVariants}
                className="flex items-center space-x-4"
              >
                <Link href="/profile" className="no-underline">
                  <motion.div
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    className="flex items-center space-x-3 cursor-pointer group"
                  >
                    <motion.div
                      className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:shadow-xl transition-all duration-300"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </motion.div>
                    <span className="text-slate-300 font-medium group-hover:text-blue-400 transition-colors duration-300 hidden lg:block">
                      {user?.name}
                    </span>
                  </motion.div>
                </Link>
                
                <motion.div
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                  onClick={logout}
                >
                  <Button
                    variant="glass"
                    size="lg"
                    className="text-blue-300 hover:text-white transition-all duration-300 hover:border-blue-400/40 hover:bg-blue-500/10"
                  >
                    Logout
                  </Button>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                variants={menuItemVariants}
                className="flex items-center space-x-3"
              >
                <Link href="/login" className="no-underline">
                  <motion.div
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                  >
                    <Button
                      variant="glass"
                      size="lg"
                      className="text-blue-300 hover:text-white transition-all duration-300 hover:border-blue-400/40 hover:bg-blue-500/10"
                    >
                      Login
                    </Button>
                  </motion.div>
                </Link>
                
                <Link href="/register" className="no-underline">
                  <motion.div
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                  >
                    <Button
                      variant="gradient"
                      size="lg"
                      className="shadow-lg transition-all duration-300"
                    >
                      Sign Up
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Animated Underline */}
      <motion.div
        className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500"
        initial={{ width: 0 }}
        animate={{ width: "100%" }}
        transition={{ duration: 1, delay: 0.5 }}
      />
    </motion.nav>
  );
};

export default Navbar;
