import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Copy, Share2, Bookmark, ExternalLink, Search, Highlighter, MessageSquare, X, Download, Printer } from 'lucide-react';

interface RichContentProps {
  title?: string;
  number?: string;
  content: string;
  className?: string;
  expandable?: boolean;
  maxLength?: number;
  showActions?: boolean;
  onBookmark?: () => void;
  onShare?: () => void;
  onCopy?: () => void;
  highlightText?: string;
  enableSearch?: boolean;
  enableAnnotations?: boolean;
}

export const RichContent: React.FC<RichContentProps> = ({
  title,
  number,
  content,
  className = '',
  expandable = true,
  maxLength = 500,
  showActions = true,
  onBookmark,
  onShare,
  onCopy,
  highlightText,
  enableSearch = false,
  enableAnnotations = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [annotations, setAnnotations] = useState<any[]>([]);
  const [showAnnotationPanel, setShowAnnotationPanel] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [annotationType, setAnnotationType] = useState<'note' | 'highlight'>('note');
  const [annotationContent, setAnnotationContent] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  const shouldTruncate = expandable && content.length > maxLength;
  const displayContent = shouldTruncate && !isExpanded
    ? content.substring(0, maxLength) + '...'
    : content;

  // Enhanced highlighting for search terms and legal content
  const highlightContent = (text: string, highlight: string) => {
    if (!highlight || highlight.trim() === '') return formatLegalContent(text);

    const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');

    // Split content into paragraphs first, then highlight within each
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim());

    return paragraphs.map((paragraph, paraIndex) => {
      const trimmedPara = paragraph.trim();
      const parts = trimmedPara.split(regex);

      const highlightedParagraph = parts.map((part, index) =>
        regex.test(part) ? (
          <mark key={`${paraIndex}-${index}`} className="bg-yellow-400/60 text-black px-2 py-0.5 rounded-md font-semibold border border-yellow-300/50">
            {part}
          </mark>
        ) : (
          part
        )
      );

      // Apply the same formatting logic as formatLegalContent but with highlighted text

      // Check if paragraph looks like a heading
      if (trimmedPara.length < 100 && (trimmedPara.includes('CHAPTER') || trimmedPara.includes('SECTION') || /^\d+\./.test(trimmedPara))) {
        return (
          <h4 key={paraIndex} className="text-lg font-bold text-blue-300 mt-6 mb-3 first:mt-0">
            {highlightedParagraph}
          </h4>
        );
      }

      // Check for numbered sections
      if (/^\(\d+\)/.test(trimmedPara)) {
        return (
          <div key={paraIndex} className="ml-4 mt-4 first:mt-0">
            <p className="text-gray-200 leading-relaxed">{highlightedParagraph}</p>
          </div>
        );
      }

      // Regular paragraph
      return (
        <p key={paraIndex} className="text-gray-200 leading-relaxed mt-4 first:mt-0">
          {highlightedParagraph}
        </p>
      );
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      onCopy?.();
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Handle text selection for annotations
  const handleTextSelection = () => {
    if (!enableAnnotations) return;

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const selectedText = selection.toString().trim();
      if (selectedText.length > 0) {
        setSelectedText(selectedText);
        setShowAnnotationPanel(true);
        setAnnotationContent('');
        setAnnotationType('note');
      }
    }
  };

  // Add new annotation
  const addAnnotation = () => {
    if (!annotationContent.trim()) return;

    const newAnnotation = {
      id: `annotation_${Date.now()}`,
      type: annotationType,
      content: annotationContent,
      selectedText: selectedText,
      timestamp: Date.now(),
      color: annotationType === 'highlight' ? '#fbbf24' : '#60a5fa'
    };

    setAnnotations(prev => [...prev, newAnnotation]);
    setAnnotationContent('');
    setSelectedText('');
    setShowAnnotationPanel(false);

    // Clear selection
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
  };

  // Format legal content with better structure
  const formatLegalContent = (text: string) => {
    // Split by double line breaks to identify paragraphs
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim());

    return paragraphs.map((paragraph, index) => {
      const trimmedPara = paragraph.trim();

      // Check if paragraph looks like a heading
      if (trimmedPara.length < 100 && (trimmedPara.includes('CHAPTER') || trimmedPara.includes('SECTION') || /^\d+\./.test(trimmedPara))) {
        return (
          <h4 key={index} className="text-xl font-bold text-blue-300 mt-8 mb-4 first:mt-0 border-b border-blue-500/30 pb-2">
            {trimmedPara}
          </h4>
        );
      }

      // Check for numbered sections
      if (/^\(\d+\)/.test(trimmedPara)) {
        return (
          <div key={index} className="ml-6 mt-6 first:mt-0 pl-4 border-l-2 border-gray-600/50">
            <p className="text-gray-100 leading-relaxed text-lg">{trimmedPara}</p>
          </div>
        );
      }

      // Regular paragraph
      return (
        <p key={index} className="text-gray-100 leading-relaxed mt-6 first:mt-0 text-lg indent-4">
          {trimmedPara}
        </p>
      );
    });
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    onBookmark?.();
  };

  return (
    <div className={`bg-gray-800 rounded-lg border border-gray-700 overflow-hidden ${className}`}>
      {/* Header */}
      {(title || number) && (
        <div className="px-8 py-6 border-b border-gray-600/50 bg-gradient-to-r from-gray-800/80 to-gray-700/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {number && (
                <span className="text-sm font-mono text-blue-300 bg-blue-500/20 px-3 py-1.5 rounded-lg border border-blue-400/30 font-semibold">
                  {number}
                </span>
              )}
              {title && (
                <h3 className="text-xl font-bold text-white">{title}</h3>
              )}
            </div>

            {/* Search and Actions */}
            <div className="flex items-center gap-2 flex-1">
              {enableSearch && (
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search in document..."
                    value={localSearchQuery}
                    onChange={(e) => setLocalSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                </div>
              )}

              {showActions && (
                <div className="flex items-center gap-1">
                  {enableAnnotations && (
                    <div className="flex items-center gap-1 mr-2">
                      <Highlighter className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-400">Select text to annotate</span>
                      {annotations.length > 0 && (
                        <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">
                          {annotations.length}
                        </span>
                      )}
                    </div>
                  )}

                  <button
                    onClick={handleBookmark}
                    className={`p-2 rounded-md transition-colors ${
                      isBookmarked
                        ? 'text-yellow-400 hover:text-yellow-300 bg-yellow-600/20'
                        : 'text-gray-400 hover:text-gray-300 hover:bg-gray-700'
                    }`}
                    title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={onShare}
                    className="p-2 rounded-md text-gray-400 hover:text-gray-300 hover:bg-gray-700 transition-colors"
                    title="Share this section"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleCopy}
                    className="p-2 rounded-md text-gray-400 hover:text-gray-300 hover:bg-gray-700 transition-colors"
                    title="Copy to clipboard"
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="p-2 rounded-md text-gray-400 hover:text-gray-300 hover:bg-gray-700 transition-colors"
                    title="Print document"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      const element = document.createElement('a');
                      const file = new Blob([content], { type: 'text/plain' });
                      element.href = URL.createObjectURL(file);
                      element.download = `${title || 'document'}.txt`;
                      document.body.appendChild(element);
                      element.click();
                      document.body.removeChild(element);
                    }}
                    className="p-2 rounded-md text-gray-400 hover:text-gray-300 hover:bg-gray-700 transition-colors"
                    title="Download as text file"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-8">
        <div
          ref={contentRef}
          className="prose prose-invert max-w-none"
          onMouseUp={handleTextSelection}
        >
          <div className="font-serif text-lg leading-relaxed space-y-8 text-gray-100">
            {localSearchQuery || highlightText ?
              highlightContent(displayContent, localSearchQuery || highlightText || '') :
              formatLegalContent(displayContent)
            }
          </div>
        </div>

        {/* Expand/Collapse Button */}
        {shouldTruncate && (
          <div className="mt-4 pt-4 border-t border-gray-700">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show More ({content.length - maxLength} characters)
                </>
              )}
            </button>
          </div>
        )}

        {/* Saved Annotations */}
        {enableAnnotations && annotations.length > 0 && (
          <div className="mt-4 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Annotations ({annotations.length})
              </h4>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {annotations.map((annotation) => (
                <div key={annotation.id} className="bg-gray-600/50 rounded p-3">
                  <div className="flex items-center gap-2 mb-2">
                    {annotation.type === 'note' ? (
                      <MessageSquare className="w-4 h-4 text-blue-400" />
                    ) : (
                      <Highlighter className="w-4 h-4 text-yellow-400" />
                    )}
                    <span className="text-xs text-gray-400 capitalize">{annotation.type}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(annotation.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-200 mb-2">
                    "{annotation.selectedText}"
                  </div>
                  <div className="text-sm text-gray-300">
                    {annotation.content}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Annotation Panel */}
        {enableAnnotations && showAnnotationPanel && (
          <div className="mt-4 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Add Annotation
              </h4>
              <button
                onClick={() => setShowAnnotationPanel(false)}
                className="p-1 rounded hover:bg-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Selected Text:</label>
                <div className="p-2 bg-gray-600 rounded text-sm text-gray-200 max-h-20 overflow-y-auto">
                  "{selectedText}"
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-2">Type:</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAnnotationType('note')}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                      annotationType === 'note'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    Note
                  </button>
                  <button
                    onClick={() => setAnnotationType('highlight')}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                      annotationType === 'highlight'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    }`}
                  >
                    <Highlighter className="w-4 h-4" />
                    Highlight
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Your annotation:</label>
                <textarea
                  value={annotationContent}
                  onChange={(e) => setAnnotationContent(e.target.value)}
                  placeholder={`Add a ${annotationType}...`}
                  className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none text-sm"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowAnnotationPanel(false)}
                  className="px-3 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addAnnotation}
                  disabled={!annotationContent.trim()}
                  className="px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add {annotationType}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Section Component
interface SectionProps {
  section: {
    section_no: string;
    heading: string;
    text: string;
  };
  isSelected?: boolean;
  onClick?: () => void;
  highlightText?: string;
  className?: string;
  id?: string;
}

export const Section: React.FC<SectionProps> = ({
  section,
  isSelected = false,
  onClick,
  highlightText,
  className = '',
  id
}) => {
  return (
    <div
      id={id}
      className={`cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'ring-2 ring-blue-500 bg-blue-600/10'
          : 'hover:bg-gray-700/30'
      } ${className}`}
      onClick={onClick}
    >
      <RichContent
        number={section.section_no}
        title={section.heading}
        content={section.text}
        highlightText={highlightText}
        expandable={true}
        maxLength={300}
        showActions={false}
      />
    </div>
  );
};

// Content Overview Card
interface ContentOverviewCardProps {
  title: string;
  content: string;
  type?: 'summary' | 'key-points' | 'timeline' | 'related';
  className?: string;
}

export const ContentOverviewCard: React.FC<ContentOverviewCardProps> = ({
  title,
  content,
  type = 'summary',
  className = ''
}) => {
  const getIcon = () => {
    switch (type) {
      case 'summary':
        return '📄';
      case 'key-points':
        return '🎯';
      case 'timeline':
        return '⏰';
      case 'related':
        return '🔗';
      default:
        return '📄';
    }
  };

  return (
    <div className={`bg-gray-800 rounded-lg border border-gray-700 p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{getIcon()}</span>
        <h4 className="font-semibold text-white">{title}</h4>
      </div>
      <p className="text-gray-300 text-sm leading-relaxed">{content}</p>
    </div>
  );
};

// Reading Progress Indicator
interface ReadingProgressProps {
  progress: number;
  className?: string;
}

export const ReadingProgress: React.FC<ReadingProgressProps> = ({
  progress,
  className = ''
}) => {
  return (
    <div className={`fixed top-0 left-0 right-0 z-50 ${className}`}>
      <div className="h-1 bg-gray-700">
        <div
          className="h-full bg-blue-500 transition-all duration-300 ease-out"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
};

export default RichContent;