import React from 'react';
import { RobloxYear } from '../types/roblox';
import { HISTORICAL_YEARS } from '../data/robloxHistory';
import { X, Calendar, BookOpen, Sparkles } from 'lucide-react';

interface HistoryTimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectYear: (year: RobloxYear) => void;
  currentYear: RobloxYear;
}

export const HistoryTimelineModal: React.FC<HistoryTimelineModalProps> = ({
  isOpen,
  onClose,
  onSelectYear,
  currentYear
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 pointer-events-auto">
      <div className="bg-[#1b1f27] border border-[#373e4d] rounded-xl shadow-2xl max-w-4xl w-full p-6 text-zinc-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2d3440] pb-3 mb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="text-amber-400" size={22} />
            <div>
              <h2 className="text-lg font-bold">DOLOX Time Machine Archives (2004 – 2015)</h2>
              <p className="text-xs text-zinc-400">Complete historical evolution from DynaBlocks Alpha to the Modern Era</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Year Breakdown */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-4 text-xs">
          {HISTORICAL_YEARS.map(era => {
            const isCurrent = era.year === currentYear;
            return (
              <div
                key={era.year}
                className={`p-4 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-amber-500/10 border-amber-400 ring-1 ring-amber-400/40'
                    : 'bg-[#14171e] border-[#29303c] hover:border-zinc-500'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black text-amber-400 font-mono">{era.year}</span>
                    <span className="text-sm font-bold text-white">{era.title}</span>
                    <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-semibold">
                      {era.codename}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      onSelectYear(era.year);
                      onClose();
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold transition ${
                      isCurrent
                        ? 'bg-amber-500 text-black shadow'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                    }`}
                  >
                    {isCurrent ? 'Current Year' : 'Travel to ' + era.year}
                  </button>
                </div>

                <p className="text-zinc-300 italic mb-2.5">{era.quote}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                  <div className="bg-[#1b1f27] p-2.5 rounded-lg border border-zinc-800">
                    <span className="font-bold text-amber-300 text-[11px] block mb-1">Key Updates & Milestones:</span>
                    <ul className="space-y-1 text-zinc-300">
                      {era.notableUpdates.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-400">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#1b1f27] p-2.5 rounded-lg border border-zinc-800">
                    <span className="font-bold text-blue-300 text-[11px] block mb-1">Client & Visuals:</span>
                    <ul className="space-y-1 text-zinc-300">
                      {era.clientFeatures.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-blue-400">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-[#2d3440] pt-3 mt-3 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition"
          >
            Close Archives
          </button>
        </div>
      </div>
    </div>
  );
};
