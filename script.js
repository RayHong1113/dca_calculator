/*
 * DCA Calculator Form Validation
 */

/**
 * Handles the submit event of the DCA calculator form.
 *
 * @param {SubmitEvent} e - A reference to the submit event
 * @return {boolean} True if no validation errors; False otherwise
 */
const handleSubmit = (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const resultSection = document.getElementById('result');

    hideAllErrors(form);

    if (formHasErrors()) {
        if (resultSection) {
            resultSection.hidden = true;
        }
        return false;
    }

    // TODO: Implement DCA calculation logic and render results in #result.
    return true;
};

/**
 * Runs all validation checks for the DCA calculator form.
 *
 * @return {boolean} True if an error was found; False if all inputs are valid
 */
const formHasErrors = () => {
    let errorFlag = false;

    // Displays an error message and focuses (and optionally selects) the first invalid field
    const showError = (fieldElement, message, shouldSelect = false) => {
        showErrorMessage(fieldElement.id, message);

        if (!errorFlag && fieldElement) {
            fieldElement.focus();
            if (shouldSelect && typeof fieldElement.select === 'function') {
                fieldElement.select();
            }
        }

        errorFlag = true;
    };

    // 1. Validate initial investment (defaults to 0 if empty; error only when negative)
    const initialInvestmentField = document.getElementById('initial-investment');
    defaultToZeroIfEmpty(initialInvestmentField);
    if (isNegativeNumber(initialInvestmentField)) {
        showError(initialInvestmentField, 'Initial investment cannot be negative.', true);
    }

    // 2. Validate recurring investment (defaults to 0 if empty; error only when negative)
    const recurringInvestmentField = document.getElementById('recurring-investment');
    defaultToZeroIfEmpty(recurringInvestmentField);
    if (isNegativeNumber(recurringInvestmentField)) {
        showError(recurringInvestmentField, 'Recurring investment cannot be negative.', true);
    }

    // 3. Validate start date
    const startDateField = document.getElementById('start-date');
    const startDate = parseDateInput(startDateField.value);
    if (!startDate) {
        showError(startDateField, 'Please select a valid start date.');
    }

    // 4. Validate end date and date order
    const endDateField = document.getElementById('end-date');
    const endDate = parseDateInput(endDateField.value);
    if (!endDate) {
        showError(endDateField, 'Please select a valid end date.');
    } else if (startDate && endDate <= startDate) {
        showError(endDateField, 'End date must be later than start date.');
    }

    return errorFlag;
};

/**
 * Sets a numeric input's value to "0" when left empty.
 *
 * @param {HTMLInputElement} fieldElement - The numeric input element
 */
const defaultToZeroIfEmpty = (fieldElement) => {
    if (fieldElement.value.trim() === '') {
        fieldElement.value = '0';
    }
};

/**
 * Determines whether a numeric input's value is negative.
 *
 * @param {HTMLInputElement} numberElement - The number input element to check
 * @return {boolean} True if the value is less than 0; False otherwise
 */
const isNegativeNumber = (numberElement) => {
    return Number(numberElement.value.trim()) < 0;
};

/**
 * Parses a YYYY-MM-DD date string into a local Date object without timezone drift.
 *
 * @param {string} value - Raw value from an <input type="date">
 * @return {Date | null} A valid local Date object, or null if invalid/empty
 */
const parseDateInput = (value) => {
    if (!value) {
        return null;
    }

    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }

    const [year, month, day] = parts;
    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
};

/**
 * Displays a validation error message and invalid styling for a specific field.
 *
 * @param {string} inputId - The ID of the form control
 * @param {string} message - The error text to display
 */
const showErrorMessage = (inputId, message) => {
    const inputElement = document.getElementById(inputId);
    const errorMessageElement = document.getElementById(`${inputId}-error`);

    if (errorMessageElement) {
        errorMessageElement.textContent = message;
        errorMessageElement.style.display = 'block';
    }

    if (inputElement) {
        inputElement.classList.add('input-error');
        inputElement.setAttribute('aria-invalid', 'true');
    }
};

/**
 * Clears the validation error message and invalid styling for a specific field.
 *
 * @param {string} inputId - The ID of the form control
 */
const clearErrorMessage = (inputId) => {
    const inputElement = document.getElementById(inputId);
    const errorMessageElement = document.getElementById(`${inputId}-error`);

    if (errorMessageElement) {
        errorMessageElement.textContent = '';
        errorMessageElement.style.display = 'none';
    }

    if (inputElement) {
        inputElement.classList.remove('input-error');
        inputElement.removeAttribute('aria-invalid');
    }
};

/**
 * Hides all error messages and clears invalid styling within the form.
 *
 * @param {HTMLFormElement | null} [form] - The form element to clear
 */
const hideAllErrors = (form = document.getElementById('dca-form')) => {
    if (!form) {
        return;
    }

    form.querySelectorAll('.error-message').forEach((errorEl) => {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
    });

    form.querySelectorAll('.input-error').forEach((field) => {
        field.classList.remove('input-error');
        field.removeAttribute('aria-invalid');
    });
};

/**
 * Handles delegated input/change events to clear errors as the user edits fields.
 *
 * @param {Event} e - The input or change event
 */
const handleFieldUpdate = (e) => {
    const target = e.target;
    if (!target || !target.matches('input') || !target.id) {
        return;
    }

    clearErrorMessage(target.id);
    if (target.id === 'start-date') {
        clearErrorMessage('end-date');
    }
};

// Initialize form validation listeners once the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('dca-form');
    if (!form) {
        return;
    }

    hideAllErrors(form);
    form.addEventListener('submit', handleSubmit);
    form.addEventListener('input', handleFieldUpdate);
    form.addEventListener('change', handleFieldUpdate);
});
