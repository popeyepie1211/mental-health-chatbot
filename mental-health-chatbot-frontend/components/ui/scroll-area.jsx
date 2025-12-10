"use client"

import * as React from "react"

export const ScrollArea = React.forwardRef(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={`overflow-y-auto ${className}`}
    style={{ maxHeight: "100%" }}
    {...props}
  >
    {children}
  </div>
))
ScrollArea.displayName = "ScrollArea"
