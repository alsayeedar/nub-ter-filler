// popup.js
document.addEventListener('DOMContentLoaded', async function() {
  const errorNotice = document.getElementById('error-notice');
  const content = document.getElementById('content');
  const courseInfoDiv = document.getElementById('course-info');
  const fillButton = document.getElementById('fill-button');
  const statusDiv = document.getElementById('status');
  
  // Check if current tab is the TER form page
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const targetUrl = 'http://182.160.97.196:8088/studentportal/questionAnswer/create';
    
    if (tab.url === targetUrl || tab.url.startsWith(targetUrl)) {
      // Show content for TER form page
      errorNotice.style.display = 'none';
      content.classList.add('show');
      
      // Get course information
      await loadCourseInfo(tab.id);
      
      // Load saved checkbox preferences
      await loadSavedPreferences();
      
      // Setup checkbox event listeners for saving preferences
      setupCheckboxListeners();
    } else {
      // Show error notice for other pages
      errorNotice.style.display = 'block';
      content.classList.remove('show');
      return;
    }
  } catch (error) {
    console.error('Error checking tab URL:', error);
    errorNotice.style.display = 'block';
    content.classList.remove('show');
    return;
  }
  
  // Load saved checkbox preferences
  async function loadSavedPreferences() {
    try {
      const result = await chrome.storage.sync.get(['selectedOptions', 'positiveComment', 'negativeComment']);
      const selectedOptions = result.selectedOptions || [];
      const positiveComment = result.positiveComment || '';
      const negativeComment = result.negativeComment || '';
      
      // Check the saved checkboxes
      selectedOptions.forEach(optionValue => {
        const checkbox = document.querySelector(`input[type="checkbox"][value="${optionValue}"]`);
        if (checkbox) {
          checkbox.checked = true;
        }
      });
      
      // Restore textarea values
      const positiveTextarea = document.getElementById('positive-comment');
      const negativeTextarea = document.getElementById('negative-comment');
      
      if (positiveTextarea) {
        positiveTextarea.value = positiveComment;
      }
      
      if (negativeTextarea) {
        negativeTextarea.value = negativeComment;
      }
      
      console.log('Loaded saved preferences:', { selectedOptions, positiveComment, negativeComment });
    } catch (error) {
      console.error('Error loading saved preferences:', error);
    }
  }
  
  // Save checkbox preferences
  async function savePreferences() {
    try {
      const checkedBoxes = document.querySelectorAll('input[type="checkbox"]:checked');
      const selectedOptions = Array.from(checkedBoxes).map(cb => cb.value);
      
      const positiveTextarea = document.getElementById('positive-comment');
      const negativeTextarea = document.getElementById('negative-comment');
      
      const positiveComment = positiveTextarea ? positiveTextarea.value : '';
      const negativeComment = negativeTextarea ? negativeTextarea.value : '';
      
      await chrome.storage.sync.set({ 
        selectedOptions: selectedOptions,
        positiveComment: positiveComment,
        negativeComment: negativeComment
      });
      
      console.log('Saved preferences:', { selectedOptions, positiveComment, negativeComment });
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  }
  
  // Add event listeners to checkboxes to save preferences when changed
  function setupCheckboxListeners() {
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
      checkbox.addEventListener('change', savePreferences);
    });
    
    // Add event listeners to textareas
    const positiveTextarea = document.getElementById('positive-comment');
    const negativeTextarea = document.getElementById('negative-comment');
    
    if (positiveTextarea) {
      positiveTextarea.addEventListener('input', savePreferences);
      positiveTextarea.addEventListener('blur', savePreferences);
    }
    
    if (negativeTextarea) {
      negativeTextarea.addEventListener('input', savePreferences);
      negativeTextarea.addEventListener('blur', savePreferences);
    }
  }
  
  // Load course information
  async function loadCourseInfo(tabId) {
    try {
      courseInfoDiv.innerHTML = '<div class="course-info-label">Loading course information...</div>';
      
      const response = await chrome.tabs.sendMessage(tabId, {
        action: 'getCourseInfo'
      });
      
      if (response && response.success) {
        if (response.courseSelected) {
          // Course is selected, show course and teacher info
          let html = '<div class="course-info-label">Course & Teacher Information:</div>';
          html += `<div class="course-name"><strong>Course:</strong> ${response.courseText}</div>`;
          
          if (response.hasTeacher) {
            html += `<div class="teacher-name"><strong>Teacher:</strong> ${response.teacherText}</div>`;
            fillButton.disabled = false;
          } else {
            html += `<div class="teacher-name"><strong>Teacher:</strong> <em>Not selected or unavailable</em></div>`;
            fillButton.disabled = false; // Still allow filling even if teacher not selected
          }
          
          courseInfoDiv.innerHTML = html;
          courseInfoDiv.className = 'course-info';
        } else {
          // No course selected
          courseInfoDiv.innerHTML = `
            <div class="course-info-label">⚠️ Course Not Selected</div>
            <div>${response.message || 'Please select a course first before filling the TER form.'}</div>
          `;
          courseInfoDiv.className = 'course-info warning';
          fillButton.disabled = true;
        }
      } else {
        courseInfoDiv.innerHTML = `
          <div class="course-info-label">⚠️ Unable to Load Course Info</div>
          <div>${response?.error || 'Could not retrieve course information from the page.'}</div>
        `;
        courseInfoDiv.className = 'course-info warning';
        fillButton.disabled = true;
      }
    } catch (error) {
      console.error('Error loading course info:', error);
      courseInfoDiv.innerHTML = `
        <div class="course-info-label">⚠️ Error Loading Course Info</div>
        <div>Please refresh the page and try again.</div>
      `;
      courseInfoDiv.className = 'course-info warning';
      fillButton.disabled = true;
    }
  }
  
  // Handle fill button click
  fillButton.addEventListener('click', async function() {
    if (fillButton.disabled) {
      showStatus('Please select a course first!', 'error');
      return;
    }
    
    const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
    
    if (checkboxes.length === 0) {
      showStatus('Please select at least one feedback option!', 'error');
      return;
    }
    
    // Get selected values
    const selectedValues = Array.from(checkboxes).map(cb => cb.value);
    
    // Get comment values
    const positiveTextarea = document.getElementById('positive-comment');
    const negativeTextarea = document.getElementById('negative-comment');
    
    const positiveComment = positiveTextarea ? positiveTextarea.value : '';
    const negativeComment = negativeTextarea ? negativeTextarea.value : '';
    
    try {
      fillButton.disabled = true;
      fillButton.textContent = 'Filling...';
      
      // Send message to content script
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      const response = await chrome.tabs.sendMessage(tab.id, {
        action: 'fillForm',
        selectedValues: selectedValues,
        positiveComment: positiveComment,
        negativeComment: negativeComment
      });
      
      if (response && response.success) {
        let message = `Successfully filled ${response.count} form fields`;
        if (response.commentsCount > 0) {
          message += ` and ${response.commentsCount} comments`;
        }
        message += '!';
        showStatus(message, 'success');
      } else {
        showStatus(response?.error || 'Failed to fill form', 'error');
      }
    } catch (error) {
      console.error('Error filling form:', error);
      showStatus('Error: Could not communicate with the page', 'error');
    } finally {
      fillButton.disabled = false;
      fillButton.textContent = 'Fill TER Form';
    }
  });
  
  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
    
    // Hide status after 3 seconds
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }
});
