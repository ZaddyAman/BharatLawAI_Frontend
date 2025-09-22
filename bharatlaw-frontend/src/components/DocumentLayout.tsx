import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
import { ResizablePanel } from './ResizablePanel';

const ReadingProgress: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      setProgress(Math.min(scrollPercent, 100));
    };

    window.addEventListener('scroll', updateProgress);
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-800">
      <div
        className="h-full bg-blue-500 transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

interface DocumentLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  className?: string;
}

export const DocumentLayout: React.FC<DocumentLayoutProps> = ({
  children,
  sidebar,
  header,
  className = ''
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className={`flex h-screen bg-gray-900 text-white ${className}`}>
      <ReadingProgress />
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {sidebar && (
        <div
          className={`transition-all duration-300 ease-in-out ${
            isMobile
              ? 'fixed left-0 top-0 h-full z-50 transform'
              : 'relative'
          } ${
            sidebarOpen ? 'translate-x-0' : isMobile ? '-translate-x-full' : 'w-0'
          }`}
        >
          {sidebarOpen && (
            <ResizablePanel initialWidth={350} minWidth={280} maxWidth={600}>
              <div className="h-full bg-gray-800 border-r border-gray-700 flex flex-col">
                {isMobile && (
                  <div className="p-2 border-b border-gray-700 flex items-center justify-end">
                    <button
                      onClick={() => setSidebarOpen(false)}
                      className="p-1 rounded-md hover:bg-gray-700 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
                <div className="flex-1 overflow-hidden">
                  {sidebar}
                </div>
              </div>
            </ResizablePanel>
          )}
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {header && (
          <div className="border-b border-gray-700 bg-gray-800/50 backdrop-blur-sm z-10">
            <div className="flex items-center p-2">
              {sidebar && (
                <button
                  onClick={toggleSidebar}
                  className="p-2 rounded-md hover:bg-gray-700 transition-colors mr-2"
                >
                  {isMobile ? (
                    <Menu className="w-5 h-5" />
                  ) : sidebarOpen ? (
                    <ChevronLeft className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )}
                </button>
              )}
              <div className="flex-1">{header}</div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto px-4 py-6 md:px-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentLayout;
