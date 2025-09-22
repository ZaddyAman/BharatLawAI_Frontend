import React from 'react';

export function DocumentSkeleton() {
  return (
    <div className="animate-pulse p-4 border-b border-gray-200 last:border-b-0">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-gray-300 rounded flex-shrink-0"></div>
        <div className="flex-1 min-w-0">
          <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
        </div>
        <div className="w-8 h-8 bg-gray-300 rounded"></div>
      </div>
    </div>
  );
}

export function ContentSkeleton() {
  return (
    <div className="animate-pulse p-6">
      <div className="h-8 bg-gray-300 rounded w-1/3 mb-4"></div>
      <div className="space-y-3">
        <div className="h-4 bg-gray-300 rounded"></div>
        <div className="h-4 bg-gray-300 rounded w-5/6"></div>
        <div className="h-4 bg-gray-300 rounded w-4/6"></div>
        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
        <div className="h-4 bg-gray-300 rounded w-5/6"></div>
      </div>
      <div className="mt-6 space-y-3">
        <div className="h-6 bg-gray-300 rounded w-1/4"></div>
        <div className="h-4 bg-gray-300 rounded"></div>
        <div className="h-4 bg-gray-300 rounded w-4/5"></div>
        <div className="h-4 bg-gray-300 rounded w-3/5"></div>
      </div>
    </div>
  );
}

export function SearchSkeleton() {
  return (
    <div className="animate-pulse space-y-4 p-4">
      <div className="h-12 bg-gray-300 rounded-lg"></div>
      <div className="flex space-x-4">
        <div className="h-10 bg-gray-300 rounded w-24"></div>
        <div className="h-10 bg-gray-300 rounded w-20"></div>
        <div className="h-10 bg-gray-300 rounded w-32"></div>
      </div>
    </div>
  );
}

export function TabSkeleton() {
  return (
    <div className="animate-pulse flex space-x-2 mb-4">
      <div className="h-10 bg-gray-300 rounded w-20"></div>
      <div className="h-10 bg-gray-300 rounded w-24"></div>
    </div>
  );
}

interface SkeletonListProps {
  count?: number;
  skeleton: React.ComponentType;
}

export function SkeletonList({ count = 5, skeleton: Skeleton }: SkeletonListProps) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} />
      ))}
    </>
  );
}

// Specialized skeleton for library page
export function LibraryPageSkeleton() {
  return (
    <div className="flex h-full bg-gray-900 text-white">
      {/* Sidebar skeleton */}
      <div className="w-1/3 p-4 border-r border-gray-700">
        <TabSkeleton />
        <SearchSkeleton />
        <SkeletonList count={8} skeleton={DocumentSkeleton} />
      </div>

      {/* Content skeleton */}
      <div className="w-2/3 p-4">
        <ContentSkeleton />
      </div>
    </div>
  );
}