// Data structure and localStorage operations for attendance app

const STORAGE_KEYS = {
  SUBJECTS: 'attendance_subjects',
  ATTENDANCE: 'attendance_records',
  SETTINGS: 'attendance_settings'
};

// Default settings
const DEFAULT_SETTINGS = {
  minimumAttendance: 75,
  semesterStart: null,
  semesterEnd: null
};

// Subject structure:
// {
//   id: string,
//   name: string,
//   teacher: string,
//   schedule: {
//     monday: [{ period: number, time: string }],
//     tuesday: [{ period: number, time: string }],
//     ...
//   }
// }

// Attendance record structure:
// {
//   date: 'YYYY-MM-DD',
//   subjectId: string,
//   status: 'present' | 'absent' | null
// }

export const getSubjects = () => {
  try {
    const subjects = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    return subjects ? JSON.parse(subjects) : [];
  } catch (error) {
    console.error('Error loading subjects:', error);
    return [];
  }
};

export const saveSubjects = (subjects) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    return true;
  } catch (error) {
    console.error('Error saving subjects:', error);
    return false;
  }
};

export const getAttendanceRecords = () => {
  try {
    const records = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return records ? JSON.parse(records) : [];
  } catch (error) {
    console.error('Error loading attendance records:', error);
    return [];
  }
};

export const saveAttendanceRecords = (records) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
    return true;
  } catch (error) {
    console.error('Error saving attendance records:', error);
    return false;
  }
};

export const getSettings = () => {
  try {
    const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return settings ? { ...DEFAULT_SETTINGS, ...JSON.parse(settings) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error loading settings:', error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

// Helper functions
export const addSubject = (subject) => {
  const subjects = getSubjects();
  const newSubject = {
    id: Date.now().toString(),
    ...subject
  };
  subjects.push(newSubject);
  return saveSubjects(subjects) ? newSubject : null;
};

export const updateSubject = (subjectId, updates) => {
  const subjects = getSubjects();
  const index = subjects.findIndex(s => s.id === subjectId);
  if (index !== -1) {
    subjects[index] = { ...subjects[index], ...updates };
    return saveSubjects(subjects);
  }
  return false;
};

export const deleteSubject = (subjectId) => {
  const subjects = getSubjects();
  const filtered = subjects.filter(s => s.id !== subjectId);
  return saveSubjects(filtered);
};

export const markAttendance = (date, subjectId, status) => {
  const records = getAttendanceRecords();
  const existingIndex = records.findIndex(r => r.date === date && r.subjectId === subjectId);

  if (existingIndex !== -1) {
    records[existingIndex].status = status;
  } else {
    records.push({ date, subjectId, status });
  }

  return saveAttendanceRecords(records);
};

export const getAttendanceForDate = (date) => {
  const records = getAttendanceRecords();
  return records.filter(r => r.date === date);
};

export const getAttendanceStats = (subjectId, startDate = null, endDate = null) => {
  const records = getAttendanceRecords();
  const subjectRecords = records.filter(r => r.subjectId === subjectId);

  let filteredRecords = subjectRecords;
  if (startDate && endDate) {
    filteredRecords = subjectRecords.filter(r => r.date >= startDate && r.date <= endDate);
  }

  const total = filteredRecords.length;
  const present = filteredRecords.filter(r => r.status === 'present').length;
  const absent = filteredRecords.filter(r => r.status === 'absent').length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return { total, present, absent, percentage };
};