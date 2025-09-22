import React from 'react';

interface JudgmentDetailType {
  case_title: string;
  judgment_date: string;
  year: number;
  citation: string;
  source_file: string;
  id: number;
  headnotes: string;
  full_text: string;
}

interface JudgmentDetailProps {
  judgment: JudgmentDetailType;
}

const JudgmentDetail: React.FC<JudgmentDetailProps> = ({ judgment }) => {

  const parseFullText = (text: string) => {
    const sections: { title: string; content: string }[] = [];
    const judgmentText = text.split(/J U D G M E N T/i)[1] || text;

    // More robust parsing
    const parts = judgmentText.split(/\b(PETITIONER:|RESPONDENT:|DATE OF JUDGMENT:|BENCH:|JUDGMENT:|J U D G M E N T)/i);
    let currentTitle = 'Introduction';
    let currentContent = parts[0];

    for (let i = 1; i < parts.length; i += 2) {
      sections.push({ title: currentTitle, content: currentContent.trim() });
      currentTitle = parts[i].replace(':', '').trim();
      currentContent = parts[i + 1];
    }
    sections.push({ title: currentTitle, content: currentContent.trim() });

    return sections.filter(s => s.content);
  };

  const parsedSections = parseFullText(judgment.full_text);

  return (
    <div className="h-full">
      <h2 className="text-3xl font-bold mb-2">{judgment.case_title}</h2>
      <p className="text-sm text-gray-400 mb-4">Date: {judgment.judgment_date} | Citation: {judgment.citation}</p>
      
      <div className="space-y-4">
        <details className="bg-gray-800 p-4 rounded-lg" open>
          <summary className="text-xl font-semibold cursor-pointer">Headnotes</summary>
          <p className="text-gray-300 whitespace-pre-wrap mt-2">{judgment.headnotes || 'No headnotes available.'}</p>
        </details>

        <details className="bg-gray-800 p-4 rounded-lg" open>
          <summary className="text-xl font-semibold cursor-pointer">Full Text</summary>
          <div className="space-y-4 mt-2">
            {parsedSections.map((section, index) => (
              <div key={index} className="border-b border-gray-700 pb-4">
                <h4 className="text-lg font-semibold text-blue-400">{section.title}</h4>
                <p className="text-gray-300 whitespace-pre-wrap mt-2">{section.content}</p>
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
};

export default JudgmentDetail;
