import React, { useState } from 'react';
import { Check, ClipboardCheck, Pencil, Plus, Trash2, X } from 'lucide-react';
import { computeLessonTurnout } from '../lib/attendanceStats';
import { COPY } from '../lib/i18n';
import { FIELD_LIMITS, validateLessonInput } from '../lib/validation';
import { AttendanceMarkDoc, Language, LessonDoc, StudentDoc } from '../types';

interface LessonsManagerProps {
  lang: Language;
  lessons: LessonDoc[];
  students: StudentDoc[];
  marksMap: Map<string, AttendanceMarkDoc>;
  onAddLesson: (input: { title: string; lessonDate: string; topic: string }) => Promise<void>;
  onUpdateLesson: (lessonId: string, input: { title: string; lessonDate: string; topic: string }) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
  onOpenRollCall: (lessonId: string) => void;
}

export function LessonsManager({
  lang,
  lessons,
  students,
  marksMap,
  onAddLesson,
  onUpdateLesson,
  onDeleteLesson,
  onOpenRollCall,
}: LessonsManagerProps) {
  const t = COPY[lang];
  const todayStr = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState('');
  const [lessonDate, setLessonDate] = useState(todayStr);
  const [topic, setTopic] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateLessonInput({ title, lessonDate, topic });
    if (!check.valid) {
      setFormError(t.errors[check.reason as keyof typeof t.errors] || t.errors.generic);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onAddLesson(check.data);
      setTitle('');
      setTopic('');
    } catch {
      setFormError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (lesson: LessonDoc) => {
    setEditingId(lesson.id);
    setEditTitle(lesson.title);
    setEditDate(lesson.lessonDate);
    setEditTopic(lesson.topic);
    setConfirmDeleteId(null);
  };

  const saveEdit = async (lessonId: string) => {
    const check = validateLessonInput({ title: editTitle, lessonDate: editDate, topic: editTopic });
    if (!check.valid) return;
    await onUpdateLesson(lessonId, check.data);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Add Lesson Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.lessonsView.title}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.lessonsView.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="grid sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.lessonsView.titleLabel}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={FIELD_LIMITS.LESSON_TITLE_MAX}
              placeholder={t.lessonsView.titlePlaceholder}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.lessonsView.dateLabel}
            </label>
            <input
              type="date"
              value={lessonDate}
              onChange={(e) => setLessonDate(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.lessonsView.topicLabel}
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={FIELD_LIMITS.LESSON_TOPIC_MAX}
              placeholder={t.lessonsView.topicPlaceholder}
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.lessonsView.addLesson}
            </button>
          </div>
        </form>

        {formError && (
          <div className="mt-3 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {formError}
          </div>
        )}
      </div>

      {/* Lessons Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {lessons.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.lessonsView.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-4">{t.lessonsView.dateCol}</th>
                  <th className="py-3 px-4">{t.lessonsView.lessonCol}</th>
                  <th className="py-3 px-4 text-right">{t.lessonsView.turnoutCol}</th>
                  <th className="py-3 px-5 text-right">{t.lessonsView.actionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {lessons.map((lesson) => {
                  const turnout = computeLessonTurnout(lesson.id, students, marksMap);
                  const isEditing = editingId === lesson.id;
                  const isConfirmingDelete = confirmDeleteId === lesson.id;

                  return (
                    <tr key={lesson.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pl-5 pr-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="px-2 py-1 text-xs border border-blue-500 rounded-md focus:outline-none"
                          />
                        ) : (
                          lesson.lessonDate
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {isEditing ? (
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              maxLength={FIELD_LIMITS.LESSON_TITLE_MAX}
                              className="w-full px-2.5 py-1 text-sm border border-blue-500 rounded-md focus:outline-none"
                            />
                            <input
                              type="text"
                              value={editTopic}
                              onChange={(e) => setEditTopic(e.target.value)}
                              maxLength={FIELD_LIMITS.LESSON_TOPIC_MAX}
                              className="w-full px-2.5 py-1 text-xs border border-slate-300 rounded-md focus:outline-none"
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="font-medium text-slate-900">{lesson.title}</div>
                            {lesson.topic && (
                              <div className="text-xs text-slate-500 mt-0.5">{lesson.topic}</div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {turnout.percentage !== null ? `${turnout.percentage}%` : '—'}
                        </span>
                        <span className="ml-2 text-xs text-slate-500">
                          ({turnout.present}/{students.length})
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void saveEdit(lesson.id)}
                                className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg cursor-pointer"
                                aria-label={t.toolbar.save}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                                aria-label={t.toolbar.cancel}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          ) : isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void onDeleteLesson(lesson.id)}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                              >
                                {t.lessonsView.confirmDelete}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                              >
                                {t.toolbar.cancel}
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenRollCall(lesson.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                              >
                                <ClipboardCheck className="w-3.5 h-3.5" />
                                {t.lessonsView.takeAttendance}
                              </button>
                              <button
                                type="button"
                                onClick={() => startEdit(lesson)}
                                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                aria-label={t.lessonsView.edit}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(lesson.id)}
                                className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                aria-label={t.lessonsView.delete}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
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
