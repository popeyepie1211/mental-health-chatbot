// "use client"
// import { motion } from "framer-motion"

// const bubbles = Array.from({ length: 14 }) // number of bubbles
// const colors = [
//   "rgba(255, 182, 193, 0.4)", // pastel pink
//   "rgba(173, 216, 230, 0.4)", // pastel blue
//   "rgba(144, 238, 144, 0.4)", // pastel green
//   "rgba(221, 160, 221, 0.4)", // pastel purple
//   "rgba(255, 228, 181, 0.4)", // pastel peach
//   "rgba(255, 255, 224, 0.4)", // pastel yellow
// ]

// export default function FloatingBubbles() {
//   return (
//     <div className="absolute inset-0 -z-10 overflow-hidden bg-gradient-to-br from-teal-50 to-blue-100">
//       {bubbles.map((_, i) => {
//         const size = Math.random() * 80 + 50 // bubble size (50–130px)
//         const delay = Math.random() * 5
//         const duration = Math.random() * 10 + 10
//         const color = colors[Math.floor(Math.random() * colors.length)]

//         return (
//           <motion.div
//             key={i}
//             className="absolute rounded-full backdrop-blur-md shadow-md"
//             style={{
//               width: size,
//               height: size,
//               left: `${Math.random() * 100}%`,
//               top: `${Math.random() * 100}%`,
//               backgroundColor: color,
//             }}
//             animate={{
//               y: [0, -60, 0], // up & down float
//               x: [0, 25, 0],  // gentle side sway
//             }}
//             transition={{
//               repeat: Infinity,
//               duration,
//               delay,
//               ease: "easeInOut",
//             }}
//           />
//         )
//       })}
//     </div>
//   )
// }

