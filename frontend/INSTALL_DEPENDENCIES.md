# Install Missing Dependencies

## Quick Fix

Run this command in your terminal to install all missing dependencies:

```bash
cd mental-health-chatbot-frontend
npm install
```

## What This Will Install

- ✅ **autoprefixer**: CSS vendor prefixing
- ✅ **postcss**: CSS processing pipeline  
- ✅ **@radix-ui/react-slot**: For shadcn/ui components
- ✅ **class-variance-authority**: For component variants
- ✅ **clsx**: For className merging
- ✅ **tailwind-merge**: For Tailwind class merging
- ✅ **tailwindcss-animate**: For animations

## After Installation

Your application should work properly with:
- All shadcn/ui components (Button, Card)
- 3D animations with Three.js
- Proper CSS processing
- No more module resolution errors

## If You Still Get Errors

Try clearing the Next.js cache:
```bash
npm run dev -- --clear
```

## Test

After installation, run:
```bash
npm run dev
```

The page should load without any import errors! 🎉
