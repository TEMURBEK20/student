// Constants synchronized verbatim with firebase-blueprint.json and firestore.rules
export const FIELD_LIMITS = {
  OWNER_ID_MAX: 128,
  SUB_ID_MAX: 60,
  GROUP_NAME_MIN: 1,
  GROUP_NAME_MAX: 80,
  GROUP_SUBJECT_MIN: 1,
  GROUP_SUBJECT_MAX: 80,
  GROUP_TERM_MAX: 40,
  STUDENT_NAME_MIN: 1,
  STUDENT_NAME_MAX: 100,
  STUDENT_CODE_MAX: 30,
  LESSON_TITLE_MIN: 1,
  LESSON_TITLE_MAX: 120,
  LESSON_TOPIC_MAX: 200,
  LESSON_DATE_LENGTH: 10,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14);
  const raw = `${prefix}_${Date.now().toString(36)}_${randomPart}`;
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, FIELD_LIMITS.SUB_ID_MAX);
}

export function validateGroupInput(input: {
  name: string;
  subject: string;
  academicTerm: string;
}): { valid: true; data: { name: string; subject: string; academicTerm: string } } | { valid: false; reason: string } {
  const name = sanitizeText(input.name, FIELD_LIMITS.GROUP_NAME_MAX);
  const subject = sanitizeText(input.subject, FIELD_LIMITS.GROUP_SUBJECT_MAX);
  const academicTerm = sanitizeText(input.academicTerm, FIELD_LIMITS.GROUP_TERM_MAX);

  if (name.length < FIELD_LIMITS.GROUP_NAME_MIN) {
    return { valid: false, reason: 'group_name_required' };
  }
  if (subject.length < FIELD_LIMITS.GROUP_SUBJECT_MIN) {
    return { valid: false, reason: 'group_subject_required' };
  }
  return { valid: true, data: { name, subject, academicTerm } };
}

export function validateStudentInput(input: {
  fullName: string;
  studentCode: string;
}): { valid: true; data: { fullName: string; studentCode: string } } | { valid: false; reason: string } {
  const fullName = sanitizeText(input.fullName, FIELD_LIMITS.STUDENT_NAME_MAX);
  const studentCode = sanitizeText(input.studentCode, FIELD_LIMITS.STUDENT_CODE_MAX);

  if (fullName.length < FIELD_LIMITS.STUDENT_NAME_MIN) {
    return { valid: false, reason: 'student_name_required' };
  }
  return { valid: true, data: { fullName, studentCode } };
}

export function validateLessonInput(input: {
  title: string;
  lessonDate: string;
  topic: string;
}): { valid: true; data: { title: string; lessonDate: string; topic: string } } | { valid: false; reason: string } {
  const title = sanitizeText(input.title, FIELD_LIMITS.LESSON_TITLE_MAX);
  const lessonDate = input.lessonDate.trim();
  const topic = sanitizeText(input.topic, FIELD_LIMITS.LESSON_TOPIC_MAX);

  if (title.length < FIELD_LIMITS.LESSON_TITLE_MIN) {
    return { valid: false, reason: 'lesson_title_required' };
  }
  if (!DATE_PATTERN.test(lessonDate)) {
    return { valid: false, reason: 'lesson_date_invalid' };
  }
  return { valid: true, data: { title, lessonDate, topic } };
}
