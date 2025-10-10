
import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ReadabilityPanelProps {
  text: string;
  targetGrade: string;
  onTargetGradeChange: (grade: string) => void;
  onAdjust: () => void;
  isLoading: boolean;
  initialReadingGrade: string | null;
  isCalculatingInitialGrade: boolean;
}

const readingGradeOptions = [
    "5th Grade", "6th Grade", "7th Grade", "8th Grade", "9th Grade", 
    "10th Grade", "11th Grade", "12th Grade", "College Level"
];

const ReadabilityPanel: React.FC<ReadabilityPanelProps> = ({ 
    text, 
    targetGrade, 
    onTargetGradeChange, 
    onAdjust, 
    isLoading,
    initialReadingGrade,
    isCalculatingInitialGrade
}) => {
  return (
    <div className="bg-slate-800 rounded-lg shadow-lg p-6 flex flex-col h-[75vh]">
      <h2 className="text-xl font-semibold text-slate-200 mb-4">Step 2: Adjust Readability</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
                Starting Grade
            </label>
            <div className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 flex items-center">
              {isCalculatingInitialGrade ? (
                <LoadingSpinner />
              ) : initialReadingGrade ? (
                <span className="font-semibold">{initialReadingGrade}</span>
              ) : (
                <span className="text-slate-500 italic text-sm">N/A</span>
              )}
            </div>
        </div>
        <div>
          <label htmlFor="target-grade" className="block text-sm font-medium text-slate-400 mb-1">
              Target Reading Grade
          </label>
          <select
            id="target-grade"
            value={targetGrade}
            onChange={(e) => onTargetGradeChange(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200"
          >
            {readingGradeOptions.map(grade => (
              <option key={grade} value={grade}>{grade}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-grow w-full bg-slate-900 border border-slate-700 rounded-md p-4 text-slate-300 overflow-y-auto mb-4">
        <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Text to Adjust</h3>
        <pre className="whitespace-pre-wrap font-sans">{text}</pre>
      </div>
      
      <button
        onClick={onAdjust}
        disabled={isLoading || !text.trim()}
        className="w-full flex justify-center items-center bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-500"
      >
        {isLoading ? <LoadingSpinner /> : 'Adjust Reading Grade'}
      </button>
    </div>
  );
};

export default ReadabilityPanel;
