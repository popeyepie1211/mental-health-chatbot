# Shadcn/ui Setup Guide

## Required Dependencies

To use the shadcn/ui components in this project, you need to install the following packages:

```bash
npm install @radix-ui/react-slot class-variance-authority clsx tailwind-merge tailwindcss-animate
```

## What's Been Added

### 1. Components
- **Button**: Multiple variants (default, glass, gradient, yellow, etc.)
- **Card**: For feature sections and content cards
- **Utils**: Helper functions for className merging

### 2. Configuration
- **components.json**: Shadcn/ui configuration
- **tailwind.config.js**: Updated with shadcn/ui theme
- **globals.css**: Added CSS variables for theming

### 3. Button Variants Available
- `default`: Standard primary button
- `glass`: Glassmorphism effect
- `gradient`: Blue to cyan gradient
- `yellow`: Yellow accent button
- `outline`: Bordered button
- `ghost`: Minimal button
- `link`: Link-style button

### 4. Button Sizes
- `sm`: Small
- `default`: Medium
- `lg`: Large
- `xl`: Extra large
- `icon`: Square icon button

## Usage Examples

```jsx
import { Button } from "@/components/ui/button"

// Basic usage
<Button>Click me</Button>

// With variants and sizes
<Button variant="gradient" size="xl">
  Get Started
</Button>

// Glass effect
<Button variant="glass" size="lg">
  Sign In
</Button>
```

## Benefits

- **Consistent Design**: All buttons follow the same design system
- **Accessibility**: Built-in focus states and keyboard navigation
- **Customizable**: Easy to modify variants and add new ones
- **Performance**: Optimized CSS and minimal JavaScript
- **Type Safety**: Better development experience with proper types

## Next Steps

After installing the dependencies, your buttons will automatically use the shadcn/ui styling system, providing a more professional and consistent look across your application.
