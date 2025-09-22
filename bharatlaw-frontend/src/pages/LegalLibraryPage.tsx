import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { VirtualizedList } from '../components/VirtualizedList';
import { AdvancedSearch } from '../components/AdvancedSearch';
import { ContentSkeleton } from '../components/LoadingSkeleton';
import ErrorBoundary from '../components/ErrorBoundary';
import { DocumentLayout } from '../components/DocumentLayout';
import { SmartTOC, TOCSection } from '../components/SmartTOC';
import { RichContent, Section } from '../components/RichContent';
import { CrossReferences } from '../components/CrossReferences';
import { AnnotationSystem } from '../components/AnnotationSystem';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';


// Import SearchFilters type
type SearchFilters = {
  query: string;
  year: string;
  sortBy: 'relevance' | 'title_asc' | 'date_desc' | 'date_asc';
  contentType: 'acts' | 'judgments' | 'both';
  dateRange?: {
    start: string;
    end: string;
  };
};

// --- Interfaces ---
interface Section {
  section_no: string;
  heading: string;
  text: string;
}

interface Chapter {
  name: string;
  sections: Section[];
}

interface ActSummary {
  title: string;
  id: string;
  enactment_date: string;
  file_name: string;
}

interface ActDetailType {
  title: string;
  id: string;
  enactment_date: string;
  preamble: string;
  chapters: Chapter[];
  file_name: string;
}

interface Judgment {
  case_title: string;
  judgment_date: string;
  year: number;
  citation: string;
  source_file: string;
  id: number;
  court?: string;
}

interface JudgmentDetailType {
  case_title: string;
  judgment_date: string;
  year: number;
  citation: string;
  source_file: string;
  id: number;
  headnotes: string;
  full_text: string;
  court?: string;
  acts_cited?: any[];
  sections_cited?: any[];
  summary?: string;
}

const ITEMS_PER_PAGE = 12;

const LegalLibraryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'acts' | 'judgments'>('acts');
  const [acts, setActs] = useState<ActSummary[]>([]);
  const [judgments, setJudgments] = useState<Judgment[]>([]);
  const [selectedActFileName, setSelectedActFileName] = useState<string | null>(null);
  const [selectedJudgmentId, setSelectedJudgmentId] = useState<number | null>(null);
  const [selectedActDetail, setSelectedActDetail] = useState<ActDetailType | null>(null);
  const [selectedJudgmentDetail, setSelectedJudgmentDetail] = useState<JudgmentDetailType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [isFilterVisible, setIsFilterVisible] = useState(true);

  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    query: '',
    year: '',
    sortBy: 'relevance',
    contentType: 'both'
  });

  const handleSearch = useCallback((filters: typeof searchFilters) => {
    setSearchFilters(filters);
    setCurrentPage(1);
    if (filters.contentType === 'acts') {
      setActiveTab('acts');
    } else if (filters.contentType === 'judgments') {
      setActiveTab('judgments');
    }
  }, []);

  const handleFilter = useCallback((filters: Partial<typeof searchFilters>) => {
    setSearchFilters(prev => ({ ...prev, ...filters }));
    setCurrentPage(1);
    if (filters.contentType === 'acts') {
      setActiveTab('acts');
    } else if (filters.contentType === 'judgments') {
      setActiveTab('judgments');
    }
  }, []);

  const handlePageChange = useCallback(async (page: number) => {
    if (loading) return;

    setLoading(true);
    setError(null);
    const skip = (page - 1) * ITEMS_PER_PAGE;

    let url = activeTab === 'acts'
    ? `${API_BASE_URL}/api/acts?skip=${skip}&limit=${ITEMS_PER_PAGE}`
    : `${API_BASE_URL}/api/judgments?skip=${skip}&limit=${ITEMS_PER_PAGE}`;

    if (searchFilters.query) {
      url += `&search_query=${encodeURIComponent(searchFilters.query)}`;
    }
    if (searchFilters.year) {
      url += `&year=${searchFilters.year}`;
    }
    if (searchFilters.sortBy) {
      url += `&sort_by=${searchFilters.sortBy}`;
    }

    try {
      const response = await axios.get(url);
      if (activeTab === 'acts') {
        setActs(response.data.acts || []);
        setTotalCount(response.data.total_count || 0);
      } else {
        setJudgments(response.data.judgments || []);
        setTotalCount(response.data.total_count || 0);
      }
      setCurrentPage(page);
      setHasNextPage((response.data.acts?.length === ITEMS_PER_PAGE) || (response.data.judgments?.length === ITEMS_PER_PAGE));
    } catch (err) {
      setError(`Failed to load page ${page}.`);
    } finally {
      setLoading(false);
    }
  }, [loading, activeTab, searchFilters]);

  const handleNextPage = useCallback(() => {
    if (hasNextPage && !loading) {
      handlePageChange(currentPage + 1);
    }
  }, [hasNextPage, loading, currentPage, handlePageChange]);

  const handlePrevPage = useCallback(() => {
    if (currentPage > 1 && !loading) {
      handlePageChange(currentPage - 1);
    }
  }, [currentPage, loading, handlePageChange]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      const skip = 0;

      let url = activeTab === 'acts'
      ? `${API_BASE_URL}/api/acts?skip=${skip}&limit=${ITEMS_PER_PAGE}`
      : `${API_BASE_URL}/api/judgments?skip=${skip}&limit=${ITEMS_PER_PAGE}`;
      
      if (searchFilters.query) {
        url += `&search_query=${encodeURIComponent(searchFilters.query)}`;
      }
      if (searchFilters.year) {
        url += `&year=${searchFilters.year}`;
      }
      if (searchFilters.sortBy) {
        url += `&sort_by=${searchFilters.sortBy}`;
      }

      try {
        const response = await axios.get(url);
        if (activeTab === 'acts') {
          setActs(response.data.acts || []);
          setTotalCount(response.data.total_count || 0);
        } else {
          setJudgments(response.data.judgments || []);
          setTotalCount(response.data.total_count || 0);
        }
        setHasNextPage(response.data.acts?.length === ITEMS_PER_PAGE || response.data.judgments?.length === ITEMS_PER_PAGE);
        setCurrentPage(1);
      } catch (err) {
        setError(`Failed to fetch ${activeTab}.`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchFilters, activeTab]);

  useEffect(() => {
    const fetchActDetail = async () => {
      if (!selectedActFileName) {
        setSelectedActDetail(null);
        return;
      }

      setLoadingDetail(true);
      setError(null);
      try {
        const response = await axios.get<ActDetailType>(
          `${API_BASE_URL}/api/acts/${selectedActFileName}`
        );
        setSelectedActDetail(response.data);
      } catch (err) {
        setError('Failed to fetch act details.');
      } finally {
        setLoadingDetail(false);
      }
    };

    if (activeTab === 'acts') fetchActDetail();
  }, [selectedActFileName, activeTab]);

  useEffect(() => {
    const fetchJudgmentDetail = async () => {
      if (!selectedJudgmentId) {
        setSelectedJudgmentDetail(null);
        return;
      }

      setLoadingDetail(true);
      setError(null);
      try {
        const response = await axios.get<JudgmentDetailType>(
          `${API_BASE_URL}/api/judgments/${selectedJudgmentId}`
        );
        setSelectedJudgmentDetail(response.data);
      } catch (err) {
        setError('Failed to fetch judgment details.');
      } finally {
        setLoadingDetail(false);
      }
    };

    if (activeTab === 'judgments') fetchJudgmentDetail();
  }, [selectedJudgmentId, activeTab]);

  const handleSelectAct = (act: ActSummary) => {
    setSelectedActFileName(act.file_name);
    setSelectedJudgmentId(null);
  };

  const handleSelectJudgment = (judgment: Judgment) => {
    setSelectedJudgmentId(judgment.id);
    setSelectedActFileName(null);
  };

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const createTOCItems = () => {
    if (activeTab === 'acts' && selectedActDetail) {
      return selectedActDetail.chapters.flatMap((chapter, chapterIndex) =>
        chapter.sections.map((section, sectionIndex) => ({
          id: `${chapterIndex}-${sectionIndex}`,
          number: section.section_no,
          title: section.heading,
          level: 1,
          content: section.text.substring(0, 100) + '...'
        }))
      );
    } else if (activeTab === 'judgments' && selectedJudgmentDetail) {
      return [
        {
          id: 'headnotes',
          title: 'Headnotes',
          level: 0,
          content: selectedJudgmentDetail.headnotes?.substring(0, 100) + '...'
        },
        {
          id: 'full-text',
          title: 'Full Text',
          level: 0,
          content: selectedJudgmentDetail.full_text?.substring(0, 100) + '...'
        }
      ];
    }
    return [];
  };

  const tocItems = createTOCItems();

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-gray-700">
        <div className="flex bg-gray-800/80 rounded-xl p-1.5 border border-gray-600/50">
          <button
            onClick={() => setActiveTab('acts')}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
              activeTab === 'acts'
                ? 'bg-gradient-to-r from-gold to-yellow-500 text-white shadow-lg shadow-gold/25'
                : 'text-gray-300 hover:text-white hover:bg-gray-700/60'
            }`}
          >
            📋 Acts
          </button>
          <button
            onClick={() => setActiveTab('judgments')}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
              activeTab === 'judgments'
                ? 'bg-gradient-to-r from-gold to-yellow-500 text-white shadow-lg shadow-gold/25'
                : 'text-gray-300 hover:text-white hover:bg-gray-700/60'
            }`}
          >
            ⚖️ Judgments
          </button>
        </div>
      </div>

      <div className="p-6 border-b border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            🔍 Search & Filters
          </h3>
          <button
            onClick={() => setIsFilterVisible(!isFilterVisible)}
            className="text-gold hover:text-yellow-400 text-sm font-medium transition-colors duration-200"
          >
            {isFilterVisible ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>
        {isFilterVisible && (
          <div className="bg-gray-800/40 rounded-lg p-4 border border-gray-600/50">
            <AdvancedSearch
              onSearch={handleSearch}
              onFilter={handleFilter}
              initialFilters={searchFilters}
              placeholder={`Search ${activeTab}...`}
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isFilterVisible && totalCount > 0 && (
          <div className="p-4 bg-gray-800/50 border-b border-gray-700">
            <p className="text-sm text-gray-300">{totalCount.toLocaleString()} {activeTab} found</p>
          </div>
        )}
        {loading && !acts.length && !judgments.length ? (
          <div className="p-4 space-y-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-700/50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 text-red-400">{error}</div>
        ) : activeTab === 'acts' ? (
          <VirtualizedList
            items={acts}
            itemHeight={80}
            renderItem={(act: ActSummary) => (
              <div
                key={act.id}
                className={`group p-4 mx-3 my-2 rounded-xl border cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 ${
                  selectedActFileName === act.file_name
                    ? 'bg-gradient-to-r from-gold/20 to-yellow-500/10 border-gold shadow-md shadow-gold/20'
                    : 'bg-gray-800/60 border-gray-600/50 hover:bg-gray-700/80 hover:border-gray-500'
                }`}
                onClick={() => handleSelectAct(act)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate mb-1 group-hover:text-gold transition-colors">
                      {act.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gold/20 text-gold border border-gold/30">
                        Act
                      </span>
                      <p className="text-sm text-gray-300">{act.enactment_date}</p>
                    </div>
                  </div>
                  <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    selectedActFileName === act.file_name ? 'bg-gold' : 'bg-gray-500 group-hover:bg-gray-400'
                  }`} />
                </div>
              </div>
            )}
            totalCount={totalCount}
            currentPage={currentPage}
            itemsPerPage={ITEMS_PER_PAGE}
            className="h-full p-3"
          />
        ) : (
          <VirtualizedList
            items={judgments}
            itemHeight={100}
            renderItem={(judgment: Judgment) => (
              <div
                key={judgment.id}
                className={`group p-5 mx-3 my-2 rounded-xl border cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 ${
                  selectedJudgmentId === judgment.id
                    ? 'bg-gradient-to-r from-gold/20 to-yellow-500/10 border-gold shadow-md shadow-gold/20'
                    : 'bg-gray-800/60 border-gray-600/50 hover:bg-gray-700/80 hover:border-gray-500'
                }`}
                onClick={() => handleSelectJudgment(judgment)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate mb-2 group-hover:text-gold transition-colors">
                      {judgment.case_title}
                    </h4>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gold/20 text-gold border border-gold/30">
                        ⚖️ Judgment
                      </span>
                      <span className="text-xs text-gray-400 bg-gray-700/50 px-2 py-1 rounded">
                        {judgment.year}
                      </span>
                      {judgment.court && (
                        <span className="text-xs text-gray-400 bg-gray-700/50 px-2 py-1 rounded">
                          {judgment.court}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-300 mb-1">{judgment.citation}</p>
                    <p className="text-xs text-gray-400">{judgment.judgment_date}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full transition-all duration-300 mt-2 ${
                    selectedJudgmentId === judgment.id ? 'bg-gold' : 'bg-gray-500 group-hover:bg-gray-400'
                  }`} />
                </div>
              </div>
            )}
            totalCount={totalCount}
            currentPage={currentPage}
            itemsPerPage={ITEMS_PER_PAGE}
            className="h-full p-3"
          />
        )}
      </div>

      {(totalCount > ITEMS_PER_PAGE) && (
        <div className="p-2 border-t border-gray-700">
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1 || loading}
              className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <span className="text-sm text-gray-400">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={!hasNextPage || loading}
              className="px-3 py-1 rounded-md bg-gray-700 hover:bg-gray-600 disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <ErrorBoundary>
      <DocumentLayout sidebar={sidebarContent}>
        <div className="p-8 h-full overflow-y-auto bg-gradient-to-b from-gray-900/50 to-black/50">
          {loadingDetail ? (
            <ContentSkeleton />
          ) : activeTab === 'acts' && selectedActDetail ? (
            <div className="space-y-8 max-w-5xl mx-auto">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-gold/10 to-yellow-500/5 rounded-xl p-6 border border-gold/20">
                <h1 className="text-3xl font-bold text-white mb-2">{selectedActDetail.title}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-300">
                  <span className="bg-gold/20 text-gold px-3 py-1 rounded-full border border-gold/30">
                    📋 Act
                  </span>
                  <span>Enactment Date: {selectedActDetail.enactment_date}</span>
                </div>
              </div>

              {tocItems.length > 0 && (
                <div className="bg-gray-800/60 rounded-xl p-6 border border-gray-600/50 glass-card">
                  <TOCSection
                    title="📖 Table of Contents"
                    items={tocItems}
                    onItemClick={(item) => {
                      // Scroll to the section
                      const element = document.getElementById(item.id);
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    showPreviews={true}
                    collapsible={true}
                  />
                </div>
              )}

              <div id="preamble" className="bg-gray-800/40 rounded-xl border border-gray-600/30 glass-card">
                <RichContent
                  title="📜 Preamble"
                  content={selectedActDetail.preamble}
                  enableSearch={true}
                  enableAnnotations={true}
                />
              </div>

              <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-600/20 glass-card">
                <CrossReferences content={selectedActDetail.preamble} documentType="act" documentId={selectedActDetail.id} />
              </div>

              <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-600/20 glass-card">
                <AnnotationSystem documentId={selectedActDetail.id} content={selectedActDetail.preamble} />
              </div>

              {selectedActDetail.chapters.map((chapter, i) => (
                <div key={i} className="space-y-6">
                  <div className="bg-gradient-to-r from-gray-800/80 to-gray-700/60 rounded-xl p-6 border border-gray-600/40 glass-card">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                      <span className="text-gold">📑</span>
                      {chapter.name}
                    </h2>
                  </div>
                  <div className="space-y-4">
                    {chapter.sections.map((section, j) => (
                      <div key={j} className="bg-gray-800/50 rounded-lg border border-gray-600/30 hover:border-gold/50 transition-colors duration-200 glass-card">
                        <Section
                          id={`${i}-${j}`}
                          section={section}
                          highlightText={searchFilters.query}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'judgments' && selectedJudgmentDetail ? (
            <div className="space-y-8 max-w-5xl mx-auto">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-gold/10 to-yellow-500/5 rounded-xl p-6 border border-gold/20">
                <h1 className="text-3xl font-bold text-white mb-3">{selectedJudgmentDetail.case_title}</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gold">🏛️</span>
                    <span className="text-gray-300">{selectedJudgmentDetail.court}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gold">📅</span>
                    <span className="text-gray-300">{selectedJudgmentDetail.judgment_date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gold">📊</span>
                    <span className="text-gray-300">Year: {selectedJudgmentDetail.year}</span>
                  </div>
                </div>
                {selectedJudgmentDetail.citation && (
                  <div className="mt-3 p-3 bg-gray-700/50 rounded-lg">
                    <span className="text-gold font-medium">Citation: </span>
                    <span className="text-gray-200">{selectedJudgmentDetail.citation}</span>
                  </div>
                )}
              </div>

              {/* Judgment Content */}
              <div className="bg-gray-800/40 rounded-xl border border-gray-600/30 glass-card">
                <RichContent
                  title="📄 Judgment Text"
                  content={selectedJudgmentDetail.full_text}
                  highlightText={searchFilters.query}
                  showActions={true}
                  expandable={true}
                  enableSearch={true}
                  enableAnnotations={true}
                />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-md mx-auto p-8 bg-gray-800/30 rounded-xl border border-gray-600/30">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-2xl font-semibold text-white mb-3">Select a Document</h3>
                <p className="text-gray-300 leading-relaxed">
                  Choose an act or judgment from the sidebar to view its details and explore the legal content.
                </p>
                <div className="mt-6 flex justify-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-gold rounded-full"></span>
                    Acts for legislation
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-gold rounded-full"></span>
                    Judgments for case law
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </DocumentLayout>
    </ErrorBoundary>
  );
};

export default LegalLibraryPage;
