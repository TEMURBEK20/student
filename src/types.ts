export type Language = 'uz' | 'en';

export type AttendanceStatus = 'present' | 'absent';

export type WorkspaceTab = 'ledger' | 'students' | 'lessons' | 'reports';

export interface GroupDoc {
  id: string;
  ownerId: string;
  name: string;
  subject: string;
  academicTerm: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentDoc {
  id: string;
  ownerId: string;
  groupId: string;
  fullName: string;
  studentCode: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LessonDoc {
  id: string;
  ownerId: string;
  groupId: string;
  title: string;
  lessonDate: string; // YYYY-MM-DD
  topic: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceMarkDoc {
  id: string; // `${lessonId}__${studentId}`
  ownerId: string;
  groupId: string;
  lessonId: string;
  studentId: string;
  status: AttendanceStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StudentStats {
  student: StudentDoc;
  presentCount: number;
  absentCount: number;
  unmarkedCount: number;
  markedTotal: number;
  totalLessons: number;
  percentage: number | null; // null when no lessons marked yet
}
