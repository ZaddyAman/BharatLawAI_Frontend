import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Search, Filter, Calendar, SortAsc, X } from 'lucide-react';
import { useKeyboardNavigation, useScreenReader, ScreenReader } from '../utils/accessibility';
import { useAnalytics } from '../utils/analytics';

// Simple debounce utility
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

interface SearchFilters {
  query: string;
  year: string;
  sortBy: 'title_asc' | 'date_desc' | 'date_asc' | 'relevance';
  contentType: 'acts' | 'judgments' | 'both';
  dateRange?: {
    start: string;
    end: string;
  };
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void;
  onFilter: (filters: Partial<SearchFilters>) => void;
  initialFilters?: Partial<SearchFilters>;
  placeholder?: string;
  showAdvanced?: boolean;
}

export function AdvancedSearch({
  onSearch,
  onFilter,
  initialFilters = {},
  placeholder = "Search legal documents...",
  showAdvanced = true
}: AdvancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    year: '',
    sortBy: 'relevance',
    contentType: 'both',
    ...initialFilters
  });

  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const { announce } = useScreenReader();
  const { trackInteraction } = useAnalytics();

  // Debounced search to avoid too many API calls
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      const updatedFilters = { ...filters, query };
      setFilters(updatedFilters);
      onSearch(updatedFilters);
    }, 300),
    [filters, onSearch]
  );

  // Handle search input changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setFilters(prev => ({ ...prev, query }));
    setSelectedSuggestionIndex(-1); // Reset suggestion selection
    debouncedSearch(query);

    // Track search interaction
    if (query.length > 2) {
      trackInteraction({
        type: 'search',
        element: 'search-input',
        page: window.location.pathname,
        timestamp: Date.now(),
        data: {
          query: query,
          length: query.length,
          hasFilters: hasActiveFilters
        }
      });
    }
  };

  // Handle keyboard navigation for suggestions
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSuggestionIndex(prev =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSuggestionIndex(prev =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        if (selectedSuggestionIndex >= 0) {
          e.preventDefault();
          const selectedSuggestion = suggestions[selectedSuggestionIndex];
          setFilters(prev => ({ ...prev, query: selectedSuggestion }));
          onSearch({ ...filters, query: selectedSuggestion });
          setSuggestions([]);
          setSelectedSuggestionIndex(-1);
          announce(`Selected suggestion: ${selectedSuggestion}`);
        }
        break;
      case 'Escape':
        setSuggestions([]);
        setSelectedSuggestionIndex(-1);
        searchInputRef.current?.focus();
        break;
    }
  };

  // Handle filter changes
  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    console.log('AdvancedSearch - Filter change:', key, '=', value);
    const updatedFilters = { ...filters, [key]: value };
    setFilters(updatedFilters);
    onFilter({ [key]: value });
  };

  // Clear all filters
  const clearFilters = () => {
    const clearedFilters: SearchFilters = {
      query: filters.query, // Keep search query
      year: '',
      sortBy: 'relevance',
      contentType: 'both'
    };
    setFilters(clearedFilters);
    onFilter(clearedFilters);
  };

  // Get popular search terms (could be from API)
  useEffect(() => {
    if (filters.query.length > 2) {
      // Simulate API call for suggestions
      const mockSuggestions = [
        `${filters.query} act`,
        `${filters.query} judgment`,
        `${filters.query} case law`,
        `${filters.query} legal provision`
      ];
      setSuggestions(mockSuggestions);
    } else {
      setSuggestions([]);
    }
  }, [filters.query]);

  const hasActiveFilters = filters.year || filters.sortBy !== 'relevance' || filters.contentType !== 'both';

  return (
    <div className="bg-gray-800/50 rounded-lg shadow-lg border border-gray-700 backdrop-blur-sm" role="search" aria-label="Legal document search">
      {/* Main search bar */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400 focus-visible transition-all duration-200"
            value={filters.query}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            aria-label="Search legal documents"
            aria-describedby={suggestions.length > 0 ? "search-suggestions" : undefined}
            aria-expanded={suggestions.length > 0}
            aria-haspopup="listbox"
            role="combobox"
            aria-activedescendant={selectedSuggestionIndex >= 0 ? `suggestion-${selectedSuggestionIndex}` : undefined}
          />

          {/* Search suggestions dropdown */}
          {suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 bg-gray-800 border border-gray-600 rounded-lg shadow-xl mt-1 z-10 max-h-48 overflow-y-auto backdrop-blur-sm"
              role="listbox"
              id="search-suggestions"
              aria-label="Search suggestions"
            >
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  id={`suggestion-${index}`}
                  className={`w-full text-left px-4 py-2 hover:bg-gray-700/50 focus:bg-gray-700/50 focus:outline-none border-b border-gray-600 last:border-b-0 text-gray-200 hover:text-white transition-colors duration-150 ${
                    selectedSuggestionIndex === index ? 'bg-blue-600/20 text-blue-300' : ''
                  }`}
                  onClick={() => {
                    setFilters(prev => ({ ...prev, query: suggestion }));
                    onSearch({ ...filters, query: suggestion });
                    setSuggestions([]);
                    setSelectedSuggestionIndex(-1);
                    announce(`Selected: ${suggestion}`);
                  }}
                  role="option"
                  aria-selected={selectedSuggestionIndex === index}
                >
                  <Search className="inline w-4 h-4 mr-2 text-gray-400" aria-hidden="true" />
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick filter buttons */}
        <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Content type filters">
          <button
            onClick={() => {
              handleFilterChange('contentType', 'acts');
              announce('Showing acts only');
            }}
            className={`px-3 py-1 text-sm rounded-full border focus-visible transition-all duration-200 ${
              filters.contentType === 'acts'
                ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-500/20'
                : 'bg-gray-700/50 border-gray-600 text-gray-300 hover:bg-gray-600/50 hover:border-gray-500'
            }`}
            aria-pressed={filters.contentType === 'acts'}
            aria-label="Show acts only"
          >
            Acts Only
          </button>
          <button
            onClick={() => {
              handleFilterChange('contentType', 'judgments');
              announce('Showing judgments only');
            }}
            className={`px-3 py-1 text-sm rounded-full border focus-visible transition-all duration-200 ${
              filters.contentType === 'judgments'
                ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-500/20'
                : 'bg-gray-700/50 border-gray-600 text-gray-300 hover:bg-gray-600/50 hover:border-gray-500'
            }`}
            aria-pressed={filters.contentType === 'judgments'}
            aria-label="Show judgments only"
          >
            Judgments Only
          </button>
          <button
            onClick={() => {
              handleFilterChange('contentType', 'both');
              announce('Showing all content');
            }}
            className={`px-3 py-1 text-sm rounded-full border focus-visible transition-all duration-200 ${
              filters.contentType === 'both'
                ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-lg shadow-blue-500/20'
                : 'bg-gray-700/50 border-gray-600 text-gray-300 hover:bg-gray-600/50 hover:border-gray-500'
            }`}
            aria-pressed={filters.contentType === 'both'}
            aria-label="Show all content types"
          >
            All Content
          </button>
        </div>
      </div>

      {/* Advanced filters toggle */}
      {showAdvanced && (
        <div className="border-t border-gray-600 px-4 py-3">
          <button
            onClick={() => {
              setIsAdvancedOpen(!isAdvancedOpen);
              announce(isAdvancedOpen ? 'Advanced filters collapsed' : 'Advanced filters expanded');
            }}
            className="flex items-center text-sm text-gray-300 hover:text-white focus-visible transition-colors duration-200"
            aria-expanded={isAdvancedOpen}
            aria-controls="advanced-filters"
            aria-label={`${isAdvancedOpen ? 'Hide' : 'Show'} advanced search filters`}
          >
            <Filter className="w-4 h-4 mr-1" aria-hidden="true" />
            Advanced Filters
            {hasActiveFilters && (
              <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full animate-pulse" aria-label="Active filters applied"></span>
            )}
          </button>
        </div>
      )}

      {/* Advanced filters panel */}
      {isAdvancedOpen && (
        <div
          id="advanced-filters"
          className="border-t border-gray-600 p-4 bg-gray-800/30 backdrop-blur-sm"
          role="region"
          aria-label="Advanced search filters"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Year filter */}
            <div>
              <label
                htmlFor="year-filter"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Year
              </label>
              <input
                id="year-filter"
                type="number"
                placeholder="e.g., 2023"
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400 focus-visible transition-all duration-200"
                value={filters.year}
                onChange={(e) => {
                  handleFilterChange('year', e.target.value);
                  announce(`Year filter set to ${e.target.value || 'none'}`);
                }}
                min="1900"
                max={new Date().getFullYear()}
                aria-describedby="year-filter-help"
              />
              <div id="year-filter-help" className="sr-only">
                Enter a year between 1900 and {new Date().getFullYear()} to filter documents by publication year
              </div>
            </div>

            {/* Sort options */}
            <div>
              <label
                htmlFor="sort-filter"
                className="block text-sm font-medium text-gray-300 mb-1"
              >
                Sort By
              </label>
              <select
                id="sort-filter"
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white focus-visible transition-all duration-200"
                value={filters.sortBy}
                onChange={(e) => {
                  handleFilterChange('sortBy', e.target.value as SearchFilters['sortBy']);
                  announce(`Sorted by ${e.target.value.replace('_', ' ')}`);
                }}
                aria-describedby="sort-filter-help"
              >
                <option value="relevance" className="bg-gray-700 text-white">Relevance</option>
                <option value="title_asc" className="bg-gray-700 text-white">Title A-Z</option>
                <option value="date_desc" className="bg-gray-700 text-white">Newest First</option>
                <option value="date_asc" className="bg-gray-700 text-white">Oldest First</option>
              </select>
              <div id="sort-filter-help" className="sr-only">
                Choose how to sort the search results
              </div>
            </div>

            {/* Clear filters */}
            <div className="flex items-end">
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-md border border-red-800/50 transition-all duration-200"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Active filters display */}
          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm text-gray-400">Active filters:</span>
              {filters.year && (
                <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-900/30 text-blue-300 rounded-full border border-blue-700/50">
                  Year: {filters.year}
                  <button
                    onClick={() => handleFilterChange('year', '')}
                    className="ml-1 hover:bg-blue-800/30 rounded-full p-0.5 transition-colors duration-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {filters.sortBy !== 'relevance' && (
                <span className="inline-flex items-center px-2 py-1 text-xs bg-green-900/30 text-green-300 rounded-full border border-green-700/50">
                  Sort: {filters.sortBy.replace('_', ' ')}
                  <button
                    onClick={() => handleFilterChange('sortBy', 'relevance')}
                    className="ml-1 hover:bg-green-800/30 rounded-full p-0.5 transition-colors duration-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}