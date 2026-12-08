import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import {
  generateSafeId,
  validateGroupInput,
  validateLessonInput,
  validateStudentInput,
} from '../lib/validation';
import { AttendanceStatus } from '../types';

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('User must be signed in.');
  }
  return uid;
}

export async function createGroup(input: {
  name: string;
  subject: string;
  academicTerm: string;
}): Promise<string> {
  const uid = requireUid();
  const validated = validateGroupInput(input);
  if (!validated.valid) {
    throw new Error(validated.reason);
  }

  const groupId = generateSafeId('grp');
  const path = `groups/${groupId}`;
  try {
    await setDoc(doc(db, 'groups', groupId), {
      ownerId: uid,
      name: validated.data.name,
      subject: validated.data.subject,
      academicTerm: validated.data.academicTerm,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return groupId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateGroup(
  groupId: string,
  input: { name: string; subject: string; academicTerm: string }
): Promise<void> {
  requireUid();
  const validated = validateGroupInput(input);
  if (!validated.valid) {
    throw new Error(validated.reason);
  }

  const path = `groups/${groupId}`;
  try {
    await updateDoc(doc(db, 'groups', groupId), {
      name: validated.data.name,
      subject: validated.data.subject,
      academicTerm: validated.data.academicTerm,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGroupCascade(groupId: string): Promise<void> {
  const uid = requireUid();
  const path = `groups/${groupId}`;
  try {
    const [studentsSnap, lessonsSnap, marksSnap] = await Promise.all([
      getDocs(query(collection(db, 'groups', groupId, 'students'), where('ownerId', '==', uid), limit(500))),
      getDocs(query(collection(db, 'groups', groupId, 'lessons'), where('ownerId', '==', uid), limit(500))),
      getDocs(query(collection(db, 'groups', groupId, 'marks'), where('ownerId', '==', uid), limit(1500))),
    ]);

    const refsToDelete = [
      ...marksSnap.docs.map((d) => d.ref),
      ...studentsSnap.docs.map((d) => d.ref),
      ...lessonsSnap.docs.map((d) => d.ref),
    ];

    // Commit in chunks of 400 to respect Firestore 500-op batch limit
    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(db);
      refsToDelete.slice(i, i + 400).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }

    await deleteDoc(doc(db, 'groups', groupId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addStudent(
  groupId: string,
  input: { fullName: string; studentCode: string }
): Promise<string> {
  const uid = requireUid();
  const validated = validateStudentInput(input);
  if (!validated.valid) {
    throw new Error(validated.reason);
  }

  const studentId = generateSafeId('stu');
  const path = `groups/${groupId}/students/${studentId}`;
  try {
    await setDoc(doc(db, 'groups', groupId, 'students', studentId), {
      ownerId: uid,
      groupId,
      fullName: validated.data.fullName,
      studentCode: validated.data.studentCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return studentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function bulkAddStudents(groupId: string, names: string[]): Promise<number> {
  const uid = requireUid();
  const validItems = names
    .map((raw) => validateStudentInput({ fullName: raw, studentCode: '' }))
    .filter((res): res is { valid: true; data: { fullName: string; studentCode: string } } => res.valid)
    .slice(0, 100);

  if (validItems.length === 0) return 0;

  const path = `groups/${groupId}/students`;
  try {
    const batch = writeBatch(db);
    for (const item of validItems) {
      const studentId = generateSafeId('stu');
      batch.set(doc(db, 'groups', groupId, 'students', studentId), {
        ownerId: uid,
        groupId,
        fullName: item.data.fullName,
        studentCode: item.data.studentCode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return validItems.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudent(
  groupId: string,
  studentId: string,
  input: { fullName: string; studentCode: string }
): Promise<void> {
  requireUid();
  const validated = validateStudentInput(input);
  if (!validated.valid) {
    throw new Error(validated.reason);
  }

  const path = `groups/${groupId}/students/${studentId}`;
  try {
    await updateDoc(doc(db, 'groups', groupId, 'students', studentId), {
      fullName: validated.data.fullName,
      studentCode: validated.data.studentCode,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudentCascade(groupId: string, studentId: string): Promise<void> {
  const uid = requireUid();
  const path = `groups/${groupId}/students/${studentId}`;
  try {
    const marksSnap = await getDocs(
      query(
        collection(db, 'groups', groupId, 'marks'),
        where('ownerId', '==', uid),
        where('studentId', '==', studentId),
        limit(500)
      )
    );
    const batch = writeBatch(db);
    marksSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'groups', groupId, 'students', studentId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addLesson(
  groupId: string,
  input: { title: string; lessonDate: string; topic: string }
): Promise<string> {
  const uid = requireUid();
  const validated = validateLessonInput(input);
  if (!validated.valid) {
    throw new Error(validated.reason);
  }

  const lessonId = generateSafeId('lsn');
  const path = `groups/${groupId}/lessons/${lessonId}`;
  try {
    await setDoc(doc(db, 'groups', groupId, 'lessons', lessonId), {
      ownerId: uid,
      groupId,
      title: validated.data.title,
      lessonDate: validated.data.lessonDate,
      topic: validated.data.topic,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return lessonId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLesson(
  groupId: string,
  lessonId: string,
  input: { title: string; lessonDate: string; topic: string }
): Promise<void> {
  requireUid();
  const validated = validateLessonInput(input);
  if (!validated.valid) {
    throw new Error(validated.reason);
  }

  const path = `groups/${groupId}/lessons/${lessonId}`;
  try {
    await updateDoc(doc(db, 'groups', groupId, 'lessons', lessonId), {
      title: validated.data.title,
      lessonDate: validated.data.lessonDate,
      topic: validated.data.topic,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLessonCascade(groupId: string, lessonId: string): Promise<void> {
  const uid = requireUid();
  const path = `groups/${groupId}/lessons/${lessonId}`;
  try {
    const marksSnap = await getDocs(
      query(
        collection(db, 'groups', groupId, 'marks'),
        where('ownerId', '==', uid),
        where('lessonId', '==', lessonId),
        limit(500)
      )
    );
    const batch = writeBatch(db);
    marksSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'groups', groupId, 'lessons', lessonId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setAttendanceMark(params: {
  groupId: string;
  lessonId: string;
  studentId: string;
  status: AttendanceStatus | null;
  existsAlready: boolean;
}): Promise<void> {
  const uid = requireUid();
  const { groupId, lessonId, studentId, status, existsAlready } = params;
  const markId = `${lessonId}__${studentId}`;
  const ref = doc(db, 'groups', groupId, 'marks', markId);
  const path = `groups/${groupId}/marks/${markId}`;

  try {
    if (status === null) {
      if (existsAlready) {
        await deleteDoc(ref);
      }
      return;
    }

    if (existsAlready) {
      await updateDoc(ref, {
        status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        groupId,
        lessonId,
        studentId,
        status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existsAlready ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function markAllForLesson(params: {
  groupId: string;
  lessonId: string;
  studentIds: string[];
  existingIds: Set<string>;
  status: AttendanceStatus;
}): Promise<void> {
  const uid = requireUid();
  const { groupId, lessonId, studentIds, existingIds, status } = params;
  if (studentIds.length === 0) return;

  const path = `groups/${groupId}/marks`;
  try {
    for (let i = 0; i < studentIds.length; i += 400) {
      const batch = writeBatch(db);
      for (const studentId of studentIds.slice(i, i + 400)) {
        const markId = `${lessonId}__${studentId}`;
        const ref = doc(db, 'groups', groupId, 'marks', markId);
        if (existingIds.has(markId)) {
          batch.update(ref, {
            status,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            ownerId: uid,
            groupId,
            lessonId,
            studentId,
            status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedSampleGroup(): Promise<string> {
  const uid = requireUid();
  const groupId = generateSafeId('grp');

  // Step 1: Create parent group first so Master Gate exists() passes for child writes
  try {
    await setDoc(doc(db, 'groups', groupId), {
      ownerId: uid,
      name: 'CS-204',
      subject: 'React JS Frontend',
      academicTerm: '2026 Kuz',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `groups/${groupId}`);
  }

  // Step 2: Create 6 sample students and 4 sample lessons in a batch
  const sampleStudents = [
    { id: generateSafeId('stu'), fullName: 'Aziza Rahimova', studentCode: 'CS-01' },
    { id: generateSafeId('stu'), fullName: 'Jasur Karimov', studentCode: 'CS-02' },
    { id: generateSafeId('stu'), fullName: 'Dilnoza Saidova', studentCode: 'CS-03' },
    { id: generateSafeId('stu'), fullName: 'Sardor Toshmatov', studentCode: 'CS-04' },
    { id: generateSafeId('stu'), fullName: 'Madina Alimova', studentCode: 'CS-05' },
    { id: generateSafeId('stu'), fullName: 'Umidjon Qodirov', studentCode: 'CS-06' },
  ];

  const sampleLessons = [
    { id: generateSafeId('lsn'), title: '1-dars: JSX va Komponentlar', lessonDate: '2026-11-24', topic: 'Props va UI tarkibi' },
    { id: generateSafeId('lsn'), title: '2-dars: useState va Hodisalar', lessonDate: '2026-11-27', topic: 'Forma boshqaruvi' },
    { id: generateSafeId('lsn'), title: '3-dars: useEffect va API', lessonDate: '2026-12-01', topic: 'Asinxron so‘rovlar' },
    { id: generateSafeId('lsn'), title: '4-dars: Davomat tizimi amaliyoti', lessonDate: '2026-12-04', topic: 'Jadval va hisoblash' },
  ];

  try {
    const batch1 = writeBatch(db);
    for (const s of sampleStudents) {
      batch1.set(doc(db, 'groups', groupId, 'students', s.id), {
        ownerId: uid,
        groupId,
        fullName: s.fullName,
        studentCode: s.studentCode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const l of sampleLessons) {
      batch1.set(doc(db, 'groups', groupId, 'lessons', l.id), {
        ownerId: uid,
        groupId,
        title: l.title,
        lessonDate: l.lessonDate,
        topic: l.topic,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch1.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `groups/${groupId}/students`);
  }

  // Step 3: Create realistic marks so percentages showcase High / Fair / Low tiers
  const pattern: AttendanceStatus[][] = [
    ['present', 'present', 'present', 'present'], // 100%
    ['present', 'present', 'absent', 'present'], // 75%
    ['present', 'present', 'present', 'present'], // 100%
    ['absent', 'present', 'absent', 'absent'], // 25%
    ['present', 'absent', 'present', 'present'], // 75%
    ['present', 'present', 'present', 'absent'], // 75%
  ];

  try {
    const batch2 = writeBatch(db);
    sampleStudents.forEach((student, sIdx) => {
      sampleLessons.forEach((lesson, lIdx) => {
        const markId = `${lesson.id}__${student.id}`;
        batch2.set(doc(db, 'groups', groupId, 'marks', markId), {
          ownerId: uid,
          groupId,
          lessonId: lesson.id,
          studentId: student.id,
          status: pattern[sIdx][lIdx],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    });
    await batch2.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `groups/${groupId}/marks`);
  }

  return groupId;
}
