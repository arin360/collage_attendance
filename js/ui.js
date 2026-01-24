/**
 * UI Manager - Handles all DOM manipulations and interactions
 */

class UIManager {
  constructor() {
    this.currentView = 'dashboard';
    this.currentMonth = new Date();
    
    // Initialize theme
    const settings = storage.getSettings();
    if (settings.theme) {
      storage.applyTheme(settings.theme);
    }
    
    this.initializeEventListeners();
  }

  // Initialize all event listeners
  initializeEventListeners() {
    // Navigation
    document.querySelectorAll('[data-nav]').forEach(link => {
      link.addEventListener('click', (e) => this.switchView(e));
    });

    // Dashboard
    document.getElementById('addSubjectBtn')?.addEventListener('click', () => this.openAddSubjectModal());
    document.getElementById('settingsBtn')?.addEventListener('click', () => this.openSettingsModal());

    // Timetable
    document.getElementById('addTimetableBtn')?.addEventListener('click', () => this.openAddTimetableModal());

    // Calendar
    document.getElementById('prevMonthBtn')?.addEventListener('click', () => this.previousMonth());
    document.getElementById('nextMonthBtn')?.addEventListener('click', () => this.nextMonth());

    // Analytics
    document.getElementById('exportDataBtn')?.addEventListener('click', () => this.exportData());
    document.getElementById('importDataBtn')?.addEventListener('click', () => this.importData());

    // Modals
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', (e) => this.closeModal(e));
    });
  }

  // Switch between views
  switchView(e) {
    e.preventDefault();
    const view = e.target.dataset.nav;
    this.currentView = view;

    // Update active navigation
    document.querySelectorAll('[data-nav]').forEach(link => {
      link.classList.remove('active');
    });
    e.target.classList.add('active');

    // Hide all views
    document.querySelectorAll('[data-view]').forEach(section => {
      section.style.display = 'none';
    });

    // Show selected view
    const viewElement = document.querySelector(`[data-view="${view}"]`);
    if (viewElement) {
      viewElement.style.display = 'block';
      
      // Load view-specific content
      if (view === 'dashboard') {
        this.renderDashboard();
      } else if (view === 'calendar') {
        this.renderCalendar();
      } else if (view === 'timetable') {
        this.renderTimetable();
      } else if (view === 'analytics') {
        this.renderAnalytics();
      } else if (view === 'predictions') {
        this.renderPredictions();
      }
    }
  }

  // ============ DASHBOARD ============
  renderDashboard() {
    const stats = analytics.getAllSubjectsStats();
    const container = document.getElementById('dashboardContent');
    
    if (!container) return;

    if (stats.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>📚 No Subjects Added</h3>
          <p>Start by adding your subjects and setting up your weekly timetable.</p>
          <button class="btn btn-primary" onclick="ui.openAddSubjectModal()">Add Your First Subject</button>
        </div>
      `;
      return;
    }

    let html = '<div class="subjects-grid">';
    
    stats.forEach(stat => {
      const statusColor = stat.isWarning ? '#ff6b6b' : '#51cf66';
      const statusIcon = stat.isWarning ? '⚠️' : '✅';
      
      html += `
        <div class="subject-card ${stat.isWarning ? 'warning' : ''}">
          <div class="card-header">
            <h3>${stat.subjectName}</h3>
            <span class="status-icon" style="color: ${statusColor}">${statusIcon}</span>
          </div>
          <div class="card-meta">
            <p><strong>Code:</strong> ${stat.subjectCode || 'N/A'}</p>
            <p><strong>Teacher:</strong> ${stat.teacher || 'N/A'}</p>
          </div>
          <div class="card-stats">
            <div class="stat-item">
              <span class="label">Total Classes</span>
              <span class="value">${stat.totalClasses}</span>
            </div>
            <div class="stat-item">
              <span class="label">Attended</span>
              <span class="value">${stat.classesAttended}</span>
            </div>
            <div class="stat-item">
              <span class="label">Missed</span>
              <span class="value">${stat.classesMissed}</span>
            </div>
          </div>
          <div class="progress-container">
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${stat.attendancePercentage}%"></div>
            </div>
            <p class="percentage ${stat.isWarning ? 'warning' : 'success'}">
              ${stat.attendancePercentage}% (Min: ${stat.minRequired}%)
            </p>
          </div>
          ${stat.isWarning ? `
            <div class="warning-message">
              ⚠️ Need ${stat.requiredForMaintenance - stat.classesAttended} more classes to reach ${stat.minRequired}%
            </div>
          ` : ''}
          <div class="card-actions">
            <button class="btn btn-sm btn-secondary" onclick="ui.editSubject('${stat.subjectId}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="ui.deleteSubject('${stat.subjectId}')">Delete</button>
          </div>
        </div>
      `;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  // Open add subject modal
  openAddSubjectModal() {
    const modal = document.getElementById('addSubjectModal');
    if (!modal) {
      this.createAddSubjectModal();
      return;
    }

    document.getElementById('subjectForm').reset();
    document.getElementById('subjectForm').dataset.mode = 'add';
    document.getElementById('subjectForm').dataset.subjectId = '';
    modal.style.display = 'block';
    document.getElementById('modalTitle').textContent = 'Add New Subject';
  }

  // Create add subject modal
  createAddSubjectModal() {
    const modal = document.createElement('div');
    modal.id = 'addSubjectModal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2 id="modalTitle">Add New Subject</h2>
          <button class="close-btn" data-close-modal>&times;</button>
        </div>
        <form id="subjectForm" onsubmit="ui.handleSubjectSubmit(event)">
          <div class="form-group">
            <label for="subjectName">Subject Name *</label>
            <input type="text" id="subjectName" name="name" required placeholder="e.g., Data Structures">
          </div>
          <div class="form-group">
            <label for="subjectCode">Subject Code</label>
            <input type="text" id="subjectCode" name="code" placeholder="e.g., CS201">
          </div>
          <div class="form-group">
            <label for="subjectTeacher">Teacher Name</label>
            <input type="text" id="subjectTeacher" name="teacher" placeholder="e.g., Dr. John Doe">
          </div>
          <div class="form-group">
            <label for="subjectColor">Color (for calendar)</label>
            <input type="color" id="subjectColor" name="color" value="#3498db">
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Subject</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);
    modal.querySelector('[data-close-modal]').addEventListener('click', () => this.closeModal());
  }

  // Handle subject form submission
  handleSubjectSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const mode = form.dataset.mode || 'add';
    
    const formData = {
      name: document.getElementById('subjectName').value,
      code: document.getElementById('subjectCode').value,
      teacher: document.getElementById('subjectTeacher').value,
      color: document.getElementById('subjectColor').value
    };

    if (mode === 'add') {
      storage.addSubject(formData);
    } else {
      const subjectId = form.dataset.subjectId;
      storage.updateSubject(subjectId, formData);
    }

    this.closeModal();
    this.renderDashboard();
    this.showNotification('Subject saved successfully!');
  }

  // Edit subject
  editSubject(subjectId) {
    const subjects = storage.getSubjects();
    const subject = subjects.find(s => s.id === subjectId);
    
    if (!subject) return;

    document.getElementById('subjectName').value = subject.name;
    document.getElementById('subjectCode').value = subject.code || '';
    document.getElementById('subjectTeacher').value = subject.teacher || '';
    document.getElementById('subjectColor').value = subject.color || '#3498db';

    const form = document.getElementById('subjectForm');
    form.dataset.mode = 'edit';
    form.dataset.subjectId = subjectId;

    document.getElementById('modalTitle').textContent = 'Edit Subject';
    document.getElementById('addSubjectModal').style.display = 'block';
  }

  // Delete subject
  deleteSubject(subjectId) {
    if (confirm('Are you sure you want to delete this subject and all its attendance records?')) {
      storage.deleteSubject(subjectId);
      this.renderDashboard();
      this.showNotification('Subject deleted!');
    }
  }

  // Open settings modal
  openSettingsModal() {
    const settings = storage.getSettings();
    const modal = document.getElementById('settingsModal');
    
    if (!modal) {
      this.createSettingsModal();
      return;
    }

    document.getElementById('minAttendance').value = settings.minAttendancePercentage;
    document.getElementById('semesterStart').value = settings.semesterStartDate;
    document.getElementById('semesterEnd').value = settings.semesterEndDate;
    document.getElementById('themeSelect').value = settings.theme || 'light';
    document.getElementById('geminiApiKey').value = settings.geminiApiKey || '';
    document.getElementById('useGeminiPredictions').checked = settings.useGeminiPredictions || false;

    modal.style.display = 'block';
  }

  // Create settings modal
  createSettingsModal() {
    const modal = document.createElement('div');
    modal.id = 'settingsModal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2>Settings</h2>
          <button class="close-btn" data-close-modal>&times;</button>
        </div>
        <form id="settingsForm" onsubmit="ui.handleSettingsSubmit(event)">
          
          <!-- Appearance Settings -->
          <div class="settings-section">
            <h3>🎨 Appearance</h3>
            <div class="form-group">
              <label for="themeSelect">Theme</label>
              <select id="themeSelect" name="theme" required>
                <option value="light">☀️ Light Mode</option>
                <option value="dark">🌙 Dark Mode</option>
              </select>
            </div>
          </div>

          <!-- Attendance Settings -->
          <div class="settings-section">
            <h3>📊 Attendance Settings</h3>
            <div class="form-group">
              <label for="minAttendance">Minimum Attendance Percentage *</label>
              <input type="number" id="minAttendance" name="minAttendancePercentage" min="0" max="100" required>
              <small>Set the minimum attendance threshold (e.g., 75%)</small>
            </div>
            <div class="form-group">
              <label for="semesterStart">Semester Start Date *</label>
              <input type="date" id="semesterStart" name="semesterStartDate" required>
            </div>
            <div class="form-group">
              <label for="semesterEnd">Semester End Date *</label>
              <input type="date" id="semesterEnd" name="semesterEndDate" required>
            </div>
          </div>

          <!-- AI Settings -->
          <div class="settings-section">
            <h3>🤖 AI Predictions (Advanced)</h3>
            <div class="form-group">
              <label>
                <input type="checkbox" id="useGeminiPredictions" name="useGeminiPredictions">
                Enable Google Gemini AI for Enhanced Predictions
              </label>
              <small>Uses AI to predict optimal class attendance dates</small>
            </div>
            <div class="form-group">
              <label for="geminiApiKey">Google Gemini API Key</label>
              <input type="password" id="geminiApiKey" name="geminiApiKey" placeholder="Enter your Gemini API key (optional)">
              <small>Get your free API key from <a href="https://makersuite.google.com/app/apikey" target="_blank">Google AI Studio</a></small>
            </div>
            <div class="ai-info">
              <p><strong>💡 Note:</strong> Gemini AI provides advanced analysis of your attendance patterns and predicts the best dates to attend classes for optimal results.</p>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Settings</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);
    modal.querySelector('[data-close-modal]').addEventListener('click', () => this.closeModal());
  }

  // Handle settings submission
  handleSettingsSubmit(event) {
    event.preventDefault();
    const settings = {
      minAttendancePercentage: parseInt(document.getElementById('minAttendance').value),
      semesterStartDate: document.getElementById('semesterStart').value,
      semesterEndDate: document.getElementById('semesterEnd').value,
      theme: document.getElementById('themeSelect').value,
      geminiApiKey: document.getElementById('geminiApiKey').value,
      useGeminiPredictions: document.getElementById('useGeminiPredictions').checked
    };

    storage.updateSettings(settings);
    storage.applyTheme(settings.theme);
    this.closeModal();
    this.renderDashboard();
    this.showNotification('Settings updated!');
  }

  // ============ TIMETABLE ============
  renderTimetable() {
    const container = document.getElementById('timetableContent');
    if (!container) return;

    const timetable = storage.getTimetable() || [];
    const subjects = storage.getSubjects() || [];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Group timetable by day
    const timetableByDay = {};
    daysOfWeek.forEach((_, index) => {
      timetableByDay[index] = timetable.filter(e => e.dayIndex === index);
    });

    let html = '<div class="timetable-container">';

    daysOfWeek.forEach((day, dayIndex) => {
      const dayClasses = timetableByDay[dayIndex];
      
      html += `
        <div class="day-schedule">
          <h3>${day}</h3>
          ${dayClasses.length > 0 ? `
            <div class="classes-list">
              ${dayClasses.map(entry => {
                const subject = subjects.find(s => s.id === entry.subjectId);
                return `
                  <div class="class-item" style="border-left: 4px solid ${subject?.color || '#3498db'}">
                    <div class="class-info">
                      <strong>${subject?.name || 'Unknown Subject'}</strong>
                      <span class="period">Period ${entry.period}</span>
                      <span class="time">${entry.timeSlot || 'N/A'}</span>
                      <p class="room">${entry.room || 'N/A'}</p>
                    </div>
                    <div class="class-actions">
                      <button class="btn btn-sm btn-secondary" onclick="ui.editTimetableEntry('${entry.id}')">Edit</button>
                      <button class="btn btn-sm btn-danger" onclick="ui.deleteTimetableEntry('${entry.id}')">Delete</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `<p class="empty-day">No classes scheduled</p>`}
        </div>
      `;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  // Open add timetable modal
  openAddTimetableModal() {
    const modal = document.getElementById('addTimetableModal');
    if (!modal) {
      this.createAddTimetableModal();
      return;
    }

    document.getElementById('timetableForm').reset();
    document.getElementById('timetableForm').dataset.mode = 'add';
    document.getElementById('timetableForm').dataset.entryId = '';
    modal.style.display = 'block';
    document.getElementById('timetableModalTitle').textContent = 'Add Timetable Entry';
  }

  // Create add timetable modal
  createAddTimetableModal() {
    const subjects = storage.getSubjects() || [];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const modal = document.createElement('div');
    modal.id = 'addTimetableModal';
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h2 id="timetableModalTitle">Add Timetable Entry</h2>
          <button class="close-btn" data-close-modal>&times;</button>
        </div>
        <form id="timetableForm" onsubmit="ui.handleTimetableSubmit(event)">
          <div class="form-group">
            <label for="timetableDay">Day of Week *</label>
            <select id="timetableDay" name="dayIndex" required>
              <option value="">Select Day</option>
              ${daysOfWeek.map((day, index) => `<option value="${index}">${day}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="timetableSubject">Subject *</label>
            <select id="timetableSubject" name="subjectId" required>
              <option value="">Select Subject</option>
              ${subjects.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="timetablePeriod">Period *</label>
            <input type="number" id="timetablePeriod" name="period" min="1" max="12" required placeholder="e.g., 1, 2, 3...">
          </div>
          <div class="form-group">
            <label for="timetableTime">Time Slot</label>
            <input type="text" id="timetableTime" name="timeSlot" placeholder="e.g., 9:00 AM - 10:30 AM">
          </div>
          <div class="form-group">
            <label for="timetableRoom">Room/Building</label>
            <input type="text" id="timetableRoom" name="room" placeholder="e.g., Lab-201, Room A-5">
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn-primary">Save Entry</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);
    modal.querySelector('[data-close-modal]').addEventListener('click', () => this.closeModal());
  }

  // Handle timetable form submission
  handleTimetableSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const mode = form.dataset.mode || 'add';
    
    const formData = {
      dayIndex: parseInt(document.getElementById('timetableDay').value),
      subjectId: document.getElementById('timetableSubject').value,
      period: parseInt(document.getElementById('timetablePeriod').value),
      timeSlot: document.getElementById('timetableTime').value,
      room: document.getElementById('timetableRoom').value
    };

    if (mode === 'add') {
      storage.addTimetableEntry(formData);
    } else {
      const entryId = form.dataset.entryId;
      storage.updateTimetableEntry(entryId, formData);
    }

    this.closeModal();
    this.renderTimetable();
    this.showNotification('Timetable entry saved!');
  }

  // Edit timetable entry
  editTimetableEntry(entryId) {
    const timetable = storage.getTimetable() || [];
    const entry = timetable.find(e => e.id === entryId);
    
    if (!entry) return;

    document.getElementById('timetableDay').value = entry.dayIndex;
    document.getElementById('timetableSubject').value = entry.subjectId;
    document.getElementById('timetablePeriod').value = entry.period;
    document.getElementById('timetableTime').value = entry.timeSlot || '';
    document.getElementById('timetableRoom').value = entry.room || '';

    const form = document.getElementById('timetableForm');
    form.dataset.mode = 'edit';
    form.dataset.entryId = entryId;

    document.getElementById('timetableModalTitle').textContent = 'Edit Timetable Entry';
    document.getElementById('addTimetableModal').style.display = 'block';
  }

  // Delete timetable entry
  deleteTimetableEntry(entryId) {
    if (confirm('Are you sure you want to delete this timetable entry?')) {
      storage.deleteTimetableEntry(entryId);
      this.renderTimetable();
      this.showNotification('Entry deleted!');
    }
  }

  // ============ CALENDAR ============
  renderCalendar() {
    const container = document.getElementById('calendarContent');
    if (!container) return;

    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const monthName = this.currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
    const timetable = storage.getTimetable() || [];
    const attendance = storage.getAttendanceRecords() || {};
    const subjects = storage.getSubjects() || [];

    let html = `
      <div class="calendar-header">
        <button id="prevMonthBtn" class="btn btn-sm">← Previous</button>
        <h2>${monthName}</h2>
        <button id="nextMonthBtn" class="btn btn-sm">Next →</button>
      </div>

      <div class="calendar-grid">
        <div class="weekdays">
          <div class="weekday">Sun</div>
          <div class="weekday">Mon</div>
          <div class="weekday">Tue</div>
          <div class="weekday">Wed</div>
          <div class="weekday">Thu</div>
          <div class="weekday">Fri</div>
          <div class="weekday">Sat</div>
        </div>
        <div class="days">
    `;

    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      html += '<div class="day empty"></div>';
    }

    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();

      // Get classes for this day
      const dayClasses = timetable.filter(e => e.dayIndex === dayOfWeek);
      const dayAttendance = attendance[dateStr] || {};

      let dayHtml = `<div class="day" data-date="${dateStr}">
        <div class="day-number">${day}</div>
        <div class="classes-in-day">
      `;

      if (dayClasses.length > 0) {
        dayClasses.forEach(entry => {
          const subject = subjects.find(s => s.id === entry.subjectId);
          const isAttended = dayAttendance[entry.subjectId];
          const attended = isAttended === true;
          const marked = isAttended !== undefined;

          dayHtml += `
            <div class="class-indicator" 
                 style="background-color: ${subject?.color || '#3498db'}; opacity: ${attended ? '1' : marked ? '0.3' : '0.5'}"
                 title="${subject?.name || 'Unknown'}"
                 onclick="ui.toggleAttendance('${dateStr}', '${entry.subjectId}')">
              <span class="indicator-status">${marked ? (attended ? '✔' : '✖') : '•'}</span>
            </div>
          `;
        });
      }

      dayHtml += '</div></div>';
      html += dayHtml;
    }

    html += `
        </div>
      </div>
      <div class="calendar-legend">
        <p><strong>Legend:</strong> Click colored dots to mark attendance</p>
        <div class="legend-items">
          <div class="legend-item"><span class="legend-color" style="opacity: 1">●</span> Attended</div>
          <div class="legend-item"><span class="legend-color" style="opacity: 0.3">●</span> Missed</div>
          <div class="legend-item"><span class="legend-color" style="opacity: 0.5">●</span> Not marked</div>
        </div>
      </div>
    `;

    container.innerHTML = html;
    
    // Re-attach event listeners
    document.getElementById('prevMonthBtn')?.addEventListener('click', () => this.previousMonth());
    document.getElementById('nextMonthBtn')?.addEventListener('click', () => this.nextMonth());
  }

  // Toggle attendance
  toggleAttendance(dateStr, subjectId) {
    const attendance = storage.getAttendanceRecords() || {};
    const currentStatus = attendance[dateStr]?.[subjectId];
    
    // Toggle: undefined -> true -> false -> undefined
    let newStatus;
    if (currentStatus === undefined) {
      newStatus = true; // Mark as attended
    } else if (currentStatus === true) {
      newStatus = false; // Mark as missed
    } else {
      newStatus = undefined; // Mark as not marked
    }

    if (newStatus === undefined) {
      // Remove the attendance record
      if (attendance[dateStr]) {
        delete attendance[dateStr][subjectId];
      }
    } else {
      storage.markAttendance(dateStr, subjectId, newStatus);
    }

    this.renderCalendar();
    this.renderDashboard();
  }

  // Previous month
  previousMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.renderCalendar();
  }

  // Next month
  nextMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.renderCalendar();
  }

  // ============ ANALYTICS ============
  renderAnalytics() {
    const container = document.getElementById('analyticsContent');
    if (!container) return;

    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const summary = analytics.getMonthlySummary(year, month);

    let html = `
      <div class="analytics-header">
        <h2>${summary.month}</h2>
        <div class="month-nav">
          <button class="btn btn-sm" onclick="ui.previousAnalyticsMonth()">← Previous</button>
          <button class="btn btn-sm" onclick="ui.nextAnalyticsMonth()">Next →</button>
        </div>
      </div>

      <div class="analytics-summary">
    `;

    if (summary.subjects.length === 0) {
      html += '<p class="empty-state">No attendance data for this month</p>';
    } else {
      summary.subjects.forEach(subject => {
        const statusColor = subject.percentage < 75 ? '#ff6b6b' : '#51cf66';
        html += `
          <div class="analytics-card">
            <h3>${subject.subjectName}</h3>
            <div class="analytics-stats">
              <div class="stat">
                <span class="label">Total Classes</span>
                <span class="value">${subject.totalClasses}</span>
              </div>
              <div class="stat">
                <span class="label">Attended</span>
                <span class="value">${subject.attended}</span>
              </div>
              <div class="stat">
                <span class="label">Missed</span>
                <span class="value">${subject.totalClasses - subject.attended}</span>
              </div>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${subject.percentage}%; background-color: ${statusColor}"></div>
            </div>
            <p class="percentage" style="color: ${statusColor}">${subject.percentage}%</p>
          </div>
        `;
      });
    }

    html += '</div>';
    container.innerHTML = html;
  }

  previousAnalyticsMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.renderAnalytics();
  }

  nextAnalyticsMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.renderAnalytics();
  }

  // ============ PREDICTIONS ============
  renderPredictions() {
    const container = document.getElementById('predictionsContent');
    if (!container) return;

    const subjects = storage.getSubjects() || [];
    
    if (subjects.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>📊 No Subjects to Analyze</h3>
          <p>Add subjects first to see attendance predictions.</p>
        </div>
      `;
      return;
    }

    let html = '<div class="predictions-grid">';

    subjects.forEach(subject => {
      const prediction = analytics.predictSafeDaysToRemain(subject.id);
      
      if (!prediction) return;

      const currentStat = prediction.currentStats;
      const pred = prediction.prediction;

      html += `
        <div class="prediction-card">
          <h3>${prediction.subjectName}</h3>
          
          <div class="current-status">
            <h4>Current Status</h4>
            <div class="status-grid">
              <div><span class="label">Total Classes:</span> <span class="value">${currentStat.totalClasses}</span></div>
              <div><span class="label">Attended:</span> <span class="value">${currentStat.attended}</span></div>
              <div><span class="label">Current %:</span> <span class="value">${currentStat.percentage}%</span></div>
            </div>
          </div>

          ${pred ? `
            <div class="future-prediction">
              <h4>Upcoming Classes Prediction</h4>
              <div class="prediction-stats">
                <div><span class="label">Future Classes:</span> <span class="value">${pred.totalFutureClasses}</span></div>
                <div><span class="label">Need to Attend:</span> <span class="value">${pred.needToAttend}</span></div>
                <div><span class="label">Can Safely Miss:</span> <span class="value highlight">${pred.canSafelyMiss}</span></div>
              </div>
            </div>

            <div class="recommendations">
              <h4>📋 AI Recommendations</h4>
              ${prediction.recommendation ? `
                <div class="recommendation-item ${prediction.recommendation.level}">
                  <p>${prediction.recommendation.message}</p>
                  <p class="action">→ ${prediction.recommendation.action}</p>
                </div>
              ` : ''}
              ${pred.recommendations ? pred.recommendations.map(rec => `
                <div class="recommendation-item ${rec.level}">
                  <p>${rec.message}</p>
                  <p class="action">→ ${rec.action}</p>
                </div>
              `).join('') : ''}
            </div>
          ` : `<p class="empty-prediction">Complete your timetable to see predictions</p>`}
        </div>
      `;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  // ============ UTILITIES ============
  closeModal(e) {
    if (e) e.stopPropagation();
    document.querySelectorAll('.modal').forEach(modal => {
      modal.style.display = 'none';
    });
  }

  showNotification(message, type = 'success') {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('show');
    }, 10);

    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  exportData() {
    const data = storage.exportData();
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `attendance_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.showNotification('Data exported successfully!');
  }

  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          storage.importData(data);
          this.showNotification('Data imported successfully!');
          this.renderDashboard();
        } catch (error) {
          this.showNotification('Invalid file format!', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }
}

const ui = new UIManager();
