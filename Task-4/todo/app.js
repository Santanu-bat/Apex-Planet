// TaskFlow - Ultra Dark To-Do & Notes App
class TaskFlow {
  constructor() {
    this.tasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
    this.notes = JSON.parse(localStorage.getItem('taskflow_notes')) || [];
    this.currentView = 'tasks';
    this.currentFilter = 'all';
    this.editingNote = null;
    
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.setupKeyboardShortcuts();
    this.renderStats();
    this.renderTasks();
    this.renderNotes();
    this.startAnimations();
  }

  // Event Listeners Setup
  setupEventListeners() {
    // View Toggle
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.switchView(e.target.dataset.view);
      });
    });

    // Theme Toggle - commented out as themeToggle element doesn't exist in HTML
    // document.getElementById('themeToggle').addEventListener('click', () => {
    //   this.toggleTheme();
    // });

    // Add Task Form
    document.getElementById('addTaskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.addTask();
    });

    // Task Search
    document.getElementById('taskSearch').addEventListener('input', (e) => {
      this.searchTasks(e.target.value);
    });

    // Task Filter
    document.getElementById('taskFilter').addEventListener('click', () => {
      this.toggleFilterMenu('task');
    });

    document.querySelectorAll('#taskFilterMenu .filter-option').forEach(option => {
      option.addEventListener('click', (e) => {
        this.setTaskFilter(e.target.dataset.filter);
      });
    });

    // Add Note Button
    document.getElementById('addNoteBtn').addEventListener('click', () => {
      this.openNoteModal();
    });

    // Note Search
    document.getElementById('noteSearch').addEventListener('input', (e) => {
      this.searchNotes(e.target.value);
    });

    // Note Modal
    document.getElementById('closeNoteModal').addEventListener('click', () => {
      this.closeNoteModal();
    });

    document.getElementById('cancelNote').addEventListener('click', () => {
      this.closeNoteModal();
    });

    document.getElementById('noteForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveNote();
    });

    // Modal Overlay Click
    document.getElementById('noteModal').addEventListener('click', (e) => {
      if (e.target.id === 'noteModal') {
        this.closeNoteModal();
      }
    });

    // Close filter menus when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.filter-dropdown')) {
        document.querySelectorAll('.filter-dropdown').forEach(dropdown => {
          dropdown.classList.remove('active');
        });
      }
    });
  }

  // Keyboard Shortcuts
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl+N - New Task/Note
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        if (this.currentView === 'tasks') {
          document.getElementById('taskInput').focus();
        } else {
          this.openNoteModal();
        }
      }

      // Ctrl+F - Search
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        const searchInput = this.currentView === 'tasks' 
          ? document.getElementById('taskSearch')
          : document.getElementById('noteSearch');
        searchInput.focus();
      }

      // Tab - Switch Views
      if (e.key === 'Tab' && !e.ctrlKey && !e.shiftKey && !e.target.closest('form')) {
        e.preventDefault();
        this.switchView(this.currentView === 'tasks' ? 'notes' : 'tasks');
      }

      // Escape - Close Modal
      if (e.key === 'Escape') {
        this.closeNoteModal();
        this.hideShortcuts();
      }

      // ? - Show Shortcuts
      if (e.key === '?') {
        this.toggleShortcuts();
      }
    });
  }

  // View Management
  switchView(view) {
    this.currentView = view;
    
    // Update buttons
    document.querySelectorAll('.view-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    // Update sections
    document.getElementById('tasksSection').classList.toggle('hidden', view !== 'tasks');
    document.getElementById('notesSection').classList.toggle('hidden', view !== 'notes');

    // Add animation
    const activeSection = view === 'tasks' 
      ? document.getElementById('tasksSection')
      : document.getElementById('notesSection');
    
    activeSection.classList.add('fade-in');
    setTimeout(() => activeSection.classList.remove('fade-in'), 500);
  }

  // Theme Toggle
  toggleTheme() {
    const body = document.body;
    const isDark = body.classList.contains('light-theme');
    
    body.classList.toggle('light-theme');
    
    // Animate theme toggle button
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.style.transform = 'rotate(180deg)';
    setTimeout(() => {
      themeToggle.style.transform = 'rotate(0deg)';
    }, 300);

    // Save theme preference
    localStorage.setItem('taskflow_theme', isDark ? 'dark' : 'light');
    
    this.showNotification(
      `Switched to ${isDark ? 'dark' : 'light'} theme`,
      'success'
    );
  }

  // Task Management
  addTask() {
    const taskInput = document.getElementById('taskInput');
    const prioritySelect = document.getElementById('taskPriority');
    const dueDateInput = document.getElementById('taskDueDate');

    const title = taskInput.value.trim();
    if (!title) return;

    const task = {
      id: Date.now(),
      title,
      completed: false,
      priority: prioritySelect.value,
      dueDate: dueDateInput.value || null,
      createdAt: new Date().toISOString(),
      completedAt: null
    };

    this.tasks.unshift(task);
    this.saveTasks();
    this.renderTasks();
    this.renderStats();

    // Reset form
    taskInput.value = '';
    dueDateInput.value = '';
    prioritySelect.value = 'medium';

    // Show notification
    this.showNotification('Task added successfully!', 'success');

    // Animate new task
    setTimeout(() => {
      const newTaskElement = document.querySelector('.task-item');
      if (newTaskElement) {
        newTaskElement.style.animation = 'none';
        newTaskElement.offsetHeight; // Trigger reflow
        newTaskElement.style.animation = 'slideInUp 0.4s ease forwards';
      }
    }, 100);
  }

  toggleTask(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;

    this.saveTasks();
    this.renderTasks();
    this.renderStats();

    // Show notification
    this.showNotification(
      task.completed ? 'Task completed! 🎉' : 'Task marked as pending',
      task.completed ? 'success' : 'info'
    );

    // Animate task completion
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    if (taskElement) {
      taskElement.style.transform = 'scale(1.02)';
      setTimeout(() => {
        taskElement.style.transform = 'scale(1)';
      }, 200);
    }
  }

  deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    const taskIndex = this.tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    // Animate task removal
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    if (taskElement) {
      taskElement.style.animation = 'slideOutRight 0.3s ease forwards';
      setTimeout(() => {
        this.tasks.splice(taskIndex, 1);
        this.saveTasks();
        this.renderTasks();
        this.renderStats();
      }, 300);
    }

    this.showNotification('Task deleted', 'warning');
  }

  searchTasks(query) {
    const tasks = document.querySelectorAll('.task-item');
    const searchTerm = query.toLowerCase();

    tasks.forEach(task => {
      const title = task.querySelector('.task-title').textContent.toLowerCase();
      const matches = title.includes(searchTerm);
      
      task.style.display = matches ? 'flex' : 'none';
      
      if (matches && searchTerm) {
        task.style.animation = 'pulse 0.3s ease';
        setTimeout(() => {
          task.style.animation = '';
        }, 300);
      }
    });

    this.updateEmptyState('tasks');
  }

  setTaskFilter(filter) {
    this.currentFilter = filter;
    
    // Update filter button text
    const filterBtn = document.getElementById('taskFilter');
    const filterText = {
      all: 'All Tasks',
      pending: 'Pending',
      completed: 'Completed',
      high: 'High Priority',
      medium: 'Medium Priority',
      low: 'Low Priority'
    };
    
    filterBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"/>
      </svg>
      ${filterText[filter]}
    `;

    // Update active filter option
    document.querySelectorAll('#taskFilterMenu .filter-option').forEach(option => {
      option.classList.toggle('active', option.dataset.filter === filter);
    });

    // Close filter menu
    document.getElementById('taskFilter').closest('.filter-dropdown').classList.remove('active');

    this.renderTasks();
  }

  toggleFilterMenu(type) {
    const dropdown = document.getElementById(`${type}Filter`).closest('.filter-dropdown');
    dropdown.classList.toggle('active');
  }

  // Note Management
  openNoteModal(note = null) {
    this.editingNote = note;
    const modal = document.getElementById('noteModal');
    const title = document.getElementById('noteModalTitle');
    const noteTitle = document.getElementById('noteTitle');
    const noteContent = document.getElementById('noteContent');
    const noteTags = document.getElementById('noteTags');

    if (note) {
      title.textContent = 'Edit Note';
      noteTitle.value = note.title;
      noteContent.value = note.content;
      noteTags.value = note.tags.join(', ');
    } else {
      title.textContent = 'New Note';
      noteTitle.value = '';
      noteContent.value = '';
      noteTags.value = '';
    }

    modal.classList.add('active');
    setTimeout(() => noteTitle.focus(), 300);
  }

  closeNoteModal() {
    const modal = document.getElementById('noteModal');
    modal.classList.remove('active');
    this.editingNote = null;
  }

  saveNote() {
    const noteTitle = document.getElementById('noteTitle').value.trim();
    const noteContent = document.getElementById('noteContent').value.trim();
    const noteTags = document.getElementById('noteTags').value
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag);

    if (!noteTitle || !noteContent) {
      this.showNotification('Please fill in all required fields', 'error');
      return;
    }

    if (this.editingNote) {
      // Update existing note
      this.editingNote.title = noteTitle;
      this.editingNote.content = noteContent;
      this.editingNote.tags = noteTags;
      this.editingNote.updatedAt = new Date().toISOString();
      
      this.showNotification('Note updated successfully!', 'success');
    } else {
      // Create new note
      const note = {
        id: Date.now(),
        title: noteTitle,
        content: noteContent,
        tags: noteTags,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      this.notes.unshift(note);
      this.showNotification('Note created successfully!', 'success');
    }

    this.saveNotes();
    this.renderNotes();
    this.renderStats();
    this.closeNoteModal();
  }

  deleteNote(noteId) {
    if (!confirm('Are you sure you want to delete this note?')) return;

    const noteIndex = this.notes.findIndex(n => n.id === noteId);
    if (noteIndex === -1) return;

    // Animate note removal
    const noteElement = document.querySelector(`[data-note-id="${noteId}"]`);
    if (noteElement) {
      noteElement.style.animation = 'slideOutUp 0.3s ease forwards';
      setTimeout(() => {
        this.notes.splice(noteIndex, 1);
        this.saveNotes();
        this.renderNotes();
        this.renderStats();
      }, 300);
    }

    this.showNotification('Note deleted', 'warning');
  }

  searchNotes(query) {
    const notes = document.querySelectorAll('.note-card');
    const searchTerm = query.toLowerCase();

    notes.forEach(note => {
      const title = note.querySelector('.note-title').textContent.toLowerCase();
      const content = note.querySelector('.note-content').textContent.toLowerCase();
      const matches = title.includes(searchTerm) || content.includes(searchTerm);
      
      note.style.display = matches ? 'block' : 'none';
      
      if (matches && searchTerm) {
        note.style.animation = 'pulse 0.3s ease';
        setTimeout(() => {
          note.style.animation = '';
        }, 300);
      }
    });

    this.updateEmptyState('notes');
  }

  // Rendering Methods
  renderTasks() {
    const tasksList = document.getElementById('tasksList');
    let filteredTasks = this.tasks;

    // Apply filter
    switch (this.currentFilter) {
      case 'pending':
        filteredTasks = this.tasks.filter(task => !task.completed);
        break;
      case 'completed':
        filteredTasks = this.tasks.filter(task => task.completed);
        break;
      case 'high':
      case 'medium':
      case 'low':
        filteredTasks = this.tasks.filter(task => task.priority === this.currentFilter);
        break;
    }

    if (filteredTasks.length === 0) {
      tasksList.innerHTML = '';
      this.updateEmptyState('tasks');
      return;
    }

    tasksList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
    this.updateEmptyState('tasks');

    // Add event listeners to new task elements
    tasksList.querySelectorAll('.task-checkbox input').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const taskId = parseInt(e.target.closest('.task-item').dataset.taskId);
        this.toggleTask(taskId);
      });
    });

    tasksList.querySelectorAll('.task-action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const taskId = parseInt(e.target.closest('.task-item').dataset.taskId);
        this.deleteTask(taskId);
      });
    });
  }

  renderNotes() {
    const notesGrid = document.getElementById('notesGrid');

    if (this.notes.length === 0) {
      notesGrid.innerHTML = '';
      this.updateEmptyState('notes');
      return;
    }

    notesGrid.innerHTML = this.notes.map(note => this.createNoteHTML(note)).join('');
    this.updateEmptyState('notes');

    // Add event listeners to new note elements
    notesGrid.querySelectorAll('.note-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.note-actions')) {
          const noteId = parseInt(card.dataset.noteId);
          const note = this.notes.find(n => n.id === noteId);
          this.openNoteModal(note);
        }
      });
    });

    notesGrid.querySelectorAll('.note-action-btn.edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const noteId = parseInt(e.target.closest('.note-card').dataset.noteId);
        const note = this.notes.find(n => n.id === noteId);
        this.openNoteModal(note);
      });
    });

    notesGrid.querySelectorAll('.note-action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const noteId = parseInt(e.target.closest('.note-card').dataset.noteId);
        this.deleteNote(noteId);
      });
    });
  }

  renderStats() {
    const completedTasks = this.tasks.filter(task => task.completed).length;
    const pendingTasks = this.tasks.filter(task => !task.completed).length;
    const notesCount = this.notes.length;
    const streak = this.calculateStreak();

    document.getElementById('completedCount').textContent = completedTasks;
    document.getElementById('pendingCount').textContent = pendingTasks;
    document.getElementById('notesCount').textContent = notesCount;
    document.getElementById('streakCount').textContent = streak;

    // Animate stat numbers
    this.animateNumbers();
  }

  // HTML Creation Methods
  createTaskHTML(task) {
    const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
    const dueDateText = task.dueDate ? this.formatDate(task.dueDate) : '';

    return `
      <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
        <label class="task-checkbox">
          <input type="checkbox" ${task.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
        
        <div class="task-content">
          <div class="task-title">${this.escapeHtml(task.title)}</div>
          <div class="task-meta">
            <span class="task-priority ${task.priority}">${task.priority}</span>
            ${task.dueDate ? `<span class="task-due-date ${isOverdue ? 'overdue' : ''}">${dueDateText}</span>` : ''}
          </div>
        </div>
        
        <div class="task-actions">
          <button class="task-action-btn delete" title="Delete task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3,6 5,6 21,6"/>
              <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  createNoteHTML(note) {
    const truncatedContent = note.content.length > 150 
      ? note.content.substring(0, 150) + '...'
      : note.content;

    return `
      <div class="note-card" data-note-id="${note.id}">
        <div class="note-header">
          <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
          <div class="note-actions">
            <button class="note-action-btn edit" title="Edit note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button class="note-action-btn delete" title="Delete note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3,6 5,6 21,6"/>
                <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2"/>
              </svg>
            </button>
          </div>
        </div>
        
        <div class="note-content">${this.escapeHtml(truncatedContent)}</div>
        
        <div class="note-footer">
          <div class="note-tags">
            ${note.tags.map(tag => `<span class="note-tag">${this.escapeHtml(tag)}</span>`).join('')}
          </div>
          <div class="note-date">${this.formatDate(note.updatedAt)}</div>
        </div>
      </div>
    `;
  }

  // Utility Methods
  updateEmptyState(type) {
    const container = type === 'tasks' ? 'tasksList' : 'notesGrid';
    const emptyState = document.getElementById(`${type}EmptyState`);
    const hasVisibleItems = document.querySelectorAll(`#${container} > *:not([style*="display: none"])`).length > 0;
    
    emptyState.style.display = hasVisibleItems ? 'none' : 'flex';
  }

  calculateStreak() {
    const today = new Date();
    const completedDates = this.tasks
      .filter(task => task.completed && task.completedAt)
      .map(task => new Date(task.completedAt).toDateString())
      .filter((date, index, arr) => arr.indexOf(date) === index)
      .sort((a, b) => new Date(b) - new Date(a));

    let streak = 0;
    let currentDate = new Date(today);

    for (const dateString of completedDates) {
      const completedDate = new Date(dateString);
      const diffTime = currentDate - completedDate;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 1) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now - date;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString();
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  animateNumbers() {
    document.querySelectorAll('.stat-number').forEach(element => {
      const target = parseInt(element.textContent);
      const duration = 1000;
      const start = 0;
      const increment = target / (duration / 16);
      let current = start;

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          element.textContent = target;
          clearInterval(timer);
        } else {
          element.textContent = Math.floor(current);
        }
      }, 16);
    });
  }

  startAnimations() {
    // Stagger animation for stat cards
    document.querySelectorAll('.stat-card').forEach((card, index) => {
      card.style.animationDelay = `${index * 0.1}s`;
    });

    // Parallax effect for background orbs
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      const orbs = document.querySelectorAll('.bg-orb');
      
      orbs.forEach((orb, index) => {
        const speed = (index + 1) * 0.1;
        orb.style.transform = `translateY(${scrolled * speed}px)`;
      });
    });
  }

  // Notification System
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div class="notification-icon">
        ${this.getNotificationIcon(type)}
      </div>
      <span>${message}</span>
    `;

    document.getElementById('notifications').appendChild(notification);

    // Auto remove after 4 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOutRight 0.3s ease forwards';
      setTimeout(() => notification.remove(), 300);
    }, 4000);
  }

  getNotificationIcon(type) {
    const icons = {
      success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/></svg>',
      error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>'
    };
    return icons[type] || icons.info;
  }

  // Shortcuts Help
  toggleShortcuts() {
    const shortcuts = document.getElementById('shortcutsHelp');
    shortcuts.classList.toggle('active');
  }

  hideShortcuts() {
    document.getElementById('shortcutsHelp').classList.remove('active');
  }

  // Data Persistence
  saveTasks() {
    localStorage.setItem('taskflow_tasks', JSON.stringify(this.tasks));
  }

  saveNotes() {
    localStorage.setItem('taskflow_notes', JSON.stringify(this.notes));
  }

  // Export/Import Data
  exportData() {
    const data = {
      tasks: this.tasks,
      notes: this.notes,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    this.showNotification('Data exported successfully!', 'success');
  }

  importData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (data.tasks && data.notes) {
          this.tasks = data.tasks;
          this.notes = data.notes;
          this.saveTasks();
          this.saveNotes();
          this.renderTasks();
          this.renderNotes();
          this.renderStats();
          
          this.showNotification('Data imported successfully!', 'success');
        } else {
          throw new Error('Invalid file format');
        }
      } catch (error) {
        this.showNotification('Error importing data. Please check the file format.', 'error');
      }
    };
    reader.readAsText(file);
  }
}

// Additional CSS animations
const additionalStyles = `
  @keyframes slideOutRight {
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
  
  @keyframes slideOutUp {
    to {
      transform: translateY(-100%);
      opacity: 0;
    }
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
`;

// Add additional styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.taskFlow = new TaskFlow();
  
  // Load saved theme
  const savedTheme = localStorage.getItem('taskflow_theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }
  
  // Add some demo data if no data exists
  if (window.taskFlow.tasks.length === 0 && window.taskFlow.notes.length === 0) {
    // Add demo tasks
    const demoTasks = [
      {
        id: Date.now() - 1000,
        title: 'Welcome to TaskFlow! Complete this task to get started',
        completed: false,
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
        createdAt: new Date().toISOString(),
        completedAt: null
      },
      {
        id: Date.now() - 2000,
        title: 'Explore the notes section by clicking the Notes tab',
        completed: false,
        priority: 'medium',
        dueDate: null,
        createdAt: new Date().toISOString(),
        completedAt: null
      }
    ];
    
    // Add demo notes
    const demoNotes = [
      {
        id: Date.now() - 3000,
        title: 'Welcome to TaskFlow Notes!',
        content: 'This is your first note. You can create, edit, and organize your thoughts here. Use tags to categorize your notes and make them easier to find.',
        tags: ['welcome', 'getting-started'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    
    window.taskFlow.tasks = demoTasks;
    window.taskFlow.notes = demoNotes;
    window.taskFlow.saveTasks();
    window.taskFlow.saveNotes();
    window.taskFlow.renderTasks();
    window.taskFlow.renderNotes();
    window.taskFlow.renderStats();
  }
});