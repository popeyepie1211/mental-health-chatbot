"use client"; // <-- 1. ADDED THIS

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link'; // <-- 3. IMPORTED LINK
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Repeat, Smile, Meh, Frown, Home } from 'lucide-react';

// --- Configuration ---
const BREATHE_IN_TIME = 4000;
const HOLD_TIME = 4000;
const BREATHE_OUT_TIME = 6000;
const TOTAL_CYCLE_TIME = BREATHE_IN_TIME + HOLD_TIME + BREATHE_OUT_TIME;
const COUNTDOWN_SECONDS = 3;
const TOTAL_CYCLES = 3;

const inspiringQuotes = [
  "The best way to capture moments is to pay attention. This is how we cultivate mindfulness.",
  "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.",
  "Calmness is the cradle of power.",
  "Within you, there is a stillness and a sanctuary to which you can retreat at any time and be yourself.",
  "Breathe. Let go. And remind yourself that this very moment is the only one you know you have for sure."
];

// A simple, self-contained Button component
const Button = ({ onClick, children, className = '', variant = 'primary', size = 'lg', disabled = false }) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed';
  const sizeClasses = { lg: 'px-6 py-3 text-lg' };
  const variantClasses = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-500',
    secondary: 'bg-pink-500 text-white hover:bg-pink-400',
    outline: 'bg-transparent border border-gray-800 text-gray-800 hover:bg-white/30',
  };
  const variantStyle = variantClasses[variant] || variantClasses.primary;
  return (
    <button onClick={onClick} disabled={disabled} className={`${baseClasses} ${sizeClasses[size]} ${variantStyle} ${className}`}>
      {children}
    </button>
  );
};

// <-- 2. RENAMED THE COMPONENT
export default function BreathingActivityPage() {
  const [gameState, setGameState] = useState('idle'); // idle, countdown, breathing, completed
  const [text, setText] = useState("Get Ready");
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [selectedMood, setSelectedMood] = useState(null);
  const [quote, setQuote] = useState('');

  const timeoutIds = useRef([]);

  const clearAllTimeouts = () => {
    timeoutIds.current.forEach(clearTimeout);
    timeoutIds.current = [];
  };

  const runBreathingAnimation = () => {
    setText("Breathe In...");
    timeoutIds.current.push(setTimeout(() => {
      setText("Hold");
      timeoutIds.current.push(setTimeout(() => {
        setText("Breathe Out...");
      }, HOLD_TIME));
    }, BREATHE_IN_TIME));
  };

  useEffect(() => {
    if (gameState === 'countdown') {
      if (countdown > 0) {
        const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
        timeoutIds.current.push(timer);
      } else {
        setGameState('breathing');
      }
    }
  }, [gameState, countdown]);

  useEffect(() => {
    if (gameState === 'breathing') {
      let cyclesCompleted = 0;
      const intervalCallback = () => {
        if (cyclesCompleted < TOTAL_CYCLES) {
          runBreathingAnimation();
          cyclesCompleted++;
        } else {
          clearInterval(intervalId);
          const randomQuote = inspiringQuotes[Math.floor(Math.random() * inspiringQuotes.length)];
          setQuote(randomQuote);
          setGameState('completed');
        }
      };
      intervalCallback();
      const intervalId = setInterval(intervalCallback, TOTAL_CYCLE_TIME);
      return () => {
        clearInterval(intervalId);
        clearAllTimeouts();
      };
    }
  }, [gameState]);


  const handleStart = () => {
    if (gameState === 'idle') {
      setGameState('countdown');
    }
  };

  const handlePause = () => {
    handleReset();
  };

  const handleReset = () => {
    clearAllTimeouts();
    setGameState('idle');
    setText("Get Ready");
    setCountdown(COUNTDOWN_SECONDS);
    setSelectedMood(null);
    setQuote('');
  };

  const getAnimationProps = () => {
    if (gameState !== 'breathing') return { scale: 1, transition: { duration: 2 } };
    switch (text) {
      case 'Breathe In...': return { scale: 1.5, transition: { duration: BREATHE_IN_TIME / 1000 } };
      case 'Hold': return { scale: 1.5, transition: { duration: HOLD_TIME / 1000 } };
      case 'Breathe Out...': return { scale: 1, transition: { duration: BREATHE_OUT_TIME / 1000, ease: "easeInOut" } };
      default: return { scale: 1, transition: { duration: 2 } };
    }
  };

  const renderCenterText = () => {
    if (gameState === 'countdown') return countdown > 0 ? countdown : 'Starting...';
    if (gameState === 'breathing') return text;
    return "Start";
  };
  
  const mainContentVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.5 } },
  };

  return (
    <div className="relative min-h-screen w-full text-gray-900 flex flex-col items-center justify-center p-4 overflow-hidden" style={{
      background: `radial-gradient(125% 125% at -2% 101%, rgba(245, 87, 2, 1) 10.5%, rgba(245, 120, 2, 1) 16%, rgba(245, 140, 2, 1) 17.5%, rgba(245, 170, 100, 1) 25%, rgba(238, 174, 202, 1) 40%, rgba(202, 179, 214, 1) 65%, rgba(148, 201, 233, 1) 100%)`
    }}>
      {/* --- 3. UPDATED HOME BUTTON --- */}
      <Link
        href="/"
        className="absolute top-4 left-4 z-50 flex items-center justify-center cursor-pointer text-sm font-bold text-[#ffaf02] bg-[#ffffe3] py-2 px-4 rounded-full border-4 border-[#f7a985] shadow-[0px_5px_#f32b11] active:relative active:top-[5px] active:border-[#ffb764] active:shadow-none transition-all duration-100"
      >
        <Home className="mr-2 h-4 w-4" />
        Home
      </Link>

      <AnimatePresence mode="wait">
        {gameState !== 'completed' ? (
          <motion.div key="breathing" variants={mainContentVariants} initial="hidden" animate="visible" exit="exit" className="flex flex-col items-center justify-center">
            <div className="text-center mb-8 z-10">
              <h1 className="text-4xl sm:text-5xl font-bold text-indigo-700 mb-2">Take a Moment to Breathe</h1>
              <p className="text-lg text-gray-700">Follow the guide to calm your mind and body.</p>
            </div>
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center z-10">
              <motion.div className="absolute w-full h-full bg-indigo-500 rounded-full opacity-20" animate={getAnimationProps()} />
              <motion.div className="absolute w-5/6 h-5/6 bg-indigo-500 rounded-full opacity-30" animate={getAnimationProps()} style={{ transitionDelay: '0.2s' }} />
              <motion.div className="absolute w-2/3 h-2/3 bg-indigo-500 rounded-full flex items-center justify-center" animate={getAnimationProps()}>
                <AnimatePresence mode="wait">
                  <motion.p key={renderCenterText()} className="text-4xl font-semibold text-white" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
                    {renderCenterText()}
                  </motion.p>
                </AnimatePresence>
              </motion.div>
            </div>
            <div className="mt-12 flex items-center space-x-4 z-10">
              <Button onClick={handleReset} variant="outline" size="lg"><RotateCcw className="h-6 w-6" /></Button>
              {gameState !== 'breathing' ? (
                <Button onClick={handleStart} size="lg" variant="primary" className="w-40" disabled={gameState === 'countdown'}><Play className="mr-2 h-5 w-5" /> Start</Button>
              ) : (
                <Button onClick={handlePause} size="lg" variant="secondary" className="w-40"><Pause className="mr-2 h-5 w-5" /> Pause</Button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="completed" variants={mainContentVariants} initial="hidden" animate="visible" exit="exit" className="text-center z-10 p-8 bg-white/30 backdrop-blur-md rounded-2xl shadow-lg max-w-lg">
            <h2 className="text-4xl font-bold text-indigo-700 mb-4">Session Complete</h2>
            <p className="text-lg italic text-gray-700 my-6">"{quote}"</p>
            <p className="text-xl font-semibold text-gray-900 mb-4">How are you feeling now?</p>
            <div className="flex justify-center space-x-4 mb-8">
              {[
                { mood: 'Relaxed', icon: <Smile size={40} /> },
                { mood: 'Okay', icon: <Meh size={40} /> },
                { mood: 'Same', icon: <Frown size={40} /> },
              ].map(({ mood, icon }) => (
                <button
                  key={mood}
                  onClick={() => setSelectedMood(mood)}
                  className={`p-4 rounded-full transition-all duration-300 ${selectedMood === mood ? 'bg-indigo-500 text-white scale-110' : 'bg-white/50 hover:bg-white/80'}`}
                >
                  {icon}
                </button>
              ))}
            </div>
            {selectedMood && <p className="text-indigo-600 mb-8 transition-opacity duration-300">Thank you for sharing.</p>}
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Button onClick={handleReset} variant="primary" size="lg" className="w-48"><Repeat className="mr-2 h-5 w-5" /> Go Again</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}