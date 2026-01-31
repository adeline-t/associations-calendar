/**
 * Domain Constants - Simplified & Unified
 */

/* ============================================
   USER TYPES (from database ENUM)
   ============================================ */
export const USER_TYPES = {
  MEMBER: "member",
  TEACHER: "teacher",
  BOARD_MEMBER: "board_member",
  HELPER: "helper",
  STUDENT: "student",
};

export const USER_TYPE_LABELS = {
  [USER_TYPES.MEMBER]: {
    value: USER_TYPES.MEMBER,
    label: "Membre",
  },
  [USER_TYPES.TEACHER]: {
    value: USER_TYPES.TEACHER,
    label: "Enseignant",
  },
  [USER_TYPES.BOARD_MEMBER]: {
    value: USER_TYPES.BOARD_MEMBER,
    label: "Membre du bureau",
  },
  [USER_TYPES.HELPER]: {
    value: USER_TYPES.HELPER,
    label: "Assistant",
  },
  [USER_TYPES.STUDENT]: {
    value: USER_TYPES.STUDENT,
    label: "Élève",
  },
};

export const getUserTypeConfig = (type) => USER_TYPE_LABELS[type] || null;
export const getUserTypeLabel = (type) =>
  getUserTypeConfig(type)?.label ?? type;

/* ============================================
   STATUS TYPES
   ============================================ */
export const STATUS_TYPES = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

export const STATUS_LABELS = {
  [STATUS_TYPES.ACTIVE]: {
    value: "active",
    label: "Actif",
  },
  [STATUS_TYPES.INACTIVE]: {
    value: "inactive",
    label: "Inactif",
  },
};

export const getStatusConfig = (type) => STATUS_LABELS[type] || null;
export const getStatusLabel = (type) => getStatusConfig(type)?.label ?? type;

/* ============================================
   RECURRENCE FREQUENCIES (from database ENUM)
   ============================================ */
export const RECURRENCE_FREQUENCIES = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
};

export const RECURRENCE_FREQUENCY_LABELS = {
  [RECURRENCE_FREQUENCIES.DAILY]: {
    value: RECURRENCE_FREQUENCIES.DAILY,
    label: "Quotidien",
  },
  [RECURRENCE_FREQUENCIES.WEEKLY]: {
    value: RECURRENCE_FREQUENCIES.WEEKLY,
    label: "Hebdomadaire",
  },
  [RECURRENCE_FREQUENCIES.MONTHLY]: {
    value: RECURRENCE_FREQUENCIES.MONTHLY,
    label: "Mensuel",
  },
};

export const getRecurrenceFrequencyConfig = (freq) =>
  RECURRENCE_FREQUENCY_LABELS[freq] || null;
export const getRecurrenceFrequencyLabel = (freq) =>
  getRecurrenceFrequencyConfig(freq)?.label ?? freq;

/* ============================================
   WEEK DAYS
   ============================================ */
export const WEEK_DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
export const WEEK_DAYS_EN = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const weekDayCodeToFr = (code) => {
  if (!code) return null;
  const idx = WEEK_DAYS_EN.indexOf(String(code).toLowerCase());
  return idx === -1 ? null : WEEK_DAYS[idx];
};
