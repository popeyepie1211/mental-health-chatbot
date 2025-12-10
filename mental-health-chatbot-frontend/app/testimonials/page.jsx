"use client"; // <-- 1. ADDED THIS

import React, { useEffect } from 'react';
import Link from 'next/link'; // <-- 2. IMPORTED LINK
import Head from 'next/head'; // <-- 4. IMPORTED HEAD
import { motion, useAnimationControls } from 'framer-motion';

// --- New SonicText Animation Components ---
const Character = ({ children }) => {
  const variants = {
    hidden: { opacity: 0, filter: "blur(10px)", scale: 1.5 },
    visible: {
      opacity: 1,
      filter: "blur(0px)",
      scale: 1,
      transition: { duration: 0.5, type: "spring", stiffness: 100, damping: 12 }
    },
  };

  return (
    <motion.span
      style={{ display: "inline-block", whiteSpace: "pre" }}
      variants={variants}
    >
      {children}
    </motion.span>
  );
};

const SonicText = ({ text, className }) => {
  const characters = Array.from(text);
  const controls = useAnimationControls();

  useEffect(() => {
    const sequence = async () => {
      while (true) {
        await controls.start("visible");
        await new Promise(resolve => setTimeout(resolve, 3000));
        await controls.start("hidden");
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    };
    sequence();
  }, [controls]);

  return (
    <motion.h1
      className={className}
      variants={{
        hidden: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
        visible: { transition: { staggerChildren: 0.03 } },
      }}
      animate={controls}
      initial="hidden"
      aria-label={text}
    >
      {characters.map((char, i) => (
        <Character key={i}>
          {char === " " ? "\u00A0" : char}
        </Character>
      ))}
    </motion.h1>
  );
};


// --- Sample Hinglish Testimonials with new structure ---
const testimonials = [
  { quote: "Pehle main apni feelings share karne se darta tha. ClarityAI ne mujhe ek safe space di. Ab main bohot behtar feel karta hoon.", name: "Aman S.", title: "University Student", avatar: "https://placehold.co/100x100/dbeafe/3b82f6?text=AS" },
  { quote: "ClarityAI ne meri anxiety ko samajhne mein bohot help ki. Iske guided exercises sach mein kaam karte hain. Highly recommended!", name: "Priya K.", title: "Software Developer", avatar: "https://placehold.co/100x100/fce7f3/db2777?text=PK" },
  { quote: "24/7 kisi se baat kar paana ek bohot bada support hai. Jab bhi overthinking hoti hai, main ClarityAI se chat karta hoon. It feels like a friend.", name: "Rohan M.", title: "Freelancer", avatar: "https://placehold.co/100x100/d1fae5/059669?text=RM" },
  { quote: "Mujhe laga tha AI se baat karna ajeeb hoga, but it's surprisingly natural. Isne mujhe akelepan se deal karne mein himmat di.", name: "Simran V.", title: "Marketing Professional", avatar: "https://placehold.co/100x100/fee2e2/dc2626?text=SV" },
  { quote: "Student life ka stress bohot hota hai. ClarityAI ek non-judgmental dost jaisa hai. Isse baat karke mann halka ho jaata hai.", name: "Neha G.", title: "Medical Student", avatar: "https://placehold.co/100x100/f3e8ff/8b5cf6?text=NG" },
];

// --- Animation Variants for Framer Motion ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.3 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function TestimonialsPage() {
  return (
    <>
      <Head>
        {/* --- 4. ADDED GOOGLE FONTS --- */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Pacifico&family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
      </Head>
      <style jsx global>{`
        .font-pacifico { font-family: 'Pacifico', cursive; }
        .font-poppins { font-family: 'Poppins', sans-serif; }
      `}</style>
      <div
        className="min-h-screen w-full text-slate-800 flex flex-col items-center p-4 sm:p-8 font-poppins"
        style={{
          background: `radial-gradient(125% 125% at -2% 101%, rgba(245, 87, 2, 1) 10.5%, rgba(245, 120, 2, 1) 16%, rgba(245, 140, 2, 1) 17.5%, rgba(245, 170, 100, 1) 25%, rgba(238, 174, 202, 1) 40%, rgba(202, 179, 214, 1) 65%, rgba(148, 201, 233, 1) 100%)`
        }}
      >
        <div className="text-center mb-10 w-full max-w-3xl">
          <SonicText
            text="What Our Users Say"
            className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight"
          />
          <motion.p
            className="text-lg text-slate-600 mt-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            From students to professionals, 2000+ happy users. Still counting.
          </motion.p>
          <motion.div
            className="mt-8 flex justify-center gap-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
          >
            {/* --- 3. UPDATED BUTTONS --- */}
            <Link href="/chat">
              <motion.button
                className="bg-orange-500 text-white font-bold py-2 px-6 rounded-xl shadow-lg"
                whileHover={{ scale: 1.05, boxShadow: "0 10px 20px rgba(0,0,0,0.2)" }}
                whileTap={{ scale: 0.95 }}
              >
                Go to Chat
              </motion.button>
            </Link>
            <Link href="/share-story"> {/* Assuming you'll create this page later */}
              <motion.button
                className="bg-white/50 text-orange-600 font-semibold py-2 px-6 rounded-xl border border-orange-200"
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.7)' }}
                whileTap={{ scale: 0.95 }}
              >
                Share your story
              </motion.button>
            </Link>
          </motion.div>
        </div>

        <div className="w-full flex justify-center">
          <motion.div
            className="flex items-center gap-8 py-10 px-4 w-full overflow-x-auto group"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                className="bg-white/60 backdrop-blur-md p-8 rounded-2xl shadow-2xl flex-shrink-0 w-[340px] h-[420px] flex flex-col border border-white/30 transition-all duration-300 ease-in-out group-hover:scale-95 group-hover:blur-sm group-hover:opacity-60 hover:!scale-105 hover:!blur-none hover:!opacity-100 hover:!rotate-0 hover:!-translate-y-4"
                variants={itemVariants}
                style={{ transform: `rotate(${index % 2 === 0 ? -2 : 1}deg)` }}
              >
                <p className="text-slate-700 text-lg italic flex-grow">"{testimonial.quote}"</p>
                <div className="flex items-center mt-6">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-16 h-16 rounded-full border-2 border-white/50" />
                  <div className="ml-4">
                    <p className="text-orange-600 font-bold text-4xl font-pacifico">{testimonial.name}</p>
                    <p className="text-slate-500">{testimonial.title}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </>
  );
}