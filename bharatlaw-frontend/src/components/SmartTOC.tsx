import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronRight, Bookmark, Eye, EyeOff } from 'lucide-react';

interface TOCItem {
  id: string;
  number?: string;
  title: string;
  level: number;
  content?: string;
  children?: TOCItem[];
  isBookmarked?: boolean;
  isExpanded?: boolean;
}

interface SmartTOCProps {
  items: TOCItem[];
  onItemClick?: (item: TOCItem) => void;
  onBookmark?: (item: TOCItem) => void;
  className?: string;
  showSearch?: boolean;
  showPreviews?: boolean;
  collapsible?: boolean;
}

export const SmartTOC: React.FC<SmartTOCProps> = ({
  items,
  onItemClick,
  onBookmark,
  className = '',
  showSearch = true,
  showPreviews = false,
  collapsible = true
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [showAllPreviews, setShowAllPreviews] = useState(false);

  // Filter and search items
  const filteredItems = useMemo(() => {
    if (!searchQuery) return items;

    const filterItems = (items: TOCItem[]): TOCItem[] => {
      return items
        .map(item => {
          const matchesSearch =
            item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.content?.toLowerCase().includes(searchQuery.toLowerCase());

          const filteredChildren = item.children ? filterItems(item.children) : [];

          if (matchesSearch || filteredChildren.length > 0) {
            return {
              ...item,
              children: filteredChildren.length > 0 ? filteredChildren : item.children
            };
          }

          return null;
        })
        .filter(Boolean) as TOCItem[];
    };

    return filterItems(items);
  }, [items, searchQuery]);

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const handleItemClick = (item: TOCItem) => {
    if (collapsible && item.children && item.children.length > 0) {
      toggleExpanded(item.id);
    }
    onItemClick?.(item);
  };

  const renderTOCItem = (item: TOCItem, depth = 0): React.ReactNode => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const shouldShowPreview = showPreviews && (showAllPreviews || item.content);

    return (
      <div key={item.id} className={`${depth > 0 ? 'ml-4' : ''}`}>
        <div
          className={`
            flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors
            hover:bg-gray-700/50 group
            ${item.isBookmarked ? 'bg-yellow-600/10 border-l-2 border-yellow-500' : ''}
          `}
          onClick={() => handleItemClick(item)}
        >
          {/* Expand/Collapse Icon */}
          {hasChildren && collapsible && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpanded(item.id);
              }}
              className="p-1 rounded hover:bg-gray-600 transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-3 h-3 text-gray-400" />
              ) : (
                <ChevronRight className="w-3 h-3 text-gray-400" />
              )}
            </button>
          )}

          {/* Item Number */}
          {item.number && (
            <span className="text-xs font-mono text-blue-400 min-w-[2rem]">
              {item.number}
            </span>
          )}

          {/* Item Title */}
          <span className="flex-1 text-sm text-gray-200 group-hover:text-white truncate">
            {item.title}
          </span>

          {/* Bookmark Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBookmark?.(item);
            }}
            className={`p-1 rounded transition-colors ${
              item.isBookmarked
                ? 'text-yellow-400 hover:text-yellow-300'
                : 'text-gray-500 hover:text-gray-400 opacity-0 group-hover:opacity-100'
            }`}
            title={item.isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            <Bookmark className={`w-3 h-3 ${item.isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Content Preview */}
        {shouldShowPreview && item.content && (
          <div className="ml-8 mt-1 p-2 bg-gray-800/50 rounded text-xs text-gray-400 line-clamp-3">
            {item.content.substring(0, 150)}...
          </div>
        )}

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="mt-1 space-y-1">
            {item.children!.map(child => renderTOCItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Bar */}
      {showSearch && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search sections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      )}

      {/* Preview Toggle */}
      {showPreviews && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">Show Previews</span>
          <button
            onClick={() => setShowAllPreviews(!showAllPreviews)}
            className="p-1 rounded hover:bg-gray-700 transition-colors"
            title={showAllPreviews ? 'Hide all previews' : 'Show all previews'}
          >
            {showAllPreviews ? (
              <EyeOff className="w-4 h-4 text-gray-400" />
            ) : (
              <Eye className="w-4 h-4 text-gray-400" />
            )}
          </button>
        </div>
      )}

      {/* TOC Items */}
      <div className="space-y-1 max-h-96 overflow-y-auto">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => renderTOCItem(item))
        ) : (
          <div className="text-center py-8 text-gray-500">
            {searchQuery ? 'No sections found matching your search.' : 'No sections available.'}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="text-xs text-gray-500 border-t border-gray-700 pt-2">
        {filteredItems.length} section{filteredItems.length !== 1 ? 's' : ''} available
        {searchQuery && ` (filtered from ${items.length})`}
      </div>
    </div>
  );
};

// Helper component for TOC sections
interface TOCSectionProps {
  title: string;
  items: TOCItem[];
  showPreviews?: boolean;
  collapsible?: boolean;
  onItemClick?: (item: TOCItem) => void;
  onBookmark?: (item: TOCItem) => void;
}

export const TOCSection: React.FC<TOCSectionProps> = ({
  title,
  items,
  showPreviews = false,
  collapsible = true,
  onItemClick,
  onBookmark
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="border border-gray-700 rounded-md overflow-hidden">
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 transition-colors"
      >
        <span className="font-medium text-white">{title}</span>
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>

      {!isCollapsed && (
        <div className="p-3">
          <SmartTOC
            items={items}
            onItemClick={onItemClick}
            onBookmark={onBookmark}
            showSearch={false}
            showPreviews={showPreviews}
            collapsible={collapsible}
          />
        </div>
      )}
    </div>
  );
};

export default SmartTOC;