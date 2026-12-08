/**
 * Security Rules Specification Verification Suite (Dirty Dozen)
 * Run against Firebase Emulator Suite when testing rules locally.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'list';
  path: string;
  actor: { uid: string; email_verified: boolean };
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Group Create',
    operation: 'create',
    path: 'groups/g1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_B',
      name: 'CS-101',
      subject: 'React JS',
      academicTerm: '2026 Kuz',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    operation: 'create',
    path: 'groups/g1',
    actor: { uid: 'teacher_A', email_verified: false },
    payload: {
      ownerId: 'teacher_A',
      name: 'CS-101',
      subject: 'React JS',
      academicTerm: '2026 Kuz',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Group Create',
    operation: 'create',
    path: 'groups/g1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      name: 'CS-101',
      subject: 'React JS',
      academicTerm: '2026 Kuz',
      isAdmin: true,
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Forged Client Timestamp',
    operation: 'create',
    path: 'groups/g1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      name: 'CS-101',
      subject: 'React JS',
      academicTerm: '2026 Kuz',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Oversized String Poisoning',
    operation: 'create',
    path: 'groups/g1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      name: 'X'.repeat(200),
      subject: 'React JS',
      academicTerm: '2026 Kuz',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned Student Create',
    operation: 'create',
    path: 'groups/nonexistent/students/s1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      groupId: 'nonexistent',
      fullName: 'Ali Valiyev',
      studentCode: 'ID-01',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Cross-Tenant Student Injection',
    operation: 'create',
    path: 'groups/group_owned_by_A/students/s1',
    actor: { uid: 'teacher_B', email_verified: true },
    payload: {
      ownerId: 'teacher_B',
      groupId: 'group_owned_by_A',
      fullName: 'Malicious Student',
      studentCode: 'ID-99',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid Lesson Date Format',
    operation: 'create',
    path: 'groups/g1/lessons/l1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      groupId: 'g1',
      title: '1-dars',
      lessonDate: '08/12/2026',
      topic: '',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned Attendance Mark',
    operation: 'create',
    path: 'groups/g1/marks/l1__fakeStudent',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      groupId: 'g1',
      lessonId: 'l1',
      studentId: 'fakeStudent',
      status: 'present',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Mark ID Mismatch',
    operation: 'create',
    path: 'groups/g1/marks/arbitrary_id',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_A',
      groupId: 'g1',
      lessonId: 'l1',
      studentId: 's1',
      status: 'present',
      createdAt: 'SERVER_TIMESTAMP',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid Attendance Status',
    operation: 'update',
    path: 'groups/g1/marks/l1__s1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      status: 'super_present',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable Field Mutation on Update',
    operation: 'update',
    path: 'groups/g1/students/s1',
    actor: { uid: 'teacher_A', email_verified: true },
    payload: {
      ownerId: 'teacher_B',
      fullName: 'Updated Name',
      updatedAt: 'SERVER_TIMESTAMP',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
];

export function verifyDirtyDozenSpec(): boolean {
  return (
    DIRTY_DOZEN_PAYLOADS.length === 12 &&
    DIRTY_DOZEN_PAYLOADS.every((tc) => tc.expectedResult === 'PERMISSION_DENIED')
  );
}
