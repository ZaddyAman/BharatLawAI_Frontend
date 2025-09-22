"use client"

import * as React from "react"
import { GripVertical } from "lucide-react"
import { cn } from "../../utils/cn"

const RESIZABLE_PANEL_NAME = "ResizablePanel"
const RESIZABLE_HANDLE_NAME = "ResizableHandle"

interface ResizablePanelGroupProps {
  direction?: "horizontal" | "vertical"
  className?: string
  children: React.ReactNode
}

const ResizablePanelGroup = React.forwardRef<
  HTMLDivElement,
  ResizablePanelGroupProps
>(({ direction = "horizontal", className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex h-full w-full data-[panel-group-direction=vertical]:flex-col",
      className
    )}
    data-panel-group-direction={direction}
    {...props}
  >
    {children}
  </div>
))
ResizablePanelGroup.displayName = "ResizablePanelGroup"

interface ResizablePanelProps {
  defaultSize?: number
  minSize?: number
  maxSize?: number
  className?: string
  children: React.ReactNode
}

const ResizablePanel = React.forwardRef<
  HTMLDivElement,
  ResizablePanelProps
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex h-full w-full flex-col", className)}
    data-panel=""
    data-panel-size={props.defaultSize}
    data-panel-min-size={props.minSize}
    data-panel-max-size={props.maxSize}
    {...props}
  >
    {children}
  </div>
))
ResizablePanel.displayName = RESIZABLE_PANEL_NAME

interface ResizableHandleProps {
  withHandle?: boolean
  disabled?: boolean
  className?: string
}

const ResizableHandle = React.forwardRef<
  HTMLDivElement,
  ResizableHandleProps
>(({ withHandle, className, disabled, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative flex w-px items-center justify-center bg-border after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1 data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:after:left-0 data-[panel-group-direction=vertical]:after:h-1 data-[panel-group-direction=vertical]:after:w-full data-[panel-group-direction=vertical]:after:-translate-y-1/2 data-[panel-group-direction=vertical]:after:translate-x-0 [&[data-panel-group-direction=vertical]>div]:rotate-90",
      withHandle && "w-2 bg-gray-800 hover:bg-gray-700 transition-colors",
      className
    )}
    data-panel-resize-handle=""
    {...props}
  >
    {withHandle && (
      <div className="z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 border-gray-600 bg-gray-800 hover:border-gray-500 hover:bg-gray-700 transition-colors shadow-sm">
        <GripVertical className="h-3 w-3 text-gray-400" />
      </div>
    )}
    {!withHandle && (
      <div className="z-10 flex h-4 w-3 items-center justify-center rounded-sm border bg-border">
        <GripVertical className="h-2.5 w-2.5" />
      </div>
    )}
  </div>
))
ResizableHandle.displayName = RESIZABLE_HANDLE_NAME

export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
}