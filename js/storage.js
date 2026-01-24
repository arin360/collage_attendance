/**
 * Storage Manager - Handles all localStorage operations
 * Manages subjects, timetable, attendance records, and app settings
 */

class StorageManager {
  constructor() {
    this.prefix = 'collegeAttendance_';
    this.initializeDefaultData();
  }

  // Initialize default data structure
  initializeDefaultData() {
    if (!this.getSubjects()) {
      this.setSubjects([]);
    }
    if (!this.getTimetable()) {
      this.setTimetable([]);
    }
    if (!this.getAttendanceRecords()) {
      this.setAttendanceRecords({});
    }
    if (!this.getSettings()) {
      this.setSettings({
        minAttendancePercentage: 75,
        semesterStartDate: new Date().toISOString().split('T')[0],
        semesterEndDate: new Date(new Date().getFullYear(), new Date().getMonth() + 6, 0).toISOString().split('T')[0],
        theme: 'light',
        geminiApiKey: '',
        useGeminiPredictions: false
      });
    }
  }

  // Apply theme
  applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  // Get all subjects
  getSubjects() {
    return JSON.parse(localStorage.getItem(this.prefix + 'subjects') || 'null');
  }

  // Add subject
  addSubject(subject) {
    const subjects = this.getSubjects() || [];
    subject.id = Date.now().toString();
    subject.createdAt = new Date().toISOString();
    subjects.push(subject);
    this.setSubjects(subjects);
    return subject;
  }

  // Update subject
  updateSubject(subjectId, updates) {
    const subjects = this.getSubjects() || [];
    const index = subjects.findIndex(s => s.id === subjectId);
    if (index !== -1) {
      subjects[index] = { ...subjects[index], ...updates };
      this.setSubjects(subjects);
      return subjects[index];
    }
    return null;
  }

  // Delete subject
  deleteSubject(subjectId) {
    let subjects = this.getSubjects() || [];
    subjects = subjects.filter(s => s.id !== subjectId);
    this.setSubjects(subjects);
    // Also delete all attendance records for this subject
    const records = this.getAttendanceRecords() || {};
    Object.keys(records).forEach(date => {
      if (records[date]) {
        delete records[date][subjectId];
      }
    });
    this.setAttendanceRecords(records);
  }

  setSubjects(subjects) {
    localStorage.setItem(this.prefix + 'subjects', JSON.stringify(subjects));
  }

  // Get timetable
  getTimetable() {
    return JSON.parse(localStorage.getItem(this.prefix + 'timetable') || 'null');
  }

  // Add timetable entry
  addTimetableEntry(entry) {
    const timetable = this.getTimetable() || [];
    entry.id = Date.now().toString();
    timetable.push(entry);
    this.setTimetable(timetable);
    return entry;
  }

  // Update timetable entry
  updateTimetableEntry(entryId, updates) {
    let timetable = this.getTimetable() || [];
    const index = timetable.findIndex(e => e.id === entryId);
    if (index !== -1) {
      timetable[index] = { ...timetable[index], ...updates };
      this.setTimetable(timetable);
      return timetable[index];
    }
    return null;
  }

  // Delete timetable entry
  deleteTimetableEntry(entryId) {
    let timetable = this.getTimetable() || [];
    timetable = timetable.filter(e => e.id !== entryId);
    this.setTimetable(timetable);
  }

  setTimetable(timetable) {
    localStorage.setItem(this.prefix + 'timetable', JSON.stringify(timetable));
  }

  // Get timetable for specific day
  getTimetableForDay(dayIndex) {
    const timetable = this.getTimetable() || [];
    return timetable.filter(e => e.dayIndex === dayIndex);
  }

  // Get attendance records
  getAttendanceRecords() {
    return JSON.parse(localStorage.getItem(this.prefix + 'attendance') || 'null');
  }

  // Mark attendance
  markAttendance(date, subjectId, attended) {
    let records = this.getAttendanceRecords() || {};
    if (!records[date]) {
      records[date] = {};
    }
    records[date][subjectId] = attended;
    this.setAttendanceRecords(records);
  }

  // Get attendance for specific date
  getAttendanceForDate(date) {
    const records = this.getAttendanceRecords() || {};
    return records[date] || {};
  }

  // Get attendance for specific subject
  getAttendanceForSubject(subjectId) {
    const records = this.getAttendanceRecords() || {};
    const attendance = {};
    Object.keys(records).forEach(date => {
      if (records[date][subjectId] !== undefined) {
        attendance[date] = records[date][subjectId];
      }
    });
    return attendance;
  }

  setAttendanceRecords(records) {
    localStorage.setItem(this.prefix + 'attendance', JSON.stringify(records));
  }

  // Get settings
  getSettings() {
    return JSON.parse(localStorage.getItem(this.prefix + 'settings') || 'null');
  }

  // Update settings
  updateSettings(updates) {
    const settings = this.getSettings() || {};
    const updatedSettings = { ...settings, ...updates };
    this.setSettings(updatedSettings);
    return updatedSettings;
  }

  setSettings(settings) {
    localStorage.setItem(this.prefix + 'settings', JSON.stringify(settings));
  }

  // Clear all data
  clearAllData() {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key);
      }
    });
    this.initializeDefaultData();
  }

  // Export data as JSON
  exportData() {
    return {
      subjects: this.getSubjects(),
      timetable: this.getTimetable(),
      attendance: this.getAttendanceRecords(),
      settings: this.getSettings(),
      exportedAt: new Date().toISOString()
    };
  }

  // Import data from JSON
  importData(data) {
    if (data.subjects) this.setSubjects(data.subjects);
    if (data.timetable) this.setTimetable(data.timetable);
    if (data.attendance) this.setAttendanceRecords(data.attendance);
    if (data.settings) this.setSettings(data.settings);
  }
}

// Create global instance
const storage = new StorageManager();
