import React from 'react';
import { Check } from 'lucide-react';
import { QuestionVisualData } from '../types';

interface QuestionVisualProps {
  visual: QuestionVisualData;
}

export const QuestionVisual: React.FC<QuestionVisualProps> = ({ visual }) => {
  if (visual.kind === 'climate-table') {
    return (
      <div className="my-4 rounded-2xl border border-[#0a6962]/25 bg-white p-3 sm:p-4 shadow-xs">
        <p className="mb-3 text-center text-xs sm:text-sm font-bold text-[#0a6962]">
          {visual.title}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-center text-xs sm:text-sm font-mono tabular-nums">
            <thead>
              <tr className="bg-[#0a6962]/10 text-[#0a6962]">
                <th className="border border-[#0a6962]/25 px-2.5 py-2 text-left font-sans font-bold">
                  Tháng
                </th>
                {visual.months.map((m) => (
                  <th key={m} className="border border-[#0a6962]/25 px-2 py-2 font-bold">
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-orange-50/40">
                <td className="border border-[#0a6962]/20 px-2.5 py-2 text-left font-sans font-semibold text-slate-700 whitespace-nowrap">
                  Nhiệt độ (°C)
                </td>
                {visual.temps.map((t, i) => (
                  <td key={i} className="border border-[#0a6962]/20 px-2 py-2 text-slate-800">
                    {t.toFixed(1)}
                  </td>
                ))}
              </tr>
              <tr className="bg-sky-50/40">
                <td className="border border-[#0a6962]/20 px-2.5 py-2 text-left font-sans font-semibold text-slate-700 whitespace-nowrap">
                  Lượng mưa (mm)
                </td>
                {visual.rains.map((r, i) => (
                  <td
                    key={i}
                    className={`border border-[#0a6962]/20 px-2 py-2 ${
                      r >= 100 ? 'font-bold text-[#0a6962]' : 'text-slate-700'
                    }`}
                  >
                    {r.toFixed(1)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (visual.kind === 'spreadsheet') {
    return (
      <div className="my-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
        {visual.formulaBar && (
          <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-mono">
            <span className="font-bold text-[#0a6962] border-r border-slate-200 pr-2.5">
              {visual.formulaBar.cell}
            </span>
            <span className="italic text-slate-400">fx</span>
            <span className="font-semibold text-slate-800">{visual.formulaBar.value}</span>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white text-xs sm:text-sm font-mono tabular-nums">
            <thead>
              <tr className="bg-slate-100 text-slate-600">
                <th className="w-10 border border-slate-300 px-2 py-1.5 text-center font-semibold">
                  #
                </th>
                {visual.headers.map((col) => (
                  <th key={col} className="border border-slate-300 px-3 py-1.5 text-center font-bold">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visual.rows.map((row) => (
                <tr key={row.rowNum}>
                  <td className="border border-slate-300 bg-slate-100 px-2 py-1.5 text-center font-semibold text-slate-600">
                    {row.rowNum}
                  </td>
                  {row.cells.map((cell, idx) => (
                    <td
                      key={idx}
                      className={`border border-slate-300 px-3 py-1.5 ${
                        cell.startsWith('=') || cell.startsWith('←') || cell === '?'
                          ? 'bg-amber-50/80 font-bold text-[#0a6962]'
                          : 'text-slate-800'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (visual.kind === 'excel-labels') {
    return (
      <div className="my-4 mx-auto max-w-xs rounded-2xl border border-slate-300 bg-slate-50 p-4 shadow-xs">
        <div className="border-b border-slate-200 pb-2">
          <p className="text-sm font-bold text-slate-800">Format Data Labels</p>
          <p className="mt-0.5 text-xs text-slate-500">Label Options · Label Contains</p>
        </div>
        <div className="mt-3 space-y-2">
          {visual.allOptions.map((opt) => {
            const isChecked = visual.checked.includes(opt);
            return (
              <div key={opt} className="flex items-center gap-2.5 text-sm">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    isChecked
                      ? 'border-[#0a6962] bg-[#0a6962] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <span className={isChecked ? 'font-bold text-[#0a6962]' : 'text-slate-600'}>
                  {opt}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};
