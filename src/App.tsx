import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import {
  Download,
  FolderPlus,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AttendanceLedger } from './components/AttendanceLedger';
import { GroupModal } from './components/GroupModal';
import { LandingAuthView } from './components/LandingAuthView';
import { LessonsManager } from './components/LessonsManager';
import { ReportsView } from './components/ReportsView';
import { StudentsManager } from './components/StudentsManager';
import { auth, db, googleProvider } from './firebase';
import {
  buildMarksMap,
  computeGroupAveragePercentage,
  computeStudentStats,
  exportAttendanceCsv,
} from './lib/attendanceStats';
import { handleFirestoreError, OperationType } from './lib/firestoreErrors';
import { COPY } from './lib/i18n';
import {
  addLesson,
  addStudent,
  bulkAddStudents,
  createGroup,
  deleteGroupCascade,
  deleteLessonCascade,
  deleteStudentCascade,
  markAllForLesson,
  seedSampleGroup,
  setAttendanceMark,
  updateGroup,
  updateLesson,
  updateStudent,
} from './services/attendanceService';
import {
  AttendanceMarkDoc,
  AttendanceStatus,
  GroupDoc,
  Language,
  LessonDoc,
  StudentDoc,
  WorkspaceTab,
} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('darsdaftar_lang');
    return saved === 'en' ? 'en' : 'uz';
  });
  const t = COPY[lang];

  const handleChangeLang = (next: Language) => {
    setLang(next);
    localStorage.setItem('darsdaftar_lang', next);
  };

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Data State
  const [groups, setGroups] = useState<GroupDoc[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  const [students, setStudents] = useState<StudentDoc[]>([]);
  const [lessons, setLessons] = useState<LessonDoc[]>([]);
  const [marks, setMarks] = useState<AttendanceMarkDoc[]>([]);
  const [groupDataLoading, setGroupDataLoading] = useState(false);

  // UI State
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('ledger');
  const [activeRollCallLessonId, setActiveRollCallLessonId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<GroupDoc | null>(null);
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const [seedingSample, setSeedingSample] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // 1. Subscribe to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // 2. Subscribe to Teacher's Groups
  useEffect(() => {
    if (!authReady || !user) {
      setGroups([]);
      setGroupsLoading(false);
      return;
    }

    setGroupsLoading(true);
    const uid = user.uid;
    const q = query(collection(db, 'groups'), where('ownerId', '==', uid), limit(100));

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: GroupDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GroupDoc, 'id'>),
        }));
        list.sort((a, b) => a.name.localeCompare(b.name));
        setGroups(list);
        setGroupsLoading(false);

        setActiveGroupId((prev) => {
          if (prev && list.some((g) => g.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'groups');
      }
    );

    return unsubscribe;
  }, [authReady, user]);

  // 3. Subscribe to Active Group's Students, Lessons, and Marks
  useEffect(() => {
    if (!authReady || !user || !activeGroupId) {
      setStudents([]);
      setLessons([]);
      setMarks([]);
      setGroupDataLoading(false);
      return;
    }

    setGroupDataLoading(true);
    const uid = user.uid;

    const studentsQuery = query(
      collection(db, 'groups', activeGroupId, 'students'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const lessonsQuery = query(
      collection(db, 'groups', activeGroupId, 'lessons'),
      where('ownerId', '==', uid),
      limit(150)
    );
    const marksQuery = query(
      collection(db, 'groups', activeGroupId, 'marks'),
      where('ownerId', '==', uid),
      limit(1500)
    );

    let studentsLoaded = false;
    let lessonsLoaded = false;
    let marksLoaded = false;
    const checkAllLoaded = () => {
      if (studentsLoaded && lessonsLoaded && marksLoaded) {
        setGroupDataLoading(false);
      }
    };

    const unsubStudents = onSnapshot(
      studentsQuery,
      (snap) => {
        const list: StudentDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudentDoc, 'id'>),
        }));
        list.sort((a, b) => a.fullName.localeCompare(b.fullName));
        setStudents(list);
        studentsLoaded = true;
        checkAllLoaded();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `groups/${activeGroupId}/students`);
      }
    );

    const unsubLessons = onSnapshot(
      lessonsQuery,
      (snap) => {
        const list: LessonDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LessonDoc, 'id'>),
        }));
        list.sort((a, b) => {
          const dateCmp = a.lessonDate.localeCompare(b.lessonDate);
          return dateCmp !== 0 ? dateCmp : a.title.localeCompare(b.title);
        });
        setLessons(list);
        lessonsLoaded = true;
        checkAllLoaded();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `groups/${activeGroupId}/lessons`);
      }
    );

    const unsubMarks = onSnapshot(
      marksQuery,
      (snap) => {
        const list: AttendanceMarkDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AttendanceMarkDoc, 'id'>),
        }));
        setMarks(list);
        marksLoaded = true;
        checkAllLoaded();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, `groups/${activeGroupId}/marks`);
      }
    );

    return () => {
      unsubStudents();
      unsubLessons();
      unsubMarks();
    };
  }, [authReady, user, activeGroupId]);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === activeGroupId) ?? null,
    [groups, activeGroupId]
  );

  const marksMap = useMemo(() => buildMarksMap(marks), [marks]);

  const allStats = useMemo(
    () => computeStudentStats(students, lessons, marksMap),
    [students, lessons, marksMap]
  );

  const filteredStats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allStats;
    return allStats.filter(
      (s) =>
        s.student.fullName.toLowerCase().includes(q) ||
        s.student.studentCode.toLowerCase().includes(q)
    );
  }, [allStats, searchQuery]);

  const groupAvgPct = useMemo(() => computeGroupAveragePercentage(allStats), [allStats]);
  const below60Count = useMemo(
    () => allStats.filter((s) => s.percentage !== null && s.percentage < 60).length,
    [allStats]
  );

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveGroupId(null);
    setActiveRollCallLessonId(null);
  };

  const handleSeedSample = async () => {
    if (seedingSample) return;
    setSeedingSample(true);
    try {
      const newGroupId = await seedSampleGroup();
      setActiveGroupId(newGroupId);
      setActiveTab('ledger');
      setActiveRollCallLessonId(null);
    } finally {
      setSeedingSample(false);
    }
  };

  const handleSaveGroup = async (values: { name: string; subject: string; academicTerm: string }) => {
    if (editingGroup) {
      await updateGroup(editingGroup.id, values);
    } else {
      const newId = await createGroup(values);
      setActiveGroupId(newId);
      setActiveTab('students');
      setActiveRollCallLessonId(null);
    }
  };

  const handleDeleteActiveGroup = async () => {
    if (!activeGroup) return;
    const idToDelete = activeGroup.id;
    setConfirmDeleteGroup(false);
    await deleteGroupCascade(idToDelete);
    setActiveRollCallLessonId(null);
  };

  // --- Loading Gate ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // --- Signed Out View ---
  if (!user) {
    return (
      <LandingAuthView
        lang={lang}
        onChangeLang={handleChangeLang}
        onSignIn={() => void handleSignIn()}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  // --- Unverified Email Gate ---
  if (!user.emailVerified) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-2">
            {t.auth.unverifiedTitle}
          </h2>
          <p className="text-sm text-slate-600 mb-5">{t.auth.unverifiedDesc}</p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            {t.auth.signOut}
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: WorkspaceTab; label: string }[] = [
    { id: 'ledger', label: t.nav.ledger },
    { id: 'students', label: t.nav.students },
    { id: 'lessons', label: t.nav.lessons },
    { id: 'reports', label: t.nav.reports },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="px-4 lg:px-6 py-3.5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('ledger');
                setActiveRollCallLessonId(null);
              }}
              className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.brand}
            </button>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id !== 'ledger') setActiveRollCallLessonId(null);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-blue-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingGroup(null);
                setGroupModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.toolbar.newGroupCta}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace: Sidebar + Content Viewport */}
      <div className="flex-1 flex relative">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-0 left-0 z-40 pt-16' : 'hidden lg:flex'
          } w-64 shrink-0 bg-white border-r border-slate-200 flex-col justify-between`}
        >
          <div className="p-4 overflow-y-auto flex-1">
            <div className="flex items-center justify-between mb-3 px-2">
              <span className="text-xs font-semibold text-slate-500">
                {t.sidebar.groupsHeading}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingGroup(null);
                  setGroupModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="p-1 text-slate-500 hover:text-blue-700 rounded cursor-pointer"
                aria-label={t.sidebar.newGroup}
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            {groupsLoading ? (
              <div className="space-y-2 px-2">
                <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
                <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
              </div>
            ) : groups.length === 0 ? (
              <div className="px-2 py-4 text-xs text-slate-500 space-y-3">
                <p>{t.sidebar.noGroups}</p>
                <button
                  type="button"
                  disabled={seedingSample}
                  onClick={() => void handleSeedSample()}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {seedingSample ? t.sidebar.creatingSample : t.sidebar.createSample}
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {groups.map((grp) => {
                  const selected = grp.id === activeGroupId;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => {
                        setActiveGroupId(grp.id);
                        setActiveRollCallLessonId(null);
                        setConfirmDeleteGroup(false);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-50 text-blue-900 border border-blue-200'
                          : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                      }`}
                    >
                      <div className="text-sm font-semibold truncate">{grp.name}</div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">
                        {grp.subject}
                        {grp.academicTerm ? ` · ${grp.academicTerm}` : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar Footer: Teacher Profile & Sign Out */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/70">
            <div className="text-xs text-slate-500 mb-0.5">{t.sidebar.teacherLabel}</div>
            <div className="text-sm font-semibold text-slate-900 truncate">
              {user.displayName || user.email}
            </div>
            <div className="text-xs text-slate-500 truncate mb-3">{user.email}</div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t.auth.signOut}
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 p-4 lg:p-8 max-w-[1440px]">
          {/* Mobile Tab Switcher */}
          <div className="md:hidden flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg mb-5 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'ledger') setActiveRollCallLessonId(null);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap flex-1 cursor-pointer ${
                  activeTab === item.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {!groupsLoading && groups.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl mx-auto mt-8">
              <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
                {t.emptyWorkspace.title}
              </h1>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                {t.emptyWorkspace.desc}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingGroup(null);
                    setGroupModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t.emptyWorkspace.createFirst}
                </button>
                <button
                  type="button"
                  disabled={seedingSample}
                  onClick={() => void handleSeedSample()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {seedingSample ? t.sidebar.creatingSample : t.emptyWorkspace.orSample}
                </button>
              </div>
            </div>
          ) : activeGroup ? (
            <div className="space-y-6">
              {/* Group Context Header & Workspace Controls */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span>{activeGroup.subject}</span>
                    {activeGroup.academicTerm && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeGroup.academicTerm}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {students.length} {t.sidebar.studentsUnit}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
                      {activeGroup.name}
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroup(activeGroup);
                        setGroupModalOpen(true);
                      }}
                      className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
                      aria-label={t.toolbar.editGroup}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {!confirmDeleteGroup ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteGroup(true)}
                        className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        aria-label={t.toolbar.deleteGroup}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
                        <span className="text-xs font-medium text-red-800">
                          {t.toolbar.confirmDeleteGroup}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteActiveGroup()}
                          className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
                        >
                          {t.studentsView.delete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteGroup(false)}
                          className="px-2 py-1 text-xs text-slate-600 hover:bg-white rounded cursor-pointer"
                        >
                          {t.toolbar.cancel}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Workspace Toolbar: Search, CSV Export, Language Switch */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.toolbar.searchPlaceholder}
                      className="pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg w-56 sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => exportAttendanceCsv(activeGroup, allStats, lessons, marksMap)}
                    disabled={students.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t.toolbar.exportCsv}
                  </button>

                  <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleChangeLang('uz')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        lang === 'uz' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      UZ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeLang('en')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        lang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>
              </div>

              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">{t.metrics.totalStudents}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {students.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">{t.metrics.totalLessons}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {lessons.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">{t.metrics.avgAttendance}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {groupAvgPct !== null ? `${groupAvgPct}%` : '—'}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs font-medium text-slate-500">{t.metrics.atRiskStudents}</div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span
                      className={`font-mono text-2xl font-semibold tabular-nums ${
                        below60Count > 0 ? 'text-red-700' : 'text-slate-900'
                      }`}
                    >
                      {below60Count}
                    </span>
                    <span className="text-xs text-slate-500">{t.metrics.below60}</span>
                  </div>
                </div>
              </div>

              {/* Active Workspace View */}
              {groupDataLoading ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-3">
                  <div className="h-6 w-48 bg-slate-100 rounded animate-pulse" />
                  <div className="h-10 bg-slate-100 rounded animate-pulse" />
                  <div className="h-10 bg-slate-100 rounded animate-pulse" />
                  <div className="h-10 bg-slate-100 rounded animate-pulse" />
                </div>
              ) : activeTab === 'ledger' ? (
                <AttendanceLedger
                  lang={lang}
                  stats={filteredStats}
                  lessons={lessons}
                  marksMap={marksMap}
                  activeLessonId={activeRollCallLessonId}
                  onSelectLessonForRollCall={setActiveRollCallLessonId}
                  onToggleCell={async (lessonId, studentId, nextStatus, existsAlready) => {
                    await setAttendanceMark({
                      groupId: activeGroup.id,
                      lessonId,
                      studentId,
                      status: nextStatus,
                      existsAlready,
                    });
                  }}
                  onMarkAllLesson={async (lessonId, status: AttendanceStatus) => {
                    const existingIds = new Set(
                      marks.filter((m) => m.lessonId === lessonId).map((m) => m.id)
                    );
                    await markAllForLesson({
                      groupId: activeGroup.id,
                      lessonId,
                      studentIds: students.map((s) => s.id),
                      existingIds,
                      status,
                    });
                  }}
                  onGoToStudents={() => setActiveTab('students')}
                  onGoToLessons={() => setActiveTab('lessons')}
                />
              ) : activeTab === 'students' ? (
                <StudentsManager
                  lang={lang}
                  stats={filteredStats}
                  onAddStudent={async (input) => {
                    await addStudent(activeGroup.id, input);
                  }}
                  onBulkAddStudents={async (names) => {
                    await bulkAddStudents(activeGroup.id, names);
                  }}
                  onUpdateStudent={async (studentId, input) => {
                    await updateStudent(activeGroup.id, studentId, input);
                  }}
                  onDeleteStudent={async (studentId) => {
                    await deleteStudentCascade(activeGroup.id, studentId);
                  }}
                />
              ) : activeTab === 'lessons' ? (
                <LessonsManager
                  lang={lang}
                  lessons={lessons}
                  students={students}
                  marksMap={marksMap}
                  onAddLesson={async (input) => {
                    await addLesson(activeGroup.id, input);
                  }}
                  onUpdateLesson={async (lessonId, input) => {
                    await updateLesson(activeGroup.id, lessonId, input);
                  }}
                  onDeleteLesson={async (lessonId) => {
                    if (activeRollCallLessonId === lessonId) {
                      setActiveRollCallLessonId(null);
                    }
                    await deleteLessonCascade(activeGroup.id, lessonId);
                  }}
                  onOpenRollCall={(lessonId) => {
                    setActiveRollCallLessonId(lessonId);
                    setActiveTab('ledger');
                  }}
                />
              ) : (
                <ReportsView
                  lang={lang}
                  stats={filteredStats}
                  lessons={lessons}
                  marksMap={marksMap}
                  onExportCsv={() => exportAttendanceCsv(activeGroup, allStats, lessons, marksMap)}
                />
              )}
            </div>
          ) : null}
        </main>
      </div>

      {/* Create / Edit Group Modal */}
      <GroupModal
        lang={lang}
        isOpen={groupModalOpen}
        editingGroup={editingGroup}
        onClose={() => setGroupModalOpen(false)}
        onSubmit={handleSaveGroup}
      />
    </div>
  );
}
