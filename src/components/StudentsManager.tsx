import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { COPY } from '../lib/i18n';
import { FIELD_LIMITS, validateStudentInput } from '../lib/validation';
import { Language, StudentStats } from '../types';

interface StudentsManagerProps {
  lang: Language;
  stats: StudentStats[];
  onAddStudent: (input: { fullName: string; studentCode: string }) => Promise<void>;
  onBulkAddStudents: (names: string[]) => Promise<void>;
  onUpdateStudent: (studentId: string, input: { fullName: string; studentCode: string }) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
}

export function StudentsManager({
  lang,
  stats,
  onAddStudent,
  onBulkAddStudents,
  onUpdateStudent,
  onDeleteStudent,
}: StudentsManagerProps) {
  const t = COPY[lang];
  const [fullName, setFullName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateStudentInput({ fullName, studentCode });
    if (!check.valid) {
      setFormError(t.errors[check.reason as keyof typeof t.errors] || t.errors.generic);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await onAddStudent(check.data);
      setFullName('');
      setStudentCode('');
    } catch {
      setFormError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      setFormError(t.errors.student_name_required);
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await onBulkAddStudents(lines);
      setBulkText('');
      setBulkMode(false);
    } catch {
      setFormError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (id: string, name: string, code: string) => {
    setEditingId(id);
    setEditName(name);
    setEditCode(code);
    setConfirmDeleteId(null);
  };

  const saveEdit = async (studentId: string) => {
    const check = validateStudentInput({ fullName: editName, studentCode: editCode });
    if (!check.valid) return;
    await onUpdateStudent(studentId, check.data);
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Add Student / Bulk Import Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t.studentsView.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.studentsView.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBulkMode((prev) => !prev);
              setFormError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            {t.studentsView.bulkToggle}
          </button>
        </div>

        {!bulkMode ? (
          <form onSubmit={handleSingleSubmit} className="grid sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-6">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.studentsView.fullNameLabel}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={FIELD_LIMITS.STUDENT_NAME_MAX}
                placeholder={t.studentsView.fullNamePlaceholder}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.studentsView.codeLabel}
              </label>
              <input
                type="text"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                maxLength={FIELD_LIMITS.STUDENT_CODE_MAX}
                placeholder={t.studentsView.codePlaceholder}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t.studentsView.addOne}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleBulkSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t.studentsView.bulkLabel}
              </label>
              <textarea
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={t.studentsView.bulkPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBulkMode(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                {t.toolbar.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {t.studentsView.bulkSubmit}
              </button>
            </div>
          </form>
        )}

        {formError && (
          <div className="mt-3 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {formError}
          </div>
        )}
      </div>

      {/* Students Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {stats.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t.studentsView.empty}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3 w-10">#</th>
                  <th className="py-3 px-4">{t.ledger.studentCol}</th>
                  <th className="py-3 px-4">{t.studentsView.codeCol}</th>
                  <th className="py-3 px-4 text-right">{t.studentsView.presentCol}</th>
                  <th className="py-3 px-4 text-right">{t.studentsView.absentCol}</th>
                  <th className="py-3 px-4 text-right">{t.ledger.percentCol}</th>
                  <th className="py-3 px-5 text-right">{t.studentsView.actionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {stats.map((row, idx) => {
                  const isEditing = editingId === row.student.id;
                  const isConfirmingDelete = confirmDeleteId === row.student.id;
                  return (
                    <tr key={row.student.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-400 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            maxLength={FIELD_LIMITS.STUDENT_NAME_MAX}
                            className="w-full px-2.5 py-1.5 text-sm border border-blue-500 rounded-md focus:outline-none"
                          />
                        ) : (
                          <span className="font-medium text-slate-900">{row.student.fullName}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editCode}
                            onChange={(e) => setEditCode(e.target.value)}
                            maxLength={FIELD_LIMITS.STUDENT_CODE_MAX}
                            className="w-28 px-2.5 py-1.5 text-xs border border-blue-500 rounded-md focus:outline-none"
                          />
                        ) : (
                          row.student.studentCode || '—'
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 font-medium">
                        {row.presentCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700 font-medium">
                        {row.absentCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {row.percentage !== null ? `${row.percentage}%` : '—'}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void saveEdit(row.student.id)}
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
                                onClick={() => void onDeleteStudent(row.student.id)}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                              >
                                {t.studentsView.confirmDelete}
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
                                onClick={() =>
                                  startEdit(row.student.id, row.student.fullName, row.student.studentCode)
                                }
                                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                aria-label={t.studentsView.edit}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(row.student.id)}
                                className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                aria-label={t.studentsView.delete}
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
