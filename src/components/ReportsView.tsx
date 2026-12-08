import { useMemo, useState } from 'react';
import { ArrowUpDown, Download } from 'lucide-react';
import { computeLessonTurnout } from '../lib/attendanceStats';
import { COPY } from '../lib/i18n';
import { AttendanceMarkDoc, Language, LessonDoc, StudentStats } from '../types';

interface ReportsViewProps {
  lang: Language;
  stats: StudentStats[];
  lessons: LessonDoc[];
  marksMap: Map<string, AttendanceMarkDoc>;
  onExportCsv: () => void;
}

export function ReportsView({
  lang,
  stats,
  lessons,
  marksMap,
  onExportCsv,
}: ReportsViewProps) {
  const t = COPY[lang];
  const [sortAsc, setSortAsc] = useState(true);

  const sortedStats = useMemo(() => {
    const copy = [...stats];
    copy.sort((a, b) => {
      const pa = a.percentage ?? -1;
      const pb = b.percentage ?? -1;
      return sortAsc ? pa - pb : pb - pa;
    });
    return copy;
  }, [stats, sortAsc]);

  const getStatusMeta = (pct: number | null) => {
    if (pct === null) {
      return { text: t.ledger.statusNone, color: 'text-slate-500', bar: 'bg-slate-200' };
    }
    if (pct >= 80) {
      return { text: t.ledger.statusGood, color: 'text-emerald-700', bar: 'bg-emerald-600' };
    }
    if (pct >= 60) {
      return { text: t.ledger.statusWarn, color: 'text-amber-700', bar: 'bg-amber-500' };
    }
    return { text: t.ledger.statusLow, color: 'text-red-700', bar: 'bg-red-600' };
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.reportsView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.reportsView.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onExportCsv}
          disabled={stats.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {t.toolbar.exportCsv}
        </button>
      </div>

      {/* Student Percentage Summary */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.reportsView.studentRanking}
          </h3>
          <button
            type="button"
            onClick={() => setSortAsc((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {t.reportsView.percentageCol}
          </button>
        </div>

        {sortedStats.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.studentsView.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3 w-10">#</th>
                  <th className="py-3 px-4">{t.ledger.studentCol}</th>
                  <th className="py-3 px-4 text-right">{t.reportsView.presentCountCol}</th>
                  <th className="py-3 px-4 text-right">{t.reportsView.absentCountCol}</th>
                  <th className="py-3 px-4 text-right">{t.reportsView.unmarkedCountCol}</th>
                  <th className="py-3 px-4">{t.reportsView.statusCol}</th>
                  <th className="py-3 px-5 text-right">{t.reportsView.percentageCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedStats.map((row, idx) => {
                  const meta = getStatusMeta(row.percentage);
                  return (
                    <tr key={row.student.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-400 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{row.student.fullName}</div>
                        {row.student.studentCode && (
                          <div className="text-xs font-mono text-slate-500">
                            {row.student.studentCode}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-medium">
                        {row.presentCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700 font-medium">
                        {row.absentCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                        {row.unmarkedCount}
                      </td>
                      <td className="py-3 px-4 min-w-[140px]">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${meta.bar}`}
                              style={{ width: `${row.percentage ?? 0}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${meta.color}`}>
                            {meta.text}
                          </span>
                        </div>
                      </td>
                      <td className={`py-3 px-5 text-right font-mono tabular-nums font-semibold ${meta.color}`}>
                        {row.percentage !== null ? `${row.percentage}%` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lesson Turnout Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">
            {t.reportsView.lessonBreakdown}
          </h3>
        </div>
        {lessons.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.lessonsView.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-4">{t.lessonsView.dateCol}</th>
                  <th className="py-3 px-4">{t.lessonsView.lessonCol}</th>
                  <th className="py-3 px-4 text-right">{t.reportsView.presentCountCol}</th>
                  <th className="py-3 px-4 text-right">{t.reportsView.absentCountCol}</th>
                  <th className="py-3 px-5 text-right">{t.reportsView.percentageCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {lessons.map((lesson) => {
                  const turnout = computeLessonTurnout(
                    lesson.id,
                    stats.map((s) => s.student),
                    marksMap
                  );
                  return (
                    <tr key={lesson.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pl-5 pr-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {lesson.lessonDate}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{lesson.title}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-medium">
                        {turnout.present}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700 font-medium">
                        {turnout.absent}
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {turnout.percentage !== null ? `${turnout.percentage}%` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
