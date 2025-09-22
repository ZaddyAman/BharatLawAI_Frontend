import React, { useState, useEffect, useRef } from 'react';

interface Section {
  section_no: string;
  heading: string;
  text: string;
}

interface Chapter {
  name: string;
  sections: Section[];
}

interface Act {
  title: string;
  id: string;
  enactment_date: string;
  preamble: string;
  chapters: Chapter[];
}

interface ActDetailProps {
  act: Act;
}

const ActDetail: React.FC<ActDetailProps> = ({ act }) => {
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  useEffect(() => {
    // Reset selected section when act changes
    setSelectedSection(null);
    sectionRefs.current = {};
  }, [act]);

  const handleSectionClick = (section: Section) => {
    setSelectedSection(section);
    // Scroll to the section if it's already rendered
    sectionRefs.current[section.section_no]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="flex h-full">
      {/* Sticky Sidebar for Chapters and Sections */}
      <div className="w-1/4 pr-4 overflow-y-auto border-r border-gray-700">
        <h3 className="text-xl font-semibold mb-4">Contents</h3>
        <ul className="space-y-2">
          {act.chapters.map((chapter, chapterIndex) => (
            <li key={chapterIndex}>
              <details open={true} className="group">
                <summary className="flex justify-between items-center cursor-pointer text-lg font-medium text-blue-400 hover:text-blue-300">
                  {chapter.name}
                  <span className="transform transition-transform duration-200 group-open:rotate-90">
                    ▶
                  </span>
                </summary>
                <ul className="ml-4 mt-2 space-y-1">
                  {chapter.sections.map((section) => (
                    <li
                      key={section.section_no}
                      className={`cursor-pointer text-gray-300 hover:text-white
                        ${selectedSection?.section_no === section.section_no ? 'font-bold text-white' : ''}`}
                      onClick={() => handleSectionClick(section)}
                    >
                      {section.section_no} - {section.heading}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Content Area */}
      <div className="w-3/4 pl-4 overflow-y-auto">
        <h2 className="text-3xl font-bold mb-2">{act.title}</h2>
        <p className="text-sm text-gray-400 mb-4">Enacted: {act.enactment_date}</p>
        <div className="bg-gray-800 p-4 rounded-lg mb-6">
          <h3 className="text-xl font-semibold mb-2">Preamble</h3>
          <p className="text-gray-300 whitespace-pre-wrap">{act.preamble}</p>
        </div>

        {selectedSection ? (
          <div ref={(el) => (sectionRefs.current[selectedSection.section_no] = el)} className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-2xl font-bold mb-2">{selectedSection.section_no} - {selectedSection.heading}</h3>
            <p className="text-gray-300 whitespace-pre-wrap">{selectedSection.text}</p>
          </div>
        ) : (
          <div className="text-center text-gray-400 text-xl mt-10">
            Select a section from the table of contents to view its full text.
          </div>
        )}
      </div>
    </div>
  );
};

export default ActDetail;
