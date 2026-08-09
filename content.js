// content.js
console.log('NUB TER Filler content script loaded');

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fillForm') {
    try {
      const result = fillTERForm(request.selectedValues, request.positiveComment, request.negativeComment);
      sendResponse(result);
    } catch (error) {
      console.error('Error in fillForm:', error);
      sendResponse({ 
        success: false, 
        error: 'An error occurred while filling the form: ' + error.message 
      });
    }
  } else if (request.action === 'getCourseInfo') {
    try {
      const courseInfo = getCourseAndTeacherInfo();
      sendResponse(courseInfo);
    } catch (error) {
      console.error('Error getting course info:', error);
      sendResponse({ 
        success: false, 
        error: 'An error occurred while getting course info: ' + error.message 
      });
    }
  }
  return true; // Keep message channel open for async response
});

function getCourseAndTeacherInfo() {
  const courseSelect = document.getElementById('courseRegistrationId');
  const teacherSelect = document.getElementById('teacherId');
  
  if (!courseSelect || !teacherSelect) {
    return {
      success: false,
      error: 'Course or teacher select elements not found on the page. Ter may not be opened yet.'
    };
  }
  
  // Check if a course is selected
  const selectedCourseOption = courseSelect.querySelector('option:checked');
  const selectedCourseValue = courseSelect.value;
  
  if (!selectedCourseValue || selectedCourseValue === '' || selectedCourseValue === '0') {
    return {
      success: true,
      courseSelected: false,
      message: 'Please select a course first'
    };
  }
  
  // Get course text
  const courseText = selectedCourseOption ? selectedCourseOption.textContent.trim() : 'Unknown Course';
  
  // Check teacher selection
  const selectedTeacherOption = teacherSelect.querySelector('option:checked');
  const selectedTeacherValue = teacherSelect.value;
  const teacherText = selectedTeacherOption ? selectedTeacherOption.textContent.trim() : 'No Teacher Selected';
  
  return {
    success: true,
    courseSelected: true,
    courseText: courseText,
    courseValue: selectedCourseValue,
    teacherText: teacherText,
    teacherValue: selectedTeacherValue,
    hasTeacher: selectedTeacherValue && selectedTeacherValue !== '' && selectedTeacherValue !== '0'
  };
}

function fillTERForm(selectedValues, positiveComment = '', negativeComment = '') {
  // Find all select elements with name pattern "answerValueId[n]"
  const selectElements = document.querySelectorAll('select[name^="answerValueId["]');
  
  if (selectElements.length === 0) {
    return {
      success: false,
      error: 'No TER form select elements found on this page'
    };
  }
  
  let filledCount = 0;
  let commentsCount = 0;
  
  // Fill select elements
  selectElements.forEach((select, index) => {
    try {
      // Get a random option text from the selected values
      const randomValue = selectedValues[Math.floor(Math.random() * selectedValues.length)];
      
      // Map value to option text
      const optionTextMap = {
        '1': 'Strongly Agree',
        '2': 'Agree',
        '3': 'Neutral',
        '4': 'Disagree',
        '5': 'Strongly Disagree'
      };
      
      const targetText = optionTextMap[randomValue];
      
      // Find the option element by matching trimmed text content
      const options = select.querySelectorAll('option');
      let targetOption = null;
      
      for (const option of options) {
        if (option.textContent.trim() === targetText) {
          targetOption = option;
          break;
        }
      }
      
      if (targetOption) {
        // Set the select value to the option's value attribute
        select.value = targetOption.value;
        
        // Trigger change event to ensure any listeners are notified
        const changeEvent = new Event('change', { bubbles: true });
        select.dispatchEvent(changeEvent);
        
        filledCount++;
        console.log(`Filled select ${index + 1} with text: "${targetText}" (value: ${targetOption.value})`);
      } else {
        console.warn(`Option with text "${targetText}" not found in select ${index + 1}`);
      }
    } catch (error) {
      console.error(`Error filling select ${index + 1}:`, error);
    }
  });
  
  // Fill comment textareas
  try {
    const positiveTextarea = document.getElementById('comment');
    if (positiveTextarea) {
      // Fill with comment or empty string if no comment provided
      positiveTextarea.value = positiveComment.trim() || ' ';
      
      // Trigger input event
      const inputEvent = new Event('input', { bubbles: true });
      positiveTextarea.dispatchEvent(inputEvent);
      
      commentsCount++;
      console.log('Filled positive comment textarea');
    }
  } catch (error) {
    console.error('Error filling positive comment:', error);
  }
  
  try {
    const negativeTextarea = document.getElementById('negativeComment');
    if (negativeTextarea) {
      // Fill with comment or empty string if no comment provided
      negativeTextarea.value = negativeComment.trim() || ' ';
      
      // Trigger input event
      const inputEvent = new Event('input', { bubbles: true });
      negativeTextarea.dispatchEvent(inputEvent);
      
      commentsCount++;
      console.log('Filled negative comment textarea');
    }
  } catch (error) {
    console.error('Error filling negative comment:', error);
  }
  
  if (filledCount > 0 || commentsCount > 0) {
    return {
      success: true,
      count: filledCount,
      commentsCount: commentsCount,
      message: `Successfully filled ${filledCount} form fields and ${commentsCount} comments`
    };
  } else {
    return {
      success: false,
      error: 'No form fields were filled. Please check if the form structure matches the expected format.'
    };
  }
}

// Function to check if page is ready
function waitForPageLoad() {
  return new Promise((resolve) => {
    if (document.readyState === 'complete') {
      resolve();
    } else {
      window.addEventListener('load', resolve);
    }
  });
}

// Initialize when page is ready
waitForPageLoad().then(() => {
  console.log('NUB TER Filler: Page loaded and ready');
});
