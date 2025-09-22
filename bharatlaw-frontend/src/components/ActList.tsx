import React from 'react';

interface ActSummary {
  title: string;
  id: string;
  enactment_date: string;
  file_name: string;
}

interface ActListProps {
  acts: ActSummary[];
  onSelectAct: (act: ActSummary) => void;
  selectedActFileName: string | null; // Changed prop name
}

const ActList: React.FC<ActListProps> = ({ acts, onSelectAct, selectedActFileName }) => {
  return (
    <ul className="space-y-2">
      {acts.map((act) => (
        <li
          key={act.id}
          className={`p-3 rounded-lg cursor-pointer transition-colors duration-200
            ${selectedActFileName === act.file_name ? 'bg-blue-700' : 'bg-gray-800 hover:bg-gray-700'}`}
          onClick={() => onSelectAct(act)}
        >
          <h3 className="font-semibold text-lg">{act.title}</h3>
          <p className="text-sm text-gray-400">{act.enactment_date}</p>
        </li>
      ))}
    </ul>
  );
};

export default ActList;
