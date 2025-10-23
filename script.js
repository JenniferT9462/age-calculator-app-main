// 1. Get DOM Elements
const form = document.getElementById('age-form');
const dayInput = document.getElementById('day');
const monthInput = document.getElementById('month');
const yearInput = document.getElementById('year');

const resultYearsSpan = document.getElementById('result-years');
const resultMonthsSpan = document.getElementById('result-months');
const resultDaysSpan = document.getElementById('result-days');

// Helper function to show errors
function displayError(inputElement, errorMessage, labelElement, errorElement) {
    // Add error class for CSS styling (e.g., red border, red text)
    inputElement.classList.add('error');
    if (labelElement) labelElement.classList.add('error');

    // Display the error message
    errorElement.textContent = errorMessage;
}

// Helper function to clear errors
function clearError(inputElement, labelElement, errorElement) {
    inputElement.classList.remove('error');
    if (labelElement) labelElement.classList.remove('error');
    errorElement.textContent = '';
}

// --- CORE VALIDATION FUNCTION ---
function validateDate(day, month, year) {
    let isValid = true;
    const now = new Date();
    const currentYear = now.getFullYear();

    // Get error elements for easy access
    const errorDay = document.getElementById('error-day');
    const errorMonth = document.getElementById('error-month');
    const errorYear = document.getElementById('error-year');

    // Get label elements for CSS error state
    const labelDay = dayInput.previousElementSibling;
    const labelMonth = monthInput.previousElementSibling;
    const labelYear = yearInput.previousElementSibling;

    // Clear previous errors
    clearError(dayInput, labelDay, errorDay);
    clearError(monthInput, labelMonth, errorMonth);
    clearError(yearInput, labelYear, errorYear);

    // 1. Check for Empty Fields
    if (!day) {
        displayError(dayInput, 'This field is required', labelDay, errorDay);
        isValid = false;
    }
    if (!month) {
        displayError(monthInput, 'This field is required', labelMonth, errorMonth);
        isValid = false;
    }
    if (!year) {
        displayError(yearInput, 'This field is required', labelYear, errorYear);
        isValid = false;
    }

    // Stop if any field is empty to prevent further errors
    if (!isValid) return false;

    // 2. Check Input Ranges (Day 1-31, Month 1-12)
    if (day < 1 || day > 31) {
        displayError(dayInput, 'Must be a valid day', labelDay, errorDay);
        isValid = false;
    }
    if (month < 1 || month > 12) {
        displayError(monthInput, 'Must be a valid month', labelMonth, errorMonth);
        isValid = false;
    }
    if (year > currentYear) {
        displayError(yearInput, 'Must be in the past', labelYear, errorYear);
        isValid = false;
    }
    // Simple lower bound check
    if (year < 1900) { 
         displayError(yearInput, 'Must be after 1900', labelYear, errorYear);
        isValid = false;
    }

    // Stop if any range is invalid
    if (!isValid) return false;

    // 3. Check for Future Date
    const inputDate = new Date(year, month - 1, day); // month is 0-indexed
    if (inputDate > now) {
        displayError(dayInput, 'Must be in the past', labelDay, errorDay);
        displayError(monthInput, '', labelMonth, errorMonth); // Only show error on day input for cleaner UI
        displayError(yearInput, '', labelYear, errorYear);
        isValid = false;
    }

    // 4. Check for Invalid Date (e.g., Feb 30th, Apr 31st)
    // The Date object is clever: new Date(2023, 3, 31) is May 1st 2023 because April (month 3) only has 30 days.
    // We check if the constructed date's day/month matches the input day/month.
    if (inputDate.getDate() != day || inputDate.getMonth() != month - 1 || inputDate.getFullYear() != year) {
        // Only trigger if the future date check hasn't already invalidated it
        if (isValid) {
            displayError(dayInput, 'Must be a valid date', labelDay, errorDay);
            // Clear or suppress messages on other fields for a cleaner single error
            clearError(monthInput, labelMonth, errorMonth);
            clearError(yearInput, labelYear, errorYear);
            isValid = false;
        }
    }

    return isValid;
}

// --- AGE CALCULATION FUNCTION ---
function calculateAge(day, month, year) {
    const today = new Date();
    const birthDate = new Date(year, month - 1, day); // month is 0-indexed

    // Calculate initial difference in years
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    // Adjust for negative months
    if (months < 0 || (months === 0 && days < 0)) {
        years--;
        months += 12; // Add 12 months to get a positive value
    }

    // Adjust for negative days (if the current day is before the birth day)
    if (days < 0) {
        months--;
        // Get the number of days in the *previous* month
        const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0); 
        days += prevMonth.getDate(); // Add the number of days in the previous month
    }
    
    // Final check if months became negative after day adjustment (e.g., if birthday is day 31 and today is day 1)
    if (months < 0) {
        years--;
        months += 12;
    }

    return { years, months, days };
}

// --- BONUS: ANIMATION FUNCTION ---
function animateResult(spanElement, finalValue) {
    let startValue = 0;
    const duration = 1000; // 1 second
    const frameDuration = 1000 / 60; // 60 frames per second
    const totalFrames = duration / frameDuration;
    const step = finalValue / totalFrames;

    let currentFrame = 0;

    const timer = setInterval(() => {
        currentFrame++;
        startValue += step;

        if (currentFrame >= totalFrames) {
            clearInterval(timer);
            spanElement.textContent = finalValue; // Ensure it ends exactly on the final value
        } else {
            spanElement.textContent = Math.floor(startValue);
        }
    }, frameDuration);
}

// --- MAIN SUBMISSION HANDLER ---
form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Get integer values from inputs
    const day = parseInt(dayInput.value);
    const month = parseInt(monthInput.value);
    const year = parseInt(yearInput.value);
    
    // First, try to clear any previous animation state
    // Reset results to '--' before validation if desired
    resultYearsSpan.textContent = '--';
    resultMonthsSpan.textContent = '--';
    resultDaysSpan.textContent = '--';


   
        const age = calculateAge(day, month, year);

        // Display results with animation (Bonus)
        animateResult(resultYearsSpan, age.years);
        animateResult(resultMonthsSpan, age.months);
        animateResult(resultDaysSpan, age.days);
    
});