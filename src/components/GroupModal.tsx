import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { COPY } from '../lib/i18n';
import { FIELD_LIMITS, validateGroupInput } from '../lib/validation';
import { GroupDoc, Language } from '../types';

interface GroupModalProps {
  lang: Language;
  isOpen: boolean;
  editingGroup: GroupDoc | null;
  onClose: () => void;
  onSubmit: (values: { name: string; subject: string; academicTerm: string }) => Promise<void>;
}

export function GroupModal({
  lang,
  isOpen,
  editingGroup,
  onClose,
  onSubmit,
}: GroupModalProps) {
  const t = COPY[lang];
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [academicTerm, setAcademicTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(editingGroup?.name ?? '');
      setSubject(editingGroup?.subject ?? '');
      setAcademicTerm(editingGroup?.academicTerm ?? '');
      setError(null);
      setSaving(false);
    }
  }, [isOpen, editingGroup]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateGroupInput({ name, subject, academicTerm });
    if (!check.valid) {
      setError(t.errors[check.reason as keyof typeof t.errors] || t.errors.generic);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit(check.data);
      onClose();
    } catch {
      setError(t.errors.generic);
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {editingGroup ? t.modals.editGroupTitle : t.modals.createGroupTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
            aria-label={t.toolbar.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.modals.groupNameLabel}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={FIELD_LIMITS.GROUP_NAME_MAX}
              placeholder={t.modals.groupNamePlaceholder}
              autoFocus
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.modals.subjectLabel}
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={FIELD_LIMITS.GROUP_SUBJECT_MAX}
              placeholder={t.modals.subjectPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.modals.termLabel}
            </label>
            <input
              type="text"
              value={academicTerm}
              onChange={(e) => setAcademicTerm(e.target.value)}
              maxLength={FIELD_LIMITS.GROUP_TERM_MAX}
              placeholder={t.modals.termPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {t.toolbar.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {saving ? '...' : t.toolbar.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
