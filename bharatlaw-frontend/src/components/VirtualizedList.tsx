import React, { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ScreenReader } from '../utils/accessibility';

interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  totalCount?: number;
  currentPage?: number;
  itemsPerPage?: number;
}

export function VirtualizedList<T>({
  items,
  itemHeight,
  renderItem,
  className = '',
  totalCount,
  currentPage = 1,
  itemsPerPage = 20
}: VirtualizedListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Debug logging
  console.log('VirtualizedList render:', {
    itemsCount: items.length,
    totalCount,
    currentPage,
    itemsPerPage,
    firstItem: items.length > 0 ? (items[0] as any).case_title || (items[0] as any).title : 'N/A'
  });


  return (
    <div
      className={`h-full w-full overflow-y-auto ${className}`}
      ref={containerRef}
      role="list"
      aria-label="Search results"
      aria-live="polite"
    >
      <div className="space-y-1">
        {items.map((item, index) => (
          <div key={index} className="px-2" role="listitem">
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {/* No results message */}
      {items.length === 0 && (
        <div
          className="text-center py-8 text-gray-500"
          role="status"
          aria-live="polite"
        >
          No results found
        </div>
      )}
    </div>
  );
}

// Pagination component for fallback when virtualization isn't suitable
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className = ''
}: PaginationProps) {
  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-center space-x-1 mt-4 ${className}`}>
      {/* Previous button */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-4 h-4" />
        Previous
      </button>

      {/* Page numbers */}
      {getVisiblePages().map((page, index) => (
        <button
          key={index}
          onClick={() => typeof page === 'number' && onPageChange(page)}
          disabled={page === '...'}
          className={`relative inline-flex items-center px-4 py-2 text-sm font-medium border ${
            page === currentPage
              ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
          } ${page === '...' ? 'cursor-default' : 'cursor-pointer'}`}
          aria-label={page === '...' ? undefined : `Page ${page}`}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}

      {/* Next button */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-r-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Next page"
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}