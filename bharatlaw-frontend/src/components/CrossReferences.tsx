import React, { useState, useEffect, useMemo } from 'react';
import { ExternalLink, FileText, BookOpen, Search } from 'lucide-react';

interface CrossReference {
  id: string;
  type: 'act' | 'judgment' | 'section' | 'citation';
  title: string;
  citation?: string;
  relevance: 'high' | 'medium' | 'low';
  context: string;
  url?: string;
}

interface CrossReferencesProps {
  content: string;
  documentType: 'act' | 'judgment';
  documentId: string;
  className?: string;
}

export const CrossReferences: React.FC<CrossReferencesProps> = ({
  content,
  documentType,
  documentId,
  className = ''
}) => {
  const [references, setReferences] = useState<CrossReference[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // Extract potential cross-references from content
  const extractReferences = useMemo(() => {
    const refs: CrossReference[] = [];
    const contentLower = content.toLowerCase();

    // Patterns for different types of references
    const patterns = {
      actReferences: [
        /section\s+(\d+)(?:\s+of\s+the\s+([^,\n]+?))?(?:\s+act(?:\s+of\s+(\d+))?)*/gi,
        /under\s+section\s+(\d+)/gi,
        /pursuant\s+to\s+section\s+(\d+)/gi
      ],
      citationReferences: [
        /cited\s+in\s+([^,\n]+?)(?:\s*\([^)]*\))?/gi,
        /see\s+also\s+([^,\n]+?)(?:\s*\([^)]*\))?/gi,
        /\(\s*([^)]+?)\s*\)/gi
      ],
      actNames: [
        /the\s+([^,\n]+?)\s+act(?:\s+of\s+(\d+))?/gi,
        /([^,\n]+?)\s+act/gi
      ]
    };

    // Extract section references
    patterns.actReferences.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const sectionNum = match[1];
        const actName = match[2] || match[3];
        if (sectionNum) {
          refs.push({
            id: `section-${sectionNum}`,
            type: 'section',
            title: `Section ${sectionNum}${actName ? ` of ${actName}` : ''}`,
            relevance: 'high',
            context: match[0],
            url: actName ? `/library?query=${encodeURIComponent(actName)}` : undefined
          });
        }
      }
    });

    // Extract citation references
    patterns.citationReferences.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const citation = match[1];
        if (citation && citation.length > 5) { // Avoid very short matches
          refs.push({
            id: `citation-${citation.replace(/\s+/g, '-').toLowerCase()}`,
            type: 'citation',
            title: citation.trim(),
            relevance: 'medium',
            context: match[0]
          });
        }
      }
    });

    // Extract act name references
    patterns.actNames.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const actName = match[1];
        if (actName && actName.length > 3 && !actName.includes('this') && !actName.includes('the')) {
          refs.push({
            id: `act-${actName.replace(/\s+/g, '-').toLowerCase()}`,
            type: 'act',
            title: `${actName} Act`,
            relevance: 'high',
            context: match[0],
            url: `/library?query=${encodeURIComponent(actName + ' act')}`
          });
        }
      }
    });

    // Remove duplicates based on title
    const uniqueRefs = refs.filter((ref, index, self) =>
      index === self.findIndex(r => r.title === ref.title)
    );

    // Sort by relevance
    uniqueRefs.sort((a, b) => {
      const relevanceOrder = { high: 3, medium: 2, low: 1 };
      return relevanceOrder[b.relevance] - relevanceOrder[a.relevance];
    });

    return uniqueRefs.slice(0, 10); // Limit to top 10 references
  }, [content]);

  useEffect(() => {
    setReferences(extractReferences);
  }, [extractReferences]);

  const getRelevanceColor = (relevance: string) => {
    switch (relevance) {
      case 'high': return 'text-green-400 bg-green-600/20';
      case 'medium': return 'text-yellow-400 bg-yellow-600/20';
      case 'low': return 'text-gray-400 bg-gray-600/20';
      default: return 'text-gray-400 bg-gray-600/20';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'act': return <BookOpen className="w-4 h-4" />;
      case 'judgment': return <FileText className="w-4 h-4" />;
      case 'section': return <Search className="w-4 h-4" />;
      case 'citation': return <ExternalLink className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const displayedReferences = showAll ? references : references.slice(0, 5);

  if (references.length === 0) {
    return null;
  }

  return (
    <div className={`bg-gray-800 rounded-lg border border-gray-700 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <ExternalLink className="w-5 h-5 text-blue-400" />
          Cross References
        </h3>
        <span className="text-sm text-gray-400">
          {references.length} found
        </span>
      </div>

      <div className="space-y-3">
        {displayedReferences.map((ref) => (
          <div
            key={ref.id}
            className="flex items-start gap-3 p-3 bg-gray-700/30 rounded-md hover:bg-gray-700/50 transition-colors"
          >
            <div className="flex-shrink-0 mt-0.5">
              {getTypeIcon(ref.type)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-white truncate">
                  {ref.title}
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${getRelevanceColor(ref.relevance)}`}>
                  {ref.relevance}
                </span>
              </div>

              <p className="text-xs text-gray-400 mb-2 line-clamp-2">
                "{ref.context}"
              </p>

              {ref.url && (
                <a
                  href={ref.url}
                  className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="w-3 h-3" />
                  View related content
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {references.length > 5 && (
        <div className="mt-4 pt-3 border-t border-gray-700">
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            {showAll ? 'Show less' : `Show ${references.length - 5} more references`}
          </button>
        </div>
      )}
    </div>
  );
};

// Quick Reference Component for inline references
interface QuickReferenceProps {
  text: string;
  className?: string;
}

export const QuickReference: React.FC<QuickReferenceProps> = ({
  text,
  className = ''
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Simple pattern matching for section references
  const sectionMatch = text.match(/section\s+(\d+)/i);
  const actMatch = text.match(/([^,\n]+?)\s+act/i);

  if (!sectionMatch && !actMatch) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      className={`relative cursor-help ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {text}

      {isHovered && (
        <div className="absolute bottom-full left-0 mb-2 p-3 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-50 max-w-xs">
          <div className="text-sm text-white">
            {sectionMatch && (
              <div className="mb-2">
                <span className="font-medium text-blue-400">Section {sectionMatch[1]}</span>
                {actMatch && <span className="text-gray-300"> of {actMatch[1]}</span>}
              </div>
            )}
            <div className="text-xs text-gray-400">
              Click to search for related content
            </div>
          </div>
          <div className="absolute top-full left-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-800"></div>
        </div>
      )}
    </span>
  );
};

export default CrossReferences;