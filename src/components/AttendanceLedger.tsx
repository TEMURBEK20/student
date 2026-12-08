import { useMemo, useState } from 'react';
import { CalendarPlus, Check, ClipboardCheck, UserPlus, X } from 'lucide-react';
import { computeLessonTurnout } from '../lib/attendanceStats';
import { COPY } from '../lib/i18n';
import { AttendanceMarkDoc, AttendanceStatus, Language, LessonDoc, StudentStats } from '../types';

interface AttendanceLedgerProps {
  lang: Language;
  stats: StudentStats[];
  lessons: LessonDoc[];
  marksMap: Map<string, AttendanceMarkDoc>;
  activeLessonId: string | null;
  onSelectLessonForRollCall: (lessonId: string | null) => void;
  onToggleCell: (lessonId: string, studentId: string, nextStatus: AttendanceStatus | null, existsAlready: boolean) => Promise<void>;
  onMarkAllLesson: (lessonId: string, status: AttendanceStatus) => Promise<void>;
  onGoToStudents: () => void;
  onGoToLessons: () => void;
}

type PctFilter = 'all' | 'below80' | 'below60';

export function AttendanceLedger({
  lang,
  stats,
  lessons,
  marksMap,
  activeLessonId,
  onSelectLessonForRollCall,
  onToggleCell,
  onMarkAllLesson,
  onGoToStudents,
  onGoToLessons,
}: AttendanceLedgerProps) {
  const t = COPY[lang];
  const [filter, setFilter] = useState<PctFilter>('all');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const filteredStats = useMemo(() => {
    if (filter === 'below80') {
      return stats.filter((s) => s.percentage !== null && s.percentage < 80);
    }
    if (filter === 'below60') {
      return stats.filter((s) => s.percentage !== null && s.percentage < 60);
    }
    return stats;
  }, [stats, filter]);

  const activeLesson = useMemo(
    () => lessons.find((l) => l.id === activeLessonId) ?? null,
    [lessons, activeLessonId]
  );

  if (stats.length === 0 || lessons.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
          {t.ledger.emptyTitle}
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
          {t.ledger.emptyDesc}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoToStudents}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            {t.toolbar.addStudent} ({stats.length})
          </button>
          <button
            type="button"
            onClick={onGoToLessons}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4" />
            {t.toolbar.addLesson} ({lessons.length})
          </button>
        </div>
      </div>
    );
  }

  const getPercentageVisual = (pct: number | null) => {
    if (pct === null) {
      return {
        textColor: 'text-slate-500',
        barColor: 'bg-slate-200',
        label: t.ledger.statusNone,
      };
    }
    if (pct >= 80) {
      return {
        textColor: 'text-emerald-700',
        barColor: 'bg-emerald-600',
        label: t.ledger.statusGood,
      };
    }
    if (pct >= 60) {
      return {
        textColor: 'text-amber-700',
        barColor: 'bg-amber-500',
        label: t.ledger.statusWarn,
      };
    }
    return {
      textColor: 'text-red-700',
      barColor: 'bg-red-600',
      label: t.ledger.statusLow,
    };
  };

  const handleCycleMark = async (lessonId: string, studentId: string) => {
    const key = `${lessonId}__${studentId}`;
    if (busyKey === key) return;
    const existing = marksMap.get(key);
    let nextStatus: AttendanceStatus | null = 'present';
    if (existing?.status === 'present') {
      nextStatus = 'absent';
    } else if (existing?.status === 'absent') {
      nextStatus = null;
    }
    setBusyKey(key);
    try {
      await onToggleCell(lessonId, studentId, nextStatus, Boolean(existing));
    } finally {
      setBusyKey(null);
    }
  };

  const handleDirectMark = async (lessonId: string, studentId: string, desired: AttendanceStatus) => {
    const key = `${lessonId}__${studentId}`;
    if (busyKey === key) return;
    const existing = marksMap.get(key);
    const nextStatus = existing?.status === desired ? null : desired;
    setBusyKey(key);
    try {
      await onToggleCell(lessonId, studentId, nextStatus, Boolean(existing));
    } finally {
      setBusyKey(null);
    }
  };

  // --- Focused Single-Lesson Roll-Call Mode ---
  if (activeLesson) {
    const turnout = computeLessonTurnout(
      activeLesson.id,
      stats.map((s) => s.student),
      marksMap
    );

    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 mb-1">
              <span>{activeLesson.lessonDate}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t.ledger.lessonTurnout}: {turnout.present}/{stats.length}
                {turnout.percentage !== null ? ` (${turnout.percentage}%)` : ''}
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {activeLesson.title}
            </h3>
            {activeLesson.topic && (
              <p className="text-xs text-slate-600 mt-0.5">{activeLesson.topic}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void onMarkAllLesson(activeLesson.id, 'present')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              {t.ledger.markAllPresent}
            </button>
            <button
              type="button"
              onClick={() => void onMarkAllLesson(activeLesson.id, 'absent')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              {t.ledger.markAllAbsent}
            </button>
            <button
              type="button"
              onClick={() => onSelectLessonForRollCall(null)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.ledger.closeRollCall}
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {stats.map((row, idx) => {
            const key = `${activeLesson.id}__${row.student.id}`;
            const mark = marksMap.get(key);
            const vis = getPercentageVisual(row.percentage);
            const isBusy = busyKey === key;

            return (
              <div
                key={row.student.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-xs font-mono text-slate-400 tabular-nums">
                    {idx + 1}.
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {row.student.fullName}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      {row.student.studentCode && (
                        <span className="font-mono">{row.student.studentCode}</span>
                      )}
                      <span className={`font-mono tabular-nums font-medium ${vis.textColor}`}>
                        {row.percentage !== null ? `${row.percentage}%` : '—'} ({row.presentCount}/{row.markedTotal})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDirectMark(activeLesson.id, row.student.id, 'present')}
                    className={`min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                      mark?.status === 'present'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-emerald-400 hover:text-emerald-700'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {t.ledger.present}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDirectMark(activeLesson.id, row.student.id, 'absent')}
                    className={`min-h-[40px] px-4 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                      mark?.status === 'absent'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-red-400 hover:text-red-700'
                    }`}
                  >
                    <X className="w-4 h-4" />
                    {t.ledger.absent}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Full Matrix Ledger Mode ---
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Ledger Control Bar */}
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.ledger.filterAll} ({stats.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('below80')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'below80' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.ledger.filterBelow80}
          </button>
          <button
            type="button"
            onClick={() => setFilter('below60')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'below60' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.ledger.filterBelow60}
          </button>
        </div>

        <div className="text-xs text-slate-500">
          {t.ledger.clickHint}
        </div>
      </div>

      {/* Scrollable Spreadsheet Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="sticky left-0 z-20 bg-slate-50 py-3 pl-5 pr-3 w-10 border-r border-slate-200/70">
                #
              </th>
              <th className="sticky left-10 z-20 bg-slate-50 py-3 px-4 min-w-[200px] border-r border-slate-200">
                {t.ledger.studentCol}
              </th>
              <th className="py-3 px-4 min-w-[155px] border-r border-slate-200">
                {t.ledger.percentCol}
              </th>
              {lessons.map((lesson) => (
                <th
                  key={lesson.id}
                  className="py-2.5 px-3 min-w-[116px] text-center border-r border-slate-100 align-top"
                >
                  <button
                    type="button"
                    onClick={() => onSelectLessonForRollCall(lesson.id)}
                    title={`${lesson.title} (${lesson.lessonDate})`}
                    className="w-full group text-center hover:bg-blue-50/80 rounded-md p-1 transition-colors cursor-pointer"
                  >
                    <div className="font-mono text-[11px] font-medium text-slate-500 group-hover:text-blue-700 tabular-nums">
                      {lesson.lessonDate}
                    </div>
                    <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-800 truncate max-w-[104px] mx-auto">
                      {lesson.title}
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 opacity-80 group-hover:opacity-100">
                      <ClipboardCheck className="w-3 h-3" />
                      {t.ledger.quickRollCall}
                    </div>
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredStats.map((row, idx) => {
              const vis = getPercentageVisual(row.percentage);
              return (
                <tr key={row.student.id} className="hover:bg-slate-50/70 group">
                  <td className="sticky left-0 z-10 bg-white group-hover:bg-slate-50 py-2.5 pl-5 pr-3 text-xs font-mono text-slate-400 tabular-nums border-r border-slate-200/70">
                    {idx + 1}
                  </td>
                  <td className="sticky left-10 z-10 bg-white group-hover:bg-slate-50 py-2.5 px-4 border-r border-slate-200">
                    <div className="font-medium text-slate-900 truncate max-w-[210px]">
                      {row.student.fullName}
                    </div>
                    {row.student.studentCode && (
                      <div className="text-xs font-mono text-slate-500">
                        {row.student.studentCode}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-4 border-r border-slate-200">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`font-mono text-xs font-semibold tabular-nums ${vis.textColor}`}>
                        {row.percentage !== null ? `${row.percentage}%` : '—'}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {row.presentCount}/{row.markedTotal} · {vis.label}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${vis.barColor} transition-all duration-150`}
                        style={{ width: `${row.percentage ?? 0}%` }}
                      />
                    </div>
                  </td>
                  {lessons.map((lesson) => {
                    const key = `${lesson.id}__${row.student.id}`;
                    const mark = marksMap.get(key);
                    const isBusy = busyKey === key;

                    return (
                      <td key={lesson.id} className="py-2 px-2 text-center border-r border-slate-100">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleCycleMark(lesson.id, row.student.id)}
                          aria-label={`${row.student.fullName} - ${lesson.title}`}
                          className={`w-full min-h-[38px] px-2 py-1.5 rounded-md text-xs font-medium transition-colors inline-flex items-center justify-center gap-1 cursor-pointer ${
                            mark?.status === 'present'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : mark?.status === 'absent'
                                ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                : 'bg-slate-50 text-slate-400 border border-slate-200/80 hover:border-slate-300 hover:text-slate-600'
                          }`}
                        >
                          {mark?.status === 'present' && (
                            <>
                              <Check className="w-3.5 h-3.5 shrink-0" />
                              <span>{t.ledger.presentShort}</span>
                            </>
                          )}
                          {mark?.status === 'absent' && (
                            <>
                              <X className="w-3.5 h-3.5 shrink-0" />
                              <span>{t.ledger.absentShort}</span>
                            </>
                          )}
                          {!mark && <span>{t.ledger.unmarkedShort}</span>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>

          {/* Bottom Summary Row: Per-Lesson Turnout */}
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <td className="sticky left-0 z-10 bg-slate-50 py-3 pl-5 pr-3 border-r border-slate-200/70" />
              <td className="sticky left-10 z-10 bg-slate-50 py-3 px-4 font-semibold text-slate-700 border-r border-slate-200">
                {t.ledger.lessonTurnout}
              </td>
              <td className="py-3 px-4 font-mono text-slate-500 tabular-nums border-r border-slate-200">
                {stats.length} {t.sidebar.studentsUnit}
              </td>
              {lessons.map((lesson) => {
                const turnout = computeLessonTurnout(
                  lesson.id,
                  stats.map((s) => s.student),
                  marksMap
                );
                return (
                  <td
                    key={lesson.id}
                    className="py-3 px-2 text-center font-mono tabular-nums border-r border-slate-100"
                  >
                    <span className="text-slate-800 font-semibold">
                      {turnout.percentage !== null ? `${turnout.percentage}%` : '—'}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {turnout.present}/{turnout.present + turnout.absent}
                    </span>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
