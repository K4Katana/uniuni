/**
 * UniConfirm Utility Functions
 */

// Format date for display
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

// Format time
function formatTime(timeString) {
  return timeString;
}

// Show notification banner
function showNotification(message, type = 'info', duration = 5000) {
  const notification = document.createElement('div');
  notification.className = `notification-banner notification-${type}`;
  notification.innerHTML = `
      <span>${message}</span>
      <button onclick="this.parentElement.remove()" class="btn btn-sm">×</button>
  `;
  
  const container = document.querySelector('.container');
  container.insertBefore(notification, container.firstChild);
  
  if (duration > 0) {
      setTimeout(() => {
          if (notification.parentElement) {
              notification.remove();
          }
      }, duration);
  }
}

// Filter confirmations by date range
function filterByDateRange(confirmations, startDate, endDate) {
  return confirmations.filter(c => {
      const confDate = new Date(c.date);
      return (!startDate || confDate >= new Date(startDate)) &&
              (!endDate || confDate <= new Date(endDate));
  });
}

// Group confirmations by course
function groupByCourse(confirmations) {
  return confirmations.reduce((groups, conf) => {
      const key = conf.course_id;
      if (!groups[key]) {
          groups[key] = [];
      }
      groups[key].push(conf);
      return groups;
  }, {});
}

// Get status class for styling
function getStatusClass(status) {
  const statusMap = {
      'confirmed': 'status-confirmed',
      'cancelled': 'status-cancelled',
      'rescheduled': 'status-rescheduled'
  };
  return `status-badge ${statusMap[status] || ''}`;
}

// Dark mode toggle
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDarkMode = document.body.classList.contains('dark-mode');
  localStorage.setItem('darkMode', isDarkMode);
}

// Load dark mode preference
function loadDarkModePreference() {
  const isDarkMode = localStorage.getItem('darkMode') === 'true';
  if (isDarkMode) {
      document.body.classList.add('dark-mode');
  }
}

// Reset all data (for testing)
function resetAllData() {
  if (confirm('Are you sure? This will delete all data!')) {
      localStorage.clear();
      initDemoData();
      showNotification('All data has been reset', 'info');
  }
}