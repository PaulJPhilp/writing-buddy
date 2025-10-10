import React from 'react';
import { diffChars } from 'diff';

interface DiffViewProps {
  originalText: string;
  suggestedText: string;
  showDeleted: boolean;
}

const DiffView: React.FC<DiffViewProps> = ({ originalText, suggestedText, showDeleted }) => {
  const diffs = diffChars(originalText, suggestedText);

  return (
    <div className="font-mono text-sm leading-6 whitespace-pre-wrap">
      {diffs.map((part, index) => {
        if (part.removed && !showDeleted) {
            return null;
        }

        const style = {
          added: 'bg-green-900/60 text-green-300 rounded px-0.5',
          removed: 'bg-red-900/60 text-red-300 line-through rounded px-0.5',
          default: 'text-slate-400',
        };
        
        const partStyle = part.added ? style.added : part.removed ? style.removed : style.default;

        return (
          <span key={index} className={partStyle}>
            {part.value}
          </span>
        );
      })}
    </div>
  );
};

export default DiffView;