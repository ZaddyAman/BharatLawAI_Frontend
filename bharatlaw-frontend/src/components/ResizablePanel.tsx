import React, { useState, useRef, useCallback, useEffect } from 'react';

interface ResizablePanelProps {
  children: React.ReactNode;
  width?: number;
  initialWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onResize?: (width: number) => void;
}

export const ResizablePanel: React.FC<ResizablePanelProps> = ({ children, width: controlledWidth, initialWidth = 320, minWidth = 250, maxWidth = 800, onResize }) => {
  const [internalWidth, setInternalWidth] = useState(initialWidth);
  const isResizing = useRef(false);

  // Use controlled width if provided, otherwise use internal width
  const width = controlledWidth !== undefined ? controlledWidth : internalWidth;

  // Update internal width when initialWidth prop changes (e.g., from localStorage)
  // Only update if we're not being controlled externally
  useEffect(() => {
    if (controlledWidth === undefined) {
      setInternalWidth(initialWidth);
    }
  }, [initialWidth, controlledWidth]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing.current) {
      const newWidth = e.clientX;
      if (newWidth >= minWidth && newWidth <= maxWidth) {
        if (controlledWidth === undefined) {
          setInternalWidth(newWidth);
        }
        onResize?.(newWidth);
      }
    }
  }, [minWidth, maxWidth, onResize, controlledWidth]);

  const handleMouseUp = useCallback(() => {
    isResizing.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseMove]);

  return (
    <div className="relative flex h-full" style={{ width }}>
      <div className="flex-1 h-full overflow-hidden">
        {children}
      </div>
      <div
        className="absolute top-0 right-0 h-full w-2 cursor-col-resize bg-gray-700/50 hover:bg-blue-600 transition-colors duration-200"
        onMouseDown={handleMouseDown}
      />
    </div>
  );
};
