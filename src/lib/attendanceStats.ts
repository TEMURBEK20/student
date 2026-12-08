import { AttendanceMarkDoc, GroupDoc, LessonDoc, StudentDoc, StudentStats } from '../types';

export function buildMarksMap(marks: AttendanceMarkDoc[]): Map<string, AttendanceMarkDoc> {
  const map = new Map<string, AttendanceMarkDoc>();
  for (const m of marks) {
    map.set(`${m.lessonId}__${m.studentId}`, m);
  }
  return map;
}

export function computeStudentStats(
  students: StudentDoc[],
  lessons: LessonDoc[],
  marksMap: Map<string, AttendanceMarkDoc>
): StudentStats[] {
  return students.map((student) => {
    let presentCount = 0;
    let absentCount = 0;
    let unmarkedCount = 0;

    for (const lesson of lessons) {
      const mark = marksMap.get(`${lesson.id}__${student.id}`);
      if (!mark) {
        unmarkedCount += 1;
      } else if (mark.status === 'present') {
        presentCount += 1;
      } else {
        absentCount += 1;
      }
    }

    const markedTotal = presentCount + absentCount;
    const percentage = markedTotal > 0 ? Math.round((presentCount / markedTotal) * 1000) / 10 : null;

    return {
      student,
      presentCount,
      absentCount,
      unmarkedCount,
      markedTotal,
      totalLessons: lessons.length,
      percentage,
    };
  });
}

export function computeLessonTurnout(
  lessonId: string,
  students: StudentDoc[],
  marksMap: Map<string, AttendanceMarkDoc>
): { present: number; absent: number; unmarked: number; percentage: number | null } {
  let present = 0;
  let absent = 0;
  let unmarked = 0;

  for (const s of students) {
    const mark = marksMap.get(`${lessonId}__${s.id}`);
    if (!mark) {
      unmarked += 1;
    } else if (mark.status === 'present') {
      present += 1;
    } else {
      absent += 1;
    }
  }

  const marked = present + absent;
  const percentage = marked > 0 ? Math.round((present / marked) * 1000) / 10 : null;
  return { present, absent, unmarked, percentage };
}

export function computeGroupAveragePercentage(stats: StudentStats[]): number | null {
  const valid = stats.filter((s) => s.percentage !== null);
  if (valid.length === 0) return null;
  const sum = valid.reduce((acc, s) => acc + (s.percentage ?? 0), 0);
  return Math.round((sum / valid.length) * 10) / 10;
}

export function exportAttendanceCsv(
  group: GroupDoc,
  stats: StudentStats[],
  lessons: LessonDoc[],
  marksMap: Map<string, AttendanceMarkDoc>
): void {
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headers = [
    '#',
    'Talaba F.I.Sh.',
    'Talaba ID',
    ...lessons.map((l) => `${l.title} (${l.lessonDate})`),
    'Keldi',
    'Kelmadi',
    'Davomat %',
  ];

  const rows = stats.map((row, idx) => {
    const lessonStatuses = lessons.map((l) => {
      const m = marksMap.get(`${l.id}__${row.student.id}`);
      if (!m) return '-';
      return m.status === 'present' ? 'Keldi' : 'Kelmadi';
    });
    return [
      idx + 1,
      row.student.fullName,
      row.student.studentCode || '-',
      ...lessonStatuses,
      row.presentCount,
      row.absentCount,
      row.percentage !== null ? `${row.percentage}%` : '-',
    ];
  });

  const csvLines = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n');
  // UTF-8 BOM for proper Cyrillic/Uzbek character display in Excel
  const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = group.name.replace(/[^a-zA-Z0-9_\-]+/g, '_');
  link.href = url;
  link.download = `${safeName}_davomat.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
