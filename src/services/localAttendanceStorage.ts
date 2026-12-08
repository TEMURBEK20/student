import {
  AttendanceMarkDoc,
  AttendanceStatus,
  GroupDoc,
  LessonDoc,
  StudentDoc,
} from '../types';
import {
  generateSafeId,
  validateGroupInput,
  validateLessonInput,
  validateStudentInput,
} from '../lib/validation';

const STORAGE_KEY = 'darsdaftar_local_v1';
const LOCAL_OWNER_ID = 'local_teacher';

export interface LocalStoreData {
  groups: GroupDoc[];
  studentsByGroup: Record<string, StudentDoc[]>;
  lessonsByGroup: Record<string, LessonDoc[]>;
  marksByGroup: Record<string, AttendanceMarkDoc[]>;
}

const EMPTY_STORE: LocalStoreData = {
  groups: [],
  studentsByGroup: {},
  lessonsByGroup: {},
  marksByGroup: {},
};

export function loadLocalStore(): LocalStoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(EMPTY_STORE);
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    return {
      groups: Array.isArray(parsed.groups) ? parsed.groups : [],
      studentsByGroup: parsed.studentsByGroup && typeof parsed.studentsByGroup === 'object' ? parsed.studentsByGroup : {},
      lessonsByGroup: parsed.lessonsByGroup && typeof parsed.lessonsByGroup === 'object' ? parsed.lessonsByGroup : {},
      marksByGroup: parsed.marksByGroup && typeof parsed.marksByGroup === 'object' ? parsed.marksByGroup : {},
    };
  } catch {
    return structuredClone(EMPTY_STORE);
  }
}

export function saveLocalStore(data: LocalStoreData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function localCreateGroup(input: {
  name: string;
  subject: string;
  academicTerm: string;
}): { store: LocalStoreData; groupId: string } {
  const validated = validateGroupInput(input);
  if (!validated.valid) throw new Error(validated.reason);

  const store = loadLocalStore();
  const groupId = generateSafeId('grp');
  const now = new Date().toISOString();
  store.groups.push({
    id: groupId,
    ownerId: LOCAL_OWNER_ID,
    name: validated.data.name,
    subject: validated.data.subject,
    academicTerm: validated.data.academicTerm,
    createdAt: now,
    updatedAt: now,
  });
  store.studentsByGroup[groupId] = [];
  store.lessonsByGroup[groupId] = [];
  store.marksByGroup[groupId] = [];
  saveLocalStore(store);
  return { store, groupId };
}

export function localUpdateGroup(
  groupId: string,
  input: { name: string; subject: string; academicTerm: string }
): LocalStoreData {
  const validated = validateGroupInput(input);
  if (!validated.valid) throw new Error(validated.reason);

  const store = loadLocalStore();
  store.groups = store.groups.map((g) =>
    g.id === groupId
      ? {
          ...g,
          name: validated.data.name,
          subject: validated.data.subject,
          academicTerm: validated.data.academicTerm,
          updatedAt: new Date().toISOString(),
        }
      : g
  );
  saveLocalStore(store);
  return store;
}

export function localDeleteGroupCascade(groupId: string): LocalStoreData {
  const store = loadLocalStore();
  store.groups = store.groups.filter((g) => g.id !== groupId);
  delete store.studentsByGroup[groupId];
  delete store.lessonsByGroup[groupId];
  delete store.marksByGroup[groupId];
  saveLocalStore(store);
  return store;
}

export function localAddStudent(
  groupId: string,
  input: { fullName: string; studentCode: string }
): LocalStoreData {
  const validated = validateStudentInput(input);
  if (!validated.valid) throw new Error(validated.reason);

  const store = loadLocalStore();
  const list = store.studentsByGroup[groupId] ?? [];
  const now = new Date().toISOString();
  list.push({
    id: generateSafeId('stu'),
    ownerId: LOCAL_OWNER_ID,
    groupId,
    fullName: validated.data.fullName,
    studentCode: validated.data.studentCode,
    createdAt: now,
    updatedAt: now,
  });
  store.studentsByGroup[groupId] = list;
  saveLocalStore(store);
  return store;
}

export function localBulkAddStudents(groupId: string, names: string[]): LocalStoreData {
  const store = loadLocalStore();
  const list = store.studentsByGroup[groupId] ?? [];
  const now = new Date().toISOString();

  for (const raw of names.slice(0, 100)) {
    const validated = validateStudentInput({ fullName: raw, studentCode: '' });
    if (!validated.valid) continue;
    list.push({
      id: generateSafeId('stu'),
      ownerId: LOCAL_OWNER_ID,
      groupId,
      fullName: validated.data.fullName,
      studentCode: validated.data.studentCode,
      createdAt: now,
      updatedAt: now,
    });
  }

  store.studentsByGroup[groupId] = list;
  saveLocalStore(store);
  return store;
}

export function localUpdateStudent(
  groupId: string,
  studentId: string,
  input: { fullName: string; studentCode: string }
): LocalStoreData {
  const validated = validateStudentInput(input);
  if (!validated.valid) throw new Error(validated.reason);

  const store = loadLocalStore();
  const list = store.studentsByGroup[groupId] ?? [];
  store.studentsByGroup[groupId] = list.map((s) =>
    s.id === studentId
      ? {
          ...s,
          fullName: validated.data.fullName,
          studentCode: validated.data.studentCode,
          updatedAt: new Date().toISOString(),
        }
      : s
  );
  saveLocalStore(store);
  return store;
}

export function localDeleteStudentCascade(groupId: string, studentId: string): LocalStoreData {
  const store = loadLocalStore();
  store.studentsByGroup[groupId] = (store.studentsByGroup[groupId] ?? []).filter(
    (s) => s.id !== studentId
  );
  store.marksByGroup[groupId] = (store.marksByGroup[groupId] ?? []).filter(
    (m) => m.studentId !== studentId
  );
  saveLocalStore(store);
  return store;
}

export function localAddLesson(
  groupId: string,
  input: { title: string; lessonDate: string; topic: string }
): LocalStoreData {
  const validated = validateLessonInput(input);
  if (!validated.valid) throw new Error(validated.reason);

  const store = loadLocalStore();
  const list = store.lessonsByGroup[groupId] ?? [];
  const now = new Date().toISOString();
  list.push({
    id: generateSafeId('lsn'),
    ownerId: LOCAL_OWNER_ID,
    groupId,
    title: validated.data.title,
    lessonDate: validated.data.lessonDate,
    topic: validated.data.topic,
    createdAt: now,
    updatedAt: now,
  });
  store.lessonsByGroup[groupId] = list;
  saveLocalStore(store);
  return store;
}

export function localUpdateLesson(
  groupId: string,
  lessonId: string,
  input: { title: string; lessonDate: string; topic: string }
): LocalStoreData {
  const validated = validateLessonInput(input);
  if (!validated.valid) throw new Error(validated.reason);

  const store = loadLocalStore();
  const list = store.lessonsByGroup[groupId] ?? [];
  store.lessonsByGroup[groupId] = list.map((l) =>
    l.id === lessonId
      ? {
          ...l,
          title: validated.data.title,
          lessonDate: validated.data.lessonDate,
          topic: validated.data.topic,
          updatedAt: new Date().toISOString(),
        }
      : l
  );
  saveLocalStore(store);
  return store;
}

export function localDeleteLessonCascade(groupId: string, lessonId: string): LocalStoreData {
  const store = loadLocalStore();
  store.lessonsByGroup[groupId] = (store.lessonsByGroup[groupId] ?? []).filter(
    (l) => l.id !== lessonId
  );
  store.marksByGroup[groupId] = (store.marksByGroup[groupId] ?? []).filter(
    (m) => m.lessonId !== lessonId
  );
  saveLocalStore(store);
  return store;
}

export function localSetAttendanceMark(params: {
  groupId: string;
  lessonId: string;
  studentId: string;
  status: AttendanceStatus | null;
}): LocalStoreData {
  const store = loadLocalStore();
  const markId = `${params.lessonId}__${params.studentId}`;
  const list = store.marksByGroup[params.groupId] ?? [];
  const now = new Date().toISOString();

  if (params.status === null) {
    store.marksByGroup[params.groupId] = list.filter((m) => m.id !== markId);
  } else {
    const idx = list.findIndex((m) => m.id === markId);
    if (idx >= 0) {
      list[idx] = { ...list[idx], status: params.status, updatedAt: now };
    } else {
      list.push({
        id: markId,
        ownerId: LOCAL_OWNER_ID,
        groupId: params.groupId,
        lessonId: params.lessonId,
        studentId: params.studentId,
        status: params.status,
        createdAt: now,
        updatedAt: now,
      });
    }
    store.marksByGroup[params.groupId] = list;
  }

  saveLocalStore(store);
  return store;
}

export function localMarkAllForLesson(params: {
  groupId: string;
  lessonId: string;
  studentIds: string[];
  status: AttendanceStatus;
}): LocalStoreData {
  const store = loadLocalStore();
  const list = store.marksByGroup[params.groupId] ?? [];
  const byId = new Map(list.map((m) => [m.id, m]));
  const now = new Date().toISOString();

  for (const studentId of params.studentIds) {
    const markId = `${params.lessonId}__${studentId}`;
    const existing = byId.get(markId);
    if (existing) {
      byId.set(markId, { ...existing, status: params.status, updatedAt: now });
    } else {
      byId.set(markId, {
        id: markId,
        ownerId: LOCAL_OWNER_ID,
        groupId: params.groupId,
        lessonId: params.lessonId,
        studentId,
        status: params.status,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  store.marksByGroup[params.groupId] = Array.from(byId.values());
  saveLocalStore(store);
  return store;
}

export function localSeedSampleGroup(): { store: LocalStoreData; groupId: string } {
  const store = loadLocalStore();
  const groupId = generateSafeId('grp');
  const now = new Date().toISOString();

  store.groups.push({
    id: groupId,
    ownerId: LOCAL_OWNER_ID,
    name: 'CS-204',
    subject: 'React JS Frontend',
    academicTerm: '2026 Kuz',
    createdAt: now,
    updatedAt: now,
  });

  const sampleStudents: StudentDoc[] = [
    { id: generateSafeId('stu'), ownerId: LOCAL_OWNER_ID, groupId, fullName: 'Aziza Rahimova', studentCode: 'CS-01', createdAt: now, updatedAt: now },
    { id: generateSafeId('stu'), ownerId: LOCAL_OWNER_ID, groupId, fullName: 'Jasur Karimov', studentCode: 'CS-02', createdAt: now, updatedAt: now },
    { id: generateSafeId('stu'), ownerId: LOCAL_OWNER_ID, groupId, fullName: 'Dilnoza Saidova', studentCode: 'CS-03', createdAt: now, updatedAt: now },
    { id: generateSafeId('stu'), ownerId: LOCAL_OWNER_ID, groupId, fullName: 'Sardor Toshmatov', studentCode: 'CS-04', createdAt: now, updatedAt: now },
    { id: generateSafeId('stu'), ownerId: LOCAL_OWNER_ID, groupId, fullName: 'Madina Alimova', studentCode: 'CS-05', createdAt: now, updatedAt: now },
    { id: generateSafeId('stu'), ownerId: LOCAL_OWNER_ID, groupId, fullName: 'Umidjon Qodirov', studentCode: 'CS-06', createdAt: now, updatedAt: now },
  ];

  const sampleLessons: LessonDoc[] = [
    { id: generateSafeId('lsn'), ownerId: LOCAL_OWNER_ID, groupId, title: '1-dars: JSX va Komponentlar', lessonDate: '2026-11-24', topic: 'Props va UI tarkibi', createdAt: now, updatedAt: now },
    { id: generateSafeId('lsn'), ownerId: LOCAL_OWNER_ID, groupId, title: '2-dars: useState va Hodisalar', lessonDate: '2026-11-27', topic: 'Forma boshqaruvi', createdAt: now, updatedAt: now },
    { id: generateSafeId('lsn'), ownerId: LOCAL_OWNER_ID, groupId, title: '3-dars: useEffect va API', lessonDate: '2026-12-01', topic: 'Asinxron so‘rovlar', createdAt: now, updatedAt: now },
    { id: generateSafeId('lsn'), ownerId: LOCAL_OWNER_ID, groupId, title: '4-dars: Davomat tizimi amaliyoti', lessonDate: '2026-12-04', topic: 'Jadval va hisoblash', createdAt: now, updatedAt: now },
  ];

  const pattern: AttendanceStatus[][] = [
    ['present', 'present', 'present', 'present'],
    ['present', 'present', 'absent', 'present'],
    ['present', 'present', 'present', 'present'],
    ['absent', 'present', 'absent', 'absent'],
    ['present', 'absent', 'present', 'present'],
    ['present', 'present', 'present', 'absent'],
  ];

  const sampleMarks: AttendanceMarkDoc[] = [];
  sampleStudents.forEach((student, sIdx) => {
    sampleLessons.forEach((lesson, lIdx) => {
      sampleMarks.push({
        id: `${lesson.id}__${student.id}`,
        ownerId: LOCAL_OWNER_ID,
        groupId,
        lessonId: lesson.id,
        studentId: student.id,
        status: pattern[sIdx][lIdx],
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  store.studentsByGroup[groupId] = sampleStudents;
  store.lessonsByGroup[groupId] = sampleLessons;
  store.marksByGroup[groupId] = sampleMarks;
  saveLocalStore(store);

  return { store, groupId };
}
