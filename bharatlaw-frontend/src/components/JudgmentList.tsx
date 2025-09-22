import React from 'react';

interface Judgment {
  case_title: string;
  judgment_date: string;
  year: number;
  citation: string;
  source_file: string;
  id: number;
}

interface JudgmentListProps {
  judgments: Judgment[];
  onSelectJudgment: (judgment: Judgment) => void;
  selectedJudgmentId: number | null;
}

const JudgmentList: React.FC<JudgmentListProps> = ({ judgments, onSelectJudgment, selectedJudgmentId }) => {
  return (
    <ul className="space-y-2">
      {judgments.map((judgment) => (
        <li
          key={judgment.id}
          className={`p-3 rounded-lg cursor-pointer transition-colors duration-200
            ${selectedJudgmentId === judgment.id ? 'bg-blue-700' : 'bg-gray-800 hover:bg-gray-700'}`}
          onClick={() => onSelectJudgment(judgment)}
        >
          <h3 className="font-semibold text-lg">{judgment.case_title}</h3>
          <p className="text-sm text-gray-400">{judgment.judgment_date}</p>
        </li>
      ))}
    </ul>
  );
};

export default JudgmentList;
