import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Highlighter, StickyNote, X, Edit3, Trash2, Save, Plus } from 'lucide-react';

interface Annotation {
  id: string;
  type: 'note' | 'highlight' | 'comment';
  content: string;
  position: {
    start: number;
    end: number;
    text: string;
  };
  documentId: string;
  sectionId?: string;
  timestamp: number;
  color?: string;
}

interface AnnotationSystemProps {
  documentId: string;
  sectionId?: string;
  content: string;
  className?: string;
}

export const AnnotationSystem: React.FC<AnnotationSystemProps> = ({
  documentId,
  sectionId,
  content,
  className = ''
}) => {
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [selectedText, setSelectedText] = useState('');
  const [showAnnotationPanel, setShowAnnotationPanel] = useState(false);
  const [annotationType, setAnnotationType] = useState<'note' | 'highlight' | 'comment'>('note');
  const [annotationContent, setAnnotationContent] = useState('');
  const [editingAnnotation, setEditingAnnotation] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Load annotations from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`annotations_${documentId}`);
      if (stored) {
        const parsedAnnotations = JSON.parse(stored);
        setAnnotations(parsedAnnotations);
      }
    } catch (error) {
      console.error('Error loading annotations:', error);
    }
  }, [documentId]);

  // Save annotations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`annotations_${documentId}`, JSON.stringify(annotations));
    } catch (error) {
      console.error('Error saving annotations:', error);
    }
  }, [annotations, documentId]);

  // Handle text selection
  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const selectedText = selection.toString().trim();
      if (selectedText.length > 0) {
        setSelectedText(selectedText);
        setShowAnnotationPanel(true);
      }
    }
  };

  // Add new annotation
  const addAnnotation = () => {
    if (!annotationContent.trim()) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const startContainer = range.startContainer;
    const endContainer = range.endContainer;

    // Calculate position (simplified - in a real implementation you'd use a more robust method)
    const startOffset = range.startOffset;
    const endOffset = range.endOffset;

    const newAnnotation: Annotation = {
      id: `annotation_${Date.now()}`,
      type: annotationType,
      content: annotationContent,
      position: {
        start: startOffset,
        end: endOffset,
        text: selectedText
      },
      documentId,
      sectionId,
      timestamp: Date.now(),
      color: getAnnotationColor(annotationType)
    };

    setAnnotations(prev => [...prev, newAnnotation]);
    setAnnotationContent('');
    setSelectedText('');
    setShowAnnotationPanel(false);

    // Clear selection
    selection.removeAllRanges();
  };

  // Update annotation
  const updateAnnotation = (id: string, newContent: string) => {
    setAnnotations(prev =>
      prev.map(ann =>
        ann.id === id ? { ...ann, content: newContent } : ann
      )
    );
    setEditingAnnotation(null);
  };

  // Delete annotation
  const deleteAnnotation = (id: string) => {
    setAnnotations(prev => prev.filter(ann => ann.id !== id));
  };

  // Get color for annotation type
  const getAnnotationColor = (type: string) => {
    switch (type) {
      case 'highlight': return '#fbbf24'; // yellow
      case 'note': return '#60a5fa'; // blue
      case 'comment': return '#34d399'; // green
      default: return '#6b7280'; // gray
    }
  };

  // Get icon for annotation type
  const getAnnotationIcon = (type: string) => {
    switch (type) {
      case 'highlight': return <Highlighter className="w-4 h-4" />;
      case 'note': return <StickyNote className="w-4 h-4" />;
      case 'comment': return <MessageSquare className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  // Render highlighted content with annotations
  const renderAnnotatedContent = () => {
    // This is a simplified implementation
    // In a real-world scenario, you'd need more sophisticated text highlighting
    return (
      <div
        ref={contentRef}
        onMouseUp={handleTextSelection}
        className="relative"
      >
        {content}

        {/* Render annotation highlights */}
        {annotations
          .filter(ann => ann.type === 'highlight')
          .map(annotation => (
            <div
              key={annotation.id}
              className="absolute pointer-events-none"
              style={{
                backgroundColor: annotation.color + '40',
                // Position calculation would be more complex in real implementation
              }}
            />
          ))}
      </div>
    );
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Annotation Panel */}
      {showAnnotationPanel && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-white">Add Annotation</h4>
            <button
              onClick={() => setShowAnnotationPanel(false)}
              className="p-1 rounded hover:bg-gray-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {/* Selected Text Preview */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Selected Text:</label>
              <div className="p-2 bg-gray-700 rounded text-sm text-gray-200 max-h-20 overflow-y-auto">
                "{selectedText}"
              </div>
            </div>

            {/* Annotation Type */}
            <div>
              <label className="block text-xs text-gray-400 mb-2">Type:</label>
              <div className="flex gap-2">
                {[
                  { type: 'note' as const, label: 'Note', icon: StickyNote },
                  { type: 'highlight' as const, label: 'Highlight', icon: Highlighter },
                  { type: 'comment' as const, label: 'Comment', icon: MessageSquare }
                ].map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setAnnotationType(type)}
                    className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                      annotationType === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Annotation Content */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Your annotation:</label>
              <textarea
                value={annotationContent}
                onChange={(e) => setAnnotationContent(e.target.value)}
                placeholder={`Add a ${annotationType}...`}
                className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
              />
            </div>

            {/* Actions */}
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

      {/* Annotations List */}
      {annotations.length > 0 && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Annotations ({annotations.length})
            </h4>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto">
            {annotations.map(annotation => (
              <div
                key={annotation.id}
                className="p-3 bg-gray-700/30 rounded-md border-l-4"
                style={{ borderLeftColor: annotation.color }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getAnnotationIcon(annotation.type)}
                    <span className="text-xs text-gray-400 capitalize">
                      {annotation.type}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(annotation.timestamp).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingAnnotation(annotation.id)}
                      className="p-1 rounded hover:bg-gray-600 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => deleteAnnotation(annotation.id)}
                      className="p-1 rounded hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {editingAnnotation === annotation.id ? (
                  <div className="space-y-2">
                    <textarea
                      defaultValue={annotation.content}
                      className="w-full p-2 bg-gray-600 border border-gray-500 rounded text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                      rows={2}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          const textarea = e.target as HTMLTextAreaElement;
                          updateAnnotation(annotation.id, textarea.value);
                        } else if (e.key === 'Escape') {
                          setEditingAnnotation(null);
                        }
                      }}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingAnnotation(null)}
                        className="px-2 py-1 text-xs text-gray-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={(e) => {
                          const textarea = e.currentTarget.previousElementSibling?.previousElementSibling as HTMLTextAreaElement;
                          updateAnnotation(annotation.id, textarea.value);
                        }}
                        className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-200">{annotation.content}</p>
                )}

                <div className="mt-2 text-xs text-gray-500">
                  "{annotation.position.text}"
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content with Selection Handler */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Document Content</h3>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Highlighter className="w-4 h-4" />
            <span>Select text to add annotations</span>
          </div>
        </div>

        <div className="text-gray-200 leading-relaxed">
          {renderAnnotatedContent()}
        </div>
      </div>
    </div>
  );
};

// Annotation Toolbar Component
interface AnnotationToolbarProps {
  onAnnotationTypeChange?: (type: 'note' | 'highlight' | 'comment') => void;
  selectedType?: 'note' | 'highlight' | 'comment';
  className?: string;
}

export const AnnotationToolbar: React.FC<AnnotationToolbarProps> = ({
  onAnnotationTypeChange,
  selectedType = 'note',
  className = ''
}) => {
  return (
    <div className={`flex items-center gap-2 p-2 bg-gray-800 border border-gray-700 rounded-lg ${className}`}>
      <span className="text-sm text-gray-400 mr-2">Annotation:</span>
      {[
        { type: 'note' as const, label: 'Note', icon: StickyNote, color: 'blue' },
        { type: 'highlight' as const, label: 'Highlight', icon: Highlighter, color: 'yellow' },
        { type: 'comment' as const, label: 'Comment', icon: MessageSquare, color: 'green' }
      ].map(({ type, label, icon: Icon, color }) => (
        <button
          key={type}
          onClick={() => onAnnotationTypeChange?.(type)}
          className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
            selectedType === type
              ? `bg-${color}-600 text-white`
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
};

export default AnnotationSystem;