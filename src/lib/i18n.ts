import { Language } from '../types';

export const COPY: Record<
  Language,
  {
    brand: string;
    nav: {
      ledger: string;
      students: string;
      lessons: string;
      reports: string;
    };
    auth: {
      signIn: string;
      signOut: string;
      signingIn: string;
      heroTitle: string;
      heroSubtitle: string;
      feature1Title: string;
      feature1Desc: string;
      feature2Title: string;
      feature2Desc: string;
      feature3Title: string;
      feature3Desc: string;
      ctaHint: string;
      unverifiedTitle: string;
      unverifiedDesc: string;
      localModeBtn: string;
      domainErrorTitle: string;
      domainErrorDesc: string;
      copyDomain: string;
      copied: string;
      openFirebaseConsole: string;
    };
    sidebar: {
      groupsHeading: string;
      newGroup: string;
      noGroups: string;
      createSample: string;
      creatingSample: string;
      teacherLabel: string;
      localModeLabel: string;
      localModeSub: string;
      exitLocalMode: string;
      studentsUnit: string;
    };
    toolbar: {
      searchPlaceholder: string;
      exportCsv: string;
      addStudent: string;
      addLesson: string;
      newGroupCta: string;
      editGroup: string;
      deleteGroup: string;
      confirmDeleteGroup: string;
      cancel: string;
      save: string;
    };
    metrics: {
      totalStudents: string;
      totalLessons: string;
      avgAttendance: string;
      atRiskStudents: string;
      below60: string;
      noDataYet: string;
    };
    ledger: {
      studentCol: string;
      percentCol: string;
      ratioCol: string;
      present: string;
      absent: string;
      unmarked: string;
      presentShort: string;
      absentShort: string;
      unmarkedShort: string;
      markAllPresent: string;
      markAllAbsent: string;
      quickRollCall: string;
      closeRollCall: string;
      lessonTurnout: string;
      emptyTitle: string;
      emptyDesc: string;
      statusGood: string;
      statusWarn: string;
      statusLow: string;
      statusNone: string;
      clickHint: string;
      filterAll: string;
      filterBelow80: string;
      filterBelow60: string;
    };
    studentsView: {
      title: string;
      subtitle: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      codeLabel: string;
      codePlaceholder: string;
      addOne: string;
      bulkToggle: string;
      bulkLabel: string;
      bulkPlaceholder: string;
      bulkSubmit: string;
      edit: string;
      delete: string;
      confirmDelete: string;
      empty: string;
      codeCol: string;
      presentCol: string;
      absentCol: string;
      actionsCol: string;
    };
    lessonsView: {
      title: string;
      subtitle: string;
      titleLabel: string;
      titlePlaceholder: string;
      dateLabel: string;
      topicLabel: string;
      topicPlaceholder: string;
      addLesson: string;
      takeAttendance: string;
      edit: string;
      delete: string;
      confirmDelete: string;
      empty: string;
      dateCol: string;
      lessonCol: string;
      turnoutCol: string;
      actionsCol: string;
    };
    reportsView: {
      title: string;
      subtitle: string;
      studentRanking: string;
      lessonBreakdown: string;
      statusCol: string;
      presentCountCol: string;
      absentCountCol: string;
      unmarkedCountCol: string;
      percentageCol: string;
    };
    modals: {
      createGroupTitle: string;
      editGroupTitle: string;
      groupNameLabel: string;
      groupNamePlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      termLabel: string;
      termPlaceholder: string;
      editStudentTitle: string;
      editLessonTitle: string;
    };
    errors: {
      group_name_required: string;
      group_subject_required: string;
      student_name_required: string;
      lesson_title_required: string;
      lesson_date_invalid: string;
      generic: string;
    };
    emptyWorkspace: {
      title: string;
      desc: string;
      createFirst: string;
      orSample: string;
    };
  }
> = {
  uz: {
    brand: 'DarsDaftar',
    nav: {
      ledger: 'Davomat jurnali',
      students: 'Talabalar',
      lessons: 'Darslar',
      reports: 'Hisobot',
    },
    auth: {
      signIn: 'Google bilan kirish',
      signOut: 'Chiqish',
      signingIn: 'Kirilmoqda...',
      heroTitle: 'Guruh talabalari va darslar davomatini aniq yuriting',
      heroSubtitle:
        'Har bir guruh uchun talabalar ro‘yxati va darslarni kiriting, har darsda kim kelgani yoki kelmaganini bir bosishda belgilang va har bir talabaning davomat foizini real vaqtda kuzating.',
      feature1Title: 'Guruh va darslar jadvali',
      feature1Desc: 'Bir nechta guruhlarni boshqaring, talabalarni bittalab yoki ro‘yxatdan biryo‘la qo‘shing.',
      feature2Title: 'Tezkor yo‘qlama',
      feature2Desc: 'Har bir dars ustunida Keldi yoki Kelmadi holatini belgilang va butun guruhni bir klikda to‘ldiring.',
      feature3Title: 'Avtomatik davomat foizi',
      feature3Desc: 'Har bir talabaning kelgan darslar soni va aniq davomat foizi avtomatik hisoblanadi va CSV ko‘rinishida yuklanadi.',
      ctaHint: 'Ma’lumotlaringiz bulutda xavfsiz saqlanadi va istalgan qurilmadan ochiladi.',
      unverifiedTitle: 'Email tasdiqlanmagan',
      unverifiedDesc: 'Davomat ma’lumotlarini saqlash uchun tasdiqlangan Google hisobidan foydalaning.',
      localModeBtn: 'Lokal rejimda ochish (Google‘siz)',
      domainErrorTitle: 'Domen ruxsat etilmagan (auth/unauthorized-domain)',
      domainErrorDesc:
        'Google bilan kirish uchun ushbu domenni Firebase Console → Authentication → Settings → Authorized domains ro‘yxatiga qo‘shing, yoki hoziroq lokal rejimda davom eting:',
      copyDomain: 'Domenni nusxalash',
      copied: 'Nusxalandi',
      openFirebaseConsole: 'Firebase Console’ni ochish',
    },
    sidebar: {
      groupsHeading: 'Guruhlar',
      newGroup: 'Yangi guruh',
      noGroups: 'Hozircha guruhlar yo‘q',
      createSample: 'Namuna guruh yaratish',
      creatingSample: 'Yaratilmoqda...',
      teacherLabel: 'O‘qituvchi',
      localModeLabel: 'Lokal rejim',
      localModeSub: 'Brauzer xotirasida saqlanadi',
      exitLocalMode: 'Kirish oynasiga qaytish',
      studentsUnit: 'talaba',
    },
    toolbar: {
      searchPlaceholder: 'Talaba ismi yoki kodi bo‘yicha qidirish...',
      exportCsv: 'CSV yuklab olish',
      addStudent: 'Talaba qo‘shish',
      addLesson: 'Dars qo‘shish',
      newGroupCta: 'Yangi guruh',
      editGroup: 'Tahrirlash',
      deleteGroup: 'Guruhni o‘chirish',
      confirmDeleteGroup: 'Guruh va barcha davomat yozuvlari o‘chirilsinmi?',
      cancel: 'Bekor qilish',
      save: 'Saqlash',
    },
    metrics: {
      totalStudents: 'Jami talabalar',
      totalLessons: 'O‘tilgan darslar',
      avgAttendance: 'O‘rtacha davomat',
      atRiskStudents: 'Past davomat (<60%)',
      below60: 'nazorat talab',
      noDataYet: 'Hali belgilanmagan',
    },
    ledger: {
      studentCol: 'Talaba',
      percentCol: 'Davomat %',
      ratioCol: 'Keldi / Jami',
      present: 'Keldi',
      absent: 'Kelmadi',
      unmarked: 'Belgilanmagan',
      presentShort: 'Keldi',
      absentShort: 'Yo‘q',
      unmarkedShort: '—',
      markAllPresent: 'Hammasini keldi',
      markAllAbsent: 'Hammasini kelmadi',
      quickRollCall: 'Tezkor yo‘qlama',
      closeRollCall: 'Jadvalga qaytish',
      lessonTurnout: 'Dars qatnashuvi',
      emptyTitle: 'Jurnalni boshlash uchun talaba va dars qo‘shing',
      emptyDesc: 'Avval guruhga talabalar ro‘yxatini va kamida bitta dars sanasini kiriting.',
      statusGood: 'Yaxshi',
      statusWarn: 'O‘rtacha',
      statusLow: 'Past',
      statusNone: 'Bo‘sh',
      clickHint: 'Katakchani bosib Keldi / Kelmadi holatini o‘zgartiring',
      filterAll: 'Barchasi',
      filterBelow80: '80% dan past',
      filterBelow60: '60% dan past',
    },
    studentsView: {
      title: 'Guruh talabalari',
      subtitle: 'Talabalarni bittalab yoki ro‘yxatdan bir nechtasini birdaniga kiriting.',
      fullNameLabel: 'Talaba F.I.Sh.',
      fullNamePlaceholder: 'Masalan: Karimov Jasur',
      codeLabel: 'Talaba ID / Kodi (ixtiyoriy)',
      codePlaceholder: 'Masalan: ID-204',
      addOne: 'Talabani qo‘shish',
      bulkToggle: 'Ro‘yxatdan ko‘p talaba qo‘shish',
      bulkLabel: 'Har bir qatorga bitta talaba ismini yozing (yoki nusxalab qo‘ying)',
      bulkPlaceholder: 'Aziza Rahimova\nBobur Toshmatov\nDilnoza Saidova',
      bulkSubmit: 'Ro‘yxatni qo‘shish',
      edit: 'Tahrirlash',
      delete: 'O‘chirish',
      confirmDelete: 'O‘chirilsinmi?',
      empty: 'Bu guruhda hali talaba kiritilmagan.',
      codeCol: 'Kod',
      presentCol: 'Keldi',
      absentCol: 'Kelmadi',
      actionsCol: 'Amallar',
    },
    lessonsView: {
      title: 'Darslar jadvali',
      subtitle: 'Har bir dars sanasi va mavzusini kiriting, so‘ng yo‘qlama qiling.',
      titleLabel: 'Dars nomi',
      titlePlaceholder: 'Masalan: 1-dars: React asoslari',
      dateLabel: 'Dars sanasi',
      topicLabel: 'Mavzu yoki izoh (ixtiyoriy)',
      topicPlaceholder: 'Masalan: Komponentlar va props',
      addLesson: 'Darsni qo‘shish',
      takeAttendance: 'Yo‘qlama qilish',
      edit: 'Tahrirlash',
      delete: 'O‘chirish',
      confirmDelete: 'O‘chirilsinmi?',
      empty: 'Bu guruhda hali darslar kiritilmagan.',
      dateCol: 'Sana',
      lessonCol: 'Dars va mavzu',
      turnoutCol: 'Qatnashuv',
      actionsCol: 'Amallar',
    },
    reportsView: {
      title: 'Davomat hisoboti',
      subtitle: 'Har bir talabaning umumiy davomat ko‘rsatkichlari va darslar kesimida tahlil.',
      studentRanking: 'Talabalar bo‘yicha natijalar',
      lessonBreakdown: 'Darslar bo‘yicha qatnashuv',
      statusCol: 'Holat',
      presentCountCol: 'Kelgan',
      absentCountCol: 'Kelmagan',
      unmarkedCountCol: 'Belgilanmagan',
      percentageCol: 'Davomat %',
    },
    modals: {
      createGroupTitle: 'Yangi guruh yaratish',
      editGroupTitle: 'Guruh ma’lumotlarini tahrirlash',
      groupNameLabel: 'Guruh nomi',
      groupNamePlaceholder: 'Masalan: CS-204',
      subjectLabel: 'Fan nomi',
      subjectPlaceholder: 'Masalan: Frontend React JS',
      termLabel: 'Semestr / Davr (ixtiyoriy)',
      termPlaceholder: 'Masalan: 2026 Kuz',
      editStudentTitle: 'Talabani tahrirlash',
      editLessonTitle: 'Darsni tahrirlash',
    },
    errors: {
      group_name_required: 'Guruh nomini kiriting.',
      group_subject_required: 'Fan nomini kiriting.',
      student_name_required: 'Talaba F.I.Sh. ni kiriting.',
      lesson_title_required: 'Dars nomini kiriting.',
      lesson_date_invalid: 'Sana YYYY-MM-DD ko‘rinishida bo‘lishi kerak.',
      generic: 'Saqlashda xatolik yuz berdi. Qayta urinib ko‘ring.',
    },
    emptyWorkspace: {
      title: 'Birinchi guruhingizni yarating',
      desc: 'Talabalar ro‘yxatini kiritish, darslar qo‘shish va davomat foizini hisoblash uchun guruh yarating yoki namuna guruhdan boshlang.',
      createFirst: 'Yangi guruh yaratish',
      orSample: 'Namuna guruh bilan sinab ko‘rish',
    },
  },
  en: {
    brand: 'DarsDaftar',
    nav: {
      ledger: 'Attendance Ledger',
      students: 'Students',
      lessons: 'Lessons',
      reports: 'Reports',
    },
    auth: {
      signIn: 'Sign in with Google',
      signOut: 'Sign out',
      signingIn: 'Signing in...',
      heroTitle: 'Track student attendance and lesson percentages with precision',
      heroSubtitle:
        'Create student groups and lessons, mark present or absent in one click per session, and calculate live attendance percentages for every student.',
      feature1Title: 'Groups & Lesson Schedule',
      feature1Desc: 'Organize multiple classes and add students individually or paste an entire roster at once.',
      feature2Title: 'Fast Roll Call',
      feature2Desc: 'Mark Present or Absent directly in the ledger matrix or use single-lesson Roll Call mode.',
      feature3Title: 'Automatic Percentages',
      feature3Desc: 'Each student’s attendance percentage updates immediately and exports cleanly to CSV.',
      ctaHint: 'Your groups, lessons, and attendance records sync securely across sessions.',
      unverifiedTitle: 'Email not verified',
      unverifiedDesc: 'Please sign in with a verified Google account to save attendance records.',
      localModeBtn: 'Continue in Local Mode (No Sign-In)',
      domainErrorTitle: 'Domain not authorized (auth/unauthorized-domain)',
      domainErrorDesc:
        'To enable Google Sign-In on this deployment, add this hostname in Firebase Console → Authentication → Settings → Authorized domains, or continue immediately in Local Mode:',
      copyDomain: 'Copy domain',
      copied: 'Copied',
      openFirebaseConsole: 'Open Firebase Console',
    },
    sidebar: {
      groupsHeading: 'Groups',
      newGroup: 'New Group',
      noGroups: 'No groups yet',
      createSample: 'Create sample group',
      creatingSample: 'Creating...',
      teacherLabel: 'Teacher',
      localModeLabel: 'Local Mode',
      localModeSub: 'Saved in browser storage',
      exitLocalMode: 'Back to Sign-In',
      studentsUnit: 'students',
    },
    toolbar: {
      searchPlaceholder: 'Search student name or ID...',
      exportCsv: 'Export CSV',
      addStudent: 'Add Student',
      addLesson: 'Add Lesson',
      newGroupCta: 'New Group',
      editGroup: 'Edit',
      deleteGroup: 'Delete Group',
      confirmDeleteGroup: 'Delete this group and all its records?',
      cancel: 'Cancel',
      save: 'Save',
    },
    metrics: {
      totalStudents: 'Total Students',
      totalLessons: 'Lessons Logged',
      avgAttendance: 'Average Attendance',
      atRiskStudents: 'Low Attendance (<60%)',
      below60: 'need attention',
      noDataYet: 'Not marked yet',
    },
    ledger: {
      studentCol: 'Student',
      percentCol: 'Attendance %',
      ratioCol: 'Present / Marked',
      present: 'Present',
      absent: 'Absent',
      unmarked: 'Unmarked',
      presentShort: 'Present',
      absentShort: 'Absent',
      unmarkedShort: '—',
      markAllPresent: 'Mark all present',
      markAllAbsent: 'Mark all absent',
      quickRollCall: 'Roll Call',
      closeRollCall: 'Back to Matrix',
      lessonTurnout: 'Lesson turnout',
      emptyTitle: 'Add students and lessons to start taking attendance',
      emptyDesc: 'Add students to this group and schedule at least one lesson date.',
      statusGood: 'Good',
      statusWarn: 'Fair',
      statusLow: 'Low',
      statusNone: 'Empty',
      clickHint: 'Click any cell to toggle Present / Absent',
      filterAll: 'All',
      filterBelow80: 'Below 80%',
      filterBelow60: 'Below 60%',
    },
    studentsView: {
      title: 'Group Students',
      subtitle: 'Add students one by one or paste a multi-line roster at once.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Jasur Karimov',
      codeLabel: 'Student ID / Code (optional)',
      codePlaceholder: 'e.g. ID-204',
      addOne: 'Add Student',
      bulkToggle: 'Bulk paste student list',
      bulkLabel: 'Enter one student name per line',
      bulkPlaceholder: 'Aziza Rahimova\nBobur Toshmatov\nDilnoza Saidova',
      bulkSubmit: 'Import Roster',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Confirm?',
      empty: 'No students added to this group yet.',
      codeCol: 'Code',
      presentCol: 'Present',
      absentCol: 'Absent',
      actionsCol: 'Actions',
    },
    lessonsView: {
      title: 'Lesson Schedule',
      subtitle: 'Add lesson dates and topics, then launch roll call for any session.',
      titleLabel: 'Lesson Title',
      titlePlaceholder: 'e.g. Lesson 1: React Fundamentals',
      dateLabel: 'Date',
      topicLabel: 'Topic / Notes (optional)',
      topicPlaceholder: 'e.g. Components and props',
      addLesson: 'Add Lesson',
      takeAttendance: 'Take Attendance',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Confirm?',
      empty: 'No lessons created for this group yet.',
      dateCol: 'Date',
      lessonCol: 'Lesson & Topic',
      turnoutCol: 'Turnout',
      actionsCol: 'Actions',
    },
    reportsView: {
      title: 'Attendance Report',
      subtitle: 'Per-student attendance percentages and session-by-session turnout breakdown.',
      studentRanking: 'Student Attendance Summary',
      lessonBreakdown: 'Lesson Turnout Breakdown',
      statusCol: 'Status',
      presentCountCol: 'Present',
      absentCountCol: 'Absent',
      unmarkedCountCol: 'Unmarked',
      percentageCol: 'Attendance %',
    },
    modals: {
      createGroupTitle: 'Create New Group',
      editGroupTitle: 'Edit Group Details',
      groupNameLabel: 'Group Name',
      groupNamePlaceholder: 'e.g. CS-204',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'e.g. Frontend React JS',
      termLabel: 'Academic Term (optional)',
      termPlaceholder: 'e.g. Fall 2026',
      editStudentTitle: 'Edit Student',
      editLessonTitle: 'Edit Lesson',
    },
    errors: {
      group_name_required: 'Please enter a group name.',
      group_subject_required: 'Please enter a subject name.',
      student_name_required: 'Please enter the student name.',
      lesson_title_required: 'Please enter a lesson title.',
      lesson_date_invalid: 'Date must use YYYY-MM-DD format.',
      generic: 'Could not save changes. Please try again.',
    },
    emptyWorkspace: {
      title: 'Create your first group',
      desc: 'Start by creating a student group or load a sample group to explore live attendance marking and percentage calculation.',
      createFirst: 'Create Group',
      orSample: 'Load Sample Group',
    },
  },
};
