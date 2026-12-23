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

    // 1. Validate initial investment (defaults to 0 if empty; negative values are invalid)
    const initialInvestmentField = document.getElementById('initial-investment');
    defaultToZeroIfEmpty(initialInvestmentField);
    if (!isValidNumber(initialInvestmentField)) {
        showError(initialInvestmentField, 'Please enter a valid initial investment amount.', true);
    } else if (!isValidNumberRange(initialInvestmentField, 0)) {
        showError(initialInvestmentField, 'Initial investment cannot be negative.', true);
    }

    // 2. Validate recurring investment (defaults to 0 if empty; negative values are invalid)
    const recurringInvestmentField = document.getElementById('recurring-investment');
    defaultToZeroIfEmpty(recurringInvestmentField);
    if (!isValidNumber(recurringInvestmentField)) {
        showError(recurringInvestmentField, 'Please enter a valid recurring investment amount.', true);
    } else if (!isValidNumberRange(recurringInvestmentField, 0)) {
        showError(recurringInvestmentField, 'Recurring investment cannot be negative.', true);
    }

    // 3. Validate recurring investment frequency
    const recurringFrequencyField = document.getElementById('recurring-frequency');
    if (!isSelected(recurringFrequencyField)) {
        showError(recurringFrequencyField, 'Please select a recurring investment frequency.');
    }

    // 4. Validate start date
    const startDateField = document.getElementById('start-date');
    const startDate = parseDateInput(startDateField.value);
    if (!startDate) {
        showError(startDateField, 'Please select a valid start date.');
    }

    // 5. Validate end date and date order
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
 * Determines whether a form field has non-empty input.
 *
 * @param {HTMLInputElement | HTMLSelectElement} fieldElement - The form control to check
 * @return {boolean} True if the field has non-whitespace input; False otherwise
 */
const formFieldHasInput = (fieldElement) => {
    return fieldElement != null && fieldElement.value != null && fieldElement.value.trim() !== '';
};

/**
 * Sets a numeric input's value to "0" when left empty (ignoring malformed browser input).
 *
 * @param {HTMLInputElement} fieldElement - The numeric input element
 */
const defaultToZeroIfEmpty = (fieldElement) => {
    if (!formFieldHasInput(fieldElement) && !fieldElement.validity?.badInput) {
        fieldElement.value = '0';
    }
};

/**
 * Determines whether a field's value is a finite number.
 *
 * @param {HTMLInputElement} numberElement - The number input element to check
 * @return {boolean} True if the value parses to a finite number; False otherwise
 */
const isValidNumber = (numberElement) => {
    if (!formFieldHasInput(numberElement)) {
        return false;
    }

    return Number.isFinite(Number(numberElement.value.trim()));
};

/**
 * Determines whether a number input's value falls within [min, max].
 *
 * @param {HTMLInputElement} numberElement - The number input element to check
 * @param {number} min - Minimum allowed value (inclusive)
 * @param {number} [max=Infinity] - Maximum allowed value (inclusive)
 * @return {boolean} True if the value is a valid number within the range; False otherwise
 */
const isValidNumberRange = (numberElement, min, max = Infinity) => {
    if (!isValidNumber(numberElement)) {
        return false;
    }

    const value = Number(numberElement.value.trim());
    return value >= min && value <= max;
};

/**
 * Determines whether a select element has a non-default option selected.
 *
 * @param {HTMLSelectElement} selectElement - The select element to check
 * @return {boolean} True if an option is selected; False if left at default
 */
const isSelected = (selectElement) => {
    return formFieldHasInput(selectElement);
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

    form.querySelectorAll('input, select').forEach((field) => {
        if (field.id) {
            clearErrorMessage(field.id);
        }
    });
};

/**
 * Handles delegated input/change events to clear errors as the user edits fields.
 *
 * @param {Event} e - The input or change event
 */
const handleFieldUpdate = (e) => {
    const target = e.target;
    if (!target || !target.matches('input, select') || !target.id) {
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
