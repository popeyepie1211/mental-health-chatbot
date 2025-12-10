"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Feather, ArrowDown, Menu, X, Sparkles, LoaderCircle, Wind, HeartHandshake, LogOut, User } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { useAuth } from '../hooks/useAuth'; // <-- IMPORT useAuth

const cn = (...classes) => classes.filter(Boolean).join(' ');

// --- Shadcn UI Button Component (modified for custom styling) ---
const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? motion.button : 'button';
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});
Button.displayName = "Button"


// --- Minimal Gradient Button ---
const GradientButton = ({ onClick, children, as, href }) => {
    const Comp = as || 'button';
    const props = Comp === 'a' ? { href, onClick } : { onClick };


    return (
        <>
            <style>
                {`
                .btn {
                  position: relative;
                  font-size: 15px;
                  text-decoration: none;
                  padding: 0.9em 2.2em;
                  display: inline-block;
                  cursor: pointer;
                  border-radius: 6em;
                  transition: all 0.2s;
                  border: none;
                  font-family: inherit;
                  font-weight: 500;
                  color: white;
                  background: linear-gradient(to right, #F55702, #F58C02);
                }

                .btn:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 7px 14px rgba(50, 50, 50, 0.15);
                }

                .btn:active {
                  transform: translateY(0px);
                  box-shadow: 0 4px 8px rgba(50, 50, 50, 0.15);
                }
                `}
            </style>
            <Comp className="btn" {...props}>
                {children}
            </Comp>
        </>
    )
};


// Main App Component
export default function HomePage() { 
  return (
    <div className="text-slate-800 font-sans">
      <Header />
      <main>
        <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
           <NewAnimatedBackground />
           <div className="relative z-10 w-full">
            <HeroSection />
           </div>
        </div>
        <ImageCarouselSection />
        <ExploreMoreSection />
      </main>
      <Footer />
    </div>
  );
}

// Background Component
const NewAnimatedBackground = () => (
    <div className="absolute inset-0 z-0" style={{
        background: `radial-gradient(
            125% 125% at -2% 101%,
            rgba(245, 87, 2, 1) 10.5%,
            rgba(245, 120, 2, 1) 16%,
            rgba(245, 140, 2, 1) 17.5%,
            rgba(245, 170, 100, 1) 25%,
            rgba(238, 174, 202, 1) 40%,
            rgba(202, 179, 214, 1) 65%,
            rgba(148, 201, 233, 1) 100%
        )`
    }} />
);


// Header Component
const Header = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { isAuthenticated, user, logout } = useAuth(); // <-- USE the hook

    const navItems = [
        { name: "Breathing Activity", href: "/breathing-activity" },
        { name: "Testimonials", href: "/testimonials" },
        { name: "Features", href: "#features" },
        { name: "About", href: "#about" }
    ];
    const menuVariants = { hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } } };
    const menuItemVariants = { hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } };

    return (
        <motion.header 
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full py-4 px-4 sm:px-8 md:px-12 lg:px-20 absolute top-0 left-0 z-50"
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <a href="/" className="flex items-center space-x-3">
                    <Feather className="h-7 w-7 text-orange-600" />
                    <span className="text-xl font-bold tracking-tight text-slate-800">CalmQuest</span>
                </a>
                <nav className="hidden md:flex items-center space-x-8">
                    {navItems.map(item => (<a key={item.name} href={item.href} className="text-slate-700 hover:text-slate-900 transition-colors duration-300">{item.name}</a>))}
                </nav>
                <div className="hidden md:flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <div className="flex items-center gap-2">
                               <User className="h-5 w-5 text-slate-600" />
                               <span className="font-medium text-slate-700">Welcome, {user?.name.split(' ')[0]}!</span>
                            </div>
                            <Button onClick={logout} variant="outline" className="bg-white/30 border-slate-400 hover:bg-white/70 text-slate-800 rounded-full">
                                <LogOut className="h-4 w-4 mr-2" />
                                Logout
                            </Button>
                        </>
                    ) : (
                        <a href="/login">
                             <Button variant="outline" className="bg-white/30 border-slate-400 hover:bg-white/70 text-slate-800 rounded-full">Sign In</Button>
                        </a>
                    )}
                </div>
                <div className="md:hidden">
                    <Button onClick={() => setIsOpen(!isOpen)} variant="ghost" size="icon" className="text-slate-800">{isOpen ? <X className="h-6 w-6"/> : <Menu className="h-6 w-6"/>}</Button>
                </div>
            </div>
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        variants={menuVariants} initial="hidden" animate="visible" exit="hidden"
                        className="md:hidden mt-4 bg-white/80 backdrop-blur-sm rounded-lg p-4 flex flex-col space-y-4"
                    >
                        {navItems.map(item => (<motion.div variants={menuItemVariants} key={item.name}><a href={item.href} className="text-slate-700 hover:text-slate-900 block">{item.name}</a></motion.div>))}
                         <motion.div variants={menuItemVariants}>
                             {isAuthenticated ? (
                                <Button onClick={logout} variant="outline" className="w-full bg-white/30 border-slate-400 hover:bg-white/70 text-slate-800 rounded-full">
                                    <LogOut className="h-4 w-4 mr-2" />
                                    Logout
                                </Button>
                             ) : (
                                <a href="/login" className="w-full">
                                    <Button variant="outline" className="w-full bg-white/30 border-slate-400 hover:bg-white/70 text-slate-800 rounded-full">Sign In</Button>
                                </a>
                             )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
};

// --- Gemini API Integration ---
const callGeminiAPI = async (prompt, retries = 3, delay = 1000) => {
    const apiKey = "AIzaSyDvinNFImiypv1RxFqF7d3ARUQCRuaLG2s";
   // This is the new, correct URL
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const payload = { contents: [{ parts: [{ text: prompt }] }] };
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const result = await response.json();
            const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) return text; else throw new Error("Invalid response structure from Gemini API");
        } catch (error) {
            console.error(`Attempt ${i + 1} failed:`, error);
            if (i < retries - 1) await new Promise(res => setTimeout(res, delay * Math.pow(2, i)));
            else return "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.";
        }
    }
};

// --- Typewriter Component ---
const Typewriter = ({ text, className }) => {
  const [key, setKey] = useState(0);
  const textChars = Array.from(text);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.025, delayChildren: 0.5 },
    },
  };

  const charVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', damping: 12, stiffness: 200 }
    },
  };
  
  const cursorVariants = {
    blinking: {
      opacity: [0, 1, 0],
      transition: {
        duration: 0.8,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  const handleAnimationComplete = () => {
    setTimeout(() => {
      setKey(prevKey => prevKey + 1);
    }, 3000);
  };

  return (
    <motion.p
      key={key}
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      aria-label={text}
    >
      {textChars.map((char, index) => (
        <motion.span 
          key={index} 
          variants={charVariants} 
          aria-hidden="true"
          onAnimationComplete={index === textChars.length - 1 ? handleAnimationComplete : undefined}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
       <motion.span 
         variants={cursorVariants} 
         animate="blinking" 
         className="inline-block w-0.5 h-5 bg-slate-700 ml-1 translate-y-1"
         aria-hidden="true"
        />
    </motion.p>
  );
};


// Main Hero Section
const HeroSection = () => {
    const [geminiResponse, setGeminiResponse] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    
    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.3 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: [0.6, 0.05, 0.01, 0.9] } } };
    const animatedTextLine2 = "Aapka personal AI dost.";
    const sentenceVariants = { hidden: { opacity: 1 }, visible: { opacity: 1, transition: { delay: 0.4, staggerChildren: 0.08 } } };
    const wordVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
    
    const textToType = "Jaise ek dost se dil ki baat hoti hai, CalmQuest aapko sunne aur samajhne ke liye hamesha taiyaar hai. Apne behtar mann ka safar aaj se shuru karein.";

    const handleAffirmation = async () => {
        setIsLoading(true);
        const prompt = "Generate one short, powerful, and positive affirmation for someone looking to improve their mental well-being, in Hinglish.";
        const response = await callGeminiAPI(prompt);
        setGeminiResponse(response);
        setIsLoading(false);
        setShowModal(true);
    }

    return (
        <>
            <div className="w-full px-4 text-center">
                <motion.div className="max-w-4xl mx-auto flex flex-col items-center" variants={containerVariants} initial="hidden" animate="visible">
                    <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter leading-tight text-slate-900">
                        Mann ki shaanti ka naya raasta.
                        <motion.span className="block bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-pink-500 mt-2" variants={sentenceVariants} initial="hidden" animate="visible">
                           {animatedTextLine2.split(" ").map((word, index) => (
                               <motion.span key={index} variants={wordVariants} className="inline-block" style={{paddingRight: '15px'}}>{word}</motion.span>
                           ))}
                        </motion.span>
                    </motion.h1>

                    <Typewriter text={textToType} className="mt-6 max-w-2xl text-lg text-slate-700/90 min-h-[72px] sm:min-h-[56px] break-words" />

                    <motion.div variants={itemVariants} className="mt-10 flex flex-wrap justify-center items-center gap-6">
                        <GradientButton as="a" href="/chat">
                            Chat Karein
                        </GradientButton>
                        <Button 
                            size="lg" 
                            variant="outline" 
                            className="bg-white/50 backdrop-blur-md border border-black/10 hover:bg-white/70 text-slate-800 rounded-full transition-all duration-300 ease-in-out hover:scale-105" 
                            onClick={handleAffirmation} 
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                                    <LoaderCircle className="h-5 w-5" />
                                </motion.div>
                            ) : (
                                "✨ Daily Affirmation"
                            )}
                        </Button>
                    </motion.div>
                </motion.div>
                <ScrollDownIndicator />
            </div>
            <ResponseModal showModal={showModal} setShowModal={setShowModal} response={geminiResponse} />
        </>
    );
};

// --- Image Carousel Section ---
const carouselImages = [
    { id: 1, src: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2120&auto-format&fit=crop", alt: "Woman doing yoga by the water", title: "Apna Flow Paayein", description: "Mindful movement se apne mann aur shareer ko jodein." },
    { id: 2, src: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1999&auto-format&fit=crop", alt: "Person meditating with a calm expression", title: "Shaanti Khojein", description: "Meditation aapke mann ko saaf aur shaant kar sakta hai." },
    { id: 3, src: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?q=80&w=2072&auto-format&fit=crop", alt: "Person writing in a journal in a cozy room", title: "Soch Vichar Karein", description: "Journaling apne aap ko behtar samajhne ka ek zariya hai." },
    { id: 4, src: "https://images.unsplash.com/photo-1494548162494-384bba4ab999?q=80&w=2070&auto-format&fit=crop", alt: "Peaceful sunset over a field", title: "Kudrat Se Judein", description: "Bahar time spend karne se stress kam hota hai aur mood aacha hota hai." },
    { id: 5, src: "https://images.unsplash.com/photo-1575089976121-8ed7b2a54265?q=80&w=1974&auto-format&fit=crop", alt: "Two friends talking and supporting each other", title: "Apno Se Judein", description: "Mental well-being ke liye aache rishte boht zaroori hain." },
];

const ImageCarouselSection = () => {
    const [[page, direction], setPage] = useState([0, 0]);
    const imageIndex = Math.abs(page % carouselImages.length);

    const paginate = (newDirection) => {
        setPage([page + newDirection, newDirection]);
    };
    
    useEffect(() => {
        const slideInterval = setInterval(() => paginate(1), 5000);
        return () => clearInterval(slideInterval);
    }, [page]);

    const variants = {
        enter: (direction) => ({ x: direction > 0 ? 1000 : -1000, opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction) => ({ zIndex: 0, x: direction < 0 ? 1000 : -1000, opacity: 0 }),
    };

    return (
        <section className="bg-slate-100 py-20 sm:py-28 w-full">
            <div className="max-w-5xl mx-auto px-4 text-center">
                 <motion.h2 
                    className="text-3xl sm:text-4xl font-bold mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.6 }}
                >
                    Apne sukoon ke pal dhoondhein
                </motion.h2>
                <motion.p 
                    className="max-w-2xl mx-auto text-slate-600 mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                >
                   Aapke safar mein shaanti aur aaraam laane ke liye kuch tasveerein.
                </motion.p>
                <div className="relative h-[300px] sm:h-[400px] md:h-[500px] w-full max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-2xl shadow-orange-500/10">
                    <AnimatePresence initial={false} custom={direction}>
                        <motion.div
                            key={page}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.2 } }}
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={1}
                            onDragEnd={(e, { offset, velocity }) => {
                                const swipe = Math.abs(offset.x) * velocity.x;
                                if (swipe < -10000) { paginate(1); } else if (swipe > 10000) { paginate(-1); }
                            }}
                            className="absolute h-full w-full"
                        >
                            <img
                                src={carouselImages[imageIndex].src}
                                alt={carouselImages[imageIndex].alt}
                                className="absolute h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-6 sm:p-8 flex flex-col justify-end text-left">
                                <motion.h3
                                    className="text-white text-xl sm:text-2xl font-bold"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3, duration: 0.5 }}
                                >
                                    {carouselImages[imageIndex].title}
                                </motion.h3>
                                <motion.p
                                    className="text-slate-300 text-sm sm:text-base mt-1 max-w-lg"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4, duration: 0.5 }}
                                >
                                    {carouselImages[imageIndex].description}
                                </motion.p>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
                 <div className="flex justify-center mt-6 space-x-3">
                    {carouselImages.map((_, i) => (
                        <div key={i} onClick={() => setPage([i, i > imageIndex ? 1 : -1])}
                             className={`h-2 w-2 rounded-full cursor-pointer transition-all duration-300 ${i === imageIndex ? 'bg-orange-500 scale-125 w-4' : 'bg-slate-300 hover:bg-slate-400'}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

// --- Explore More Section ---
const ExploreMoreSection = () => {
    return (
        <section className="bg-white py-20 sm:py-28 w-full">
            <div className="max-w-5xl mx-auto px-4 text-center">
                <motion.h2 
                    className="text-3xl sm:text-4xl font-bold mb-4"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.6 }}
                >
                    Explore CalmQuest
                </motion.h2>
                <motion.p 
                    className="max-w-2xl mx-auto text-slate-600 mb-12"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                >
                   Aapke well-being ke liye banaye gaye tools.
                </motion.p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    <motion.div 
                        className="bg-gradient-to-br from-blue-50 via-rose-50 to-amber-50 p-8 rounded-2xl shadow-lg text-left flex flex-col"
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                    >
                        <Wind className="w-12 h-12 text-blue-500 mb-4" />
                        <h3 className="text-2xl font-bold mb-3">Saans Lo, Shaanti Paao</h3>
                        <p className="text-slate-600 mb-6 flex-grow">Hamari interactive breathing exercise se turant aaraam paayein aur stress kam karein.</p>
                        <GradientButton as="a" href="/breathing-activity">
                            Try Now
                        </GradientButton>
                    </motion.div>
                    
                    <motion.div 
                        className="bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 p-8 rounded-2xl shadow-lg text-left flex flex-col"
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
                    >
                        <HeartHandshake className="w-12 h-12 text-pink-500 mb-4" />
                        <h3 className="text-2xl font-bold mb-3">Hamari Community Ki Awaaz</h3>
                        <p className="text-slate-600 mb-6 flex-grow">Padhein kaise CalmQuest doosron ki madad kar raha hai unke mental health safar mein.</p>
                        <GradientButton as="a" href="/testimonials">
                           Read Stories
                        </GradientButton>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}


// --- Response Modal ---
const ResponseModal = ({ showModal, setShowModal, response }) => {
    return (
        <AnimatePresence>
            {showModal && (
                <>
                    <style>
                        {`
                        .e-card {
                          margin: 0;
                          background: transparent;
                          box-shadow: 0px 8px 28px -9px rgba(0,0,0,0.45);
                          position: relative;
                          width: 280px;
                          height: 400px;
                          border-radius: 16px;
                          overflow: hidden;
                        }

                        .wave {
                          position: absolute;
                          width: 540px;
                          height: 700px;
                          opacity: 0.8;
                          left: 0;
                          top: 0;
                          margin-left: -50%;
                          margin-top: -70%;
                          background: linear-gradient(744deg, #F58C02, #EEAECA 60%, #94C9E9);
                        }

                        .e-card .icon {
                          width: 3em;
                          margin-top: -1em;
                          padding-bottom: 1em;
                        }

                        .infotop {
                          text-align: center;
                          font-size: 20px;
                          position: absolute;
                          top: 5.6em;
                          left: 0;
                          right: 0;
                          color: rgb(255, 255, 255);
                          font-weight: 600;
                          padding: 0 1.5em;
                          
                        }
                        
                        .infotop p {
                            font-size: 0.9em;
                            font-weight: 400;
                            margin-top: 0.5em;
                        }

                        .wave:nth-child(2),
                        .wave:nth-child(3) {
                          top: 210px;
                        }

                        .wave {
                          border-radius: 40%;
                          animation: wave 55s infinite linear;
                        }

                        .wave:nth-child(2) {
                          animation-duration: 50s;
                        }

                        .wave:nth-child(3) {
                          animation-duration: 45s;
                        }

                        @keyframes wave {
                          0% {
                            transform: rotate(0deg);
                          }
                          100% {
                            transform: rotate(360deg);
                          }
                        }
                        `}
                    </style>
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        onClick={() => setShowModal(false)} >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 30 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 30 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            className="e-card playing"
                            onClick={(e) => e.stopPropagation()} >
                            <div className="wave"></div>
                            <div className="wave"></div>
                            <div className="wave"></div>
                            <div className="infotop">
                                <Sparkles className="icon mx-auto" />
                                Aapke liye ek message
                                <p>{response}</p>
                            </div>
                             <div className="absolute bottom-6 left-0 right-0 px-6">
                                <Button size="lg" className="w-full bg-white/30 hover:bg-white/50 text-white rounded-full backdrop-blur-sm border border-white/20" onClick={() => setShowModal(false)}>
                                    Continue
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// Scroll Down Indicator
const ScrollDownIndicator = () => (
    <motion.div
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2, duration: 0.8 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-2">
        <span className="text-sm text-slate-700">Scroll down</span>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}>
            <ArrowDown className="h-5 w-5 text-slate-700" />
        </motion.div>
    </motion.div>
);

// --- Footer ---
const Footer = () => {
    return (
        <footer className="bg-slate-100 border-t border-slate-200">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center">
                <p className="text-slate-600">&copy; {new Date().getFullYear()} CalmQuest. All rights reserved.</p>
            </div>
        </footer>
    );
};
