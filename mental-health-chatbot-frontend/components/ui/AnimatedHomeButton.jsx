"use client";

import React from 'react';
import Link from 'next/link';
import { Home } from 'lucide-react';

const AnimatedHomeButton = () => {
  return (
    <>
      {/*
        All the CSS you provided is now embedded directly inside this component.
        No external libraries are needed.
      */}
      <style jsx>{`
        .cta {
          position: relative;
          margin: auto;
          padding: 12px 18px;
          transition: all 0.2s ease;
          border: none;
          background: none;
          cursor: pointer;
          /* Added for Next.js Link */
          display: inline-block;
          text-decoration: none;
        }

        .cta:before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          display: block;
          border-radius: 50px;
          background: #ffeae3; /* Light orange theme color */
          width: 45px;
          height: 45px;
          transition: all 0.3s ease;
        }

        .cta span {
          position: relative;
          /* Removed specific font to inherit from your page */
          font-size: 18px;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: #F55702; /* Main orange theme color */
        }

        /* Use a class to style the Lucide icon */
        .cta .icon-svg {
          position: relative;
          top: -1px; /* Adjust vertical alignment */
          margin-left: 10px;
          stroke: #F55702; /* Main orange theme color */
          stroke-width: 2.5;
          width: 18px;
          height: 18px;
          transform: translateX(-5px);
          transition: all 0.3s ease;
        }

        .cta:hover:before {
          width: 100%;
          background: #ffddce; /* Darker hover orange */
        }

        .cta:hover .icon-svg {
          transform: translateX(0);
        }

        .cta:active {
          transform: scale(0.95);
        }
      `}</style>
      
      {/* Use Next.js Link for navigation */}
      <Link href="/" className="cta">
        <span>Home</span>
        <Home className="icon-svg" />
      </Link>
    </>
  );
}

export default AnimatedHomeButton;