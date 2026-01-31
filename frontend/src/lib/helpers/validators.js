/**
 * Consolidated Form Validation Module
 */

import { EVENT_TYPES } from "../domain/index.js";
import { calculateDurationMinutes } from "./formatters/duration.js";

/**
 * Validate user form data
 * @param {Object} formData - User form data
 * @returns {Object} Validation result with isValid and errors object
 */
export const validateUserForm = (formData) => {
  const errors = {};

  // First name validation
  if (!formData.first_name || formData.first_name.trim() === "") {
    errors.first_name = "Le prénom est requis";
  }

  // Last name validation
  if (!formData.last_name || formData.last_name.trim() === "") {
    errors.last_name = "Le nom est requis";
  }

  // User type validation
  if (!formData.user_type) {
    errors.user_type = "Le type d'utilisateur est requis";
  }

  // Email validation (optional but must be valid if provided)
  if (formData.email && formData.email.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      errors.email = "L'adresse email n'est pas valide";
    }
  }

  // Phone validation (optional but must be valid if provided)
  if (formData.phone && formData.phone.trim()) {
    const phoneRegex = /^[\d\s\-\+\(\)\.]+$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      errors.phone = "Le numéro de téléphone contient des caractères invalides";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate event form data
 * @param {Object} formData - Event form data
 * @param {Array} participants - Optional participants list
 * @returns {Object} Validation result with isValid and errors object
 */
export const validateEventForm = (formData, participants = []) => {
  const errors = {};

  // Required fields validation
  if (!formData.event_date) errors.event_date = "La date est requise";
  if (!formData.start_time && !formData.is_all_day)
    errors.start_time = "L'heure de début est requise";
  if (!formData.end_time && !formData.is_all_day)
    errors.end_time = "L'heure de fin est requise";
  if (!formData.event_type)
    errors.event_type = "Le type d'événement est requis";
  if (!formData.slot_status) errors.slot_status = "Le statut est requis";

  // Time validation (only if not all-day)
  if (!formData.is_all_day && formData.start_time && formData.end_time) {
    const duration = calculateDurationMinutes(
      formData.start_time,
      formData.end_time,
    );
    if (duration <= 0) {
      errors.end_time = "L'heure de fin doit être après l'heure de début";
    }
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate recurrence form data
 * @param {Object} formData - Recurrence form data
 * @returns {Object} Validation result with isValid and errors object
 */
export const validateRecurrenceForm = (formData) => {
  const errors = {};

  // Frequency validation
  if (!formData.frequency) {
    errors.frequency = "La fréquence est requise";
  }

  // Interval validation
  if (formData.interval !== undefined) {
    const interval = Number(formData.interval);
    if (!Number.isInteger(interval) || interval < 1) {
      errors.interval = "L'intervalle doit être un nombre entier >= 1";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate slot form data
 * @param {Object} formData - Slot form data
 * @returns {Object} Validation result with isValid and errors object
 */
export const validateSlotForm = (formData) => {
  const errors = {};

  // Required fields
  if (!formData.slot_date) errors.slot_date = "La date est requise";
  if (!formData.event_id) errors.event_id = "L'événement est requis";
  if (!formData.slot_status) errors.slot_status = "Le statut est requis";

  // Time validation for non-all-day slots
  if (!formData.is_all_day) {
    if (!formData.start_time)
      errors.start_time = "L'heure de début est requise";
    if (!formData.end_time) errors.end_time = "L'heure de fin est requise";

    if (formData.start_time && formData.end_time) {
      const duration = calculateDurationMinutes(
        formData.start_time,
        formData.end_time,
      );
      if (duration <= 0) {
        errors.end_time = "L'heure de fin doit être après l'heure de début";
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Filter and normalize slots for the calendar
 * @param {Array} slots - Slots to filter
 * @param {number} startHour - Calendar start hour
 * @param {number} endHour - Calendar end hour
 * @returns {Array} Valid slots
 */
export function getValidSlots(slots, startHour, endHour) {
  if (!Array.isArray(slots)) return [];

  return slots.filter((slot) => {
    if (slot.start_time == null || slot.end_time == null) return false;

    // Ensure start and end are numbers (minutes since 0:00)
    const startMinutes =
      typeof slot.start_time === "number"
        ? slot.start_time
        : parseTime(slot.start_time);
    const endMinutes =
      typeof slot.end_time === "number"
        ? slot.end_time
        : parseTime(slot.end_time);

    if (startMinutes >= endMinutes) return false;

    // Ensure slot is within calendar hours
    if (startMinutes / 60 >= endHour || endMinutes / 60 <= startHour)
      return false;

    return true;
  });
}

/**
 * Parse time string to minutes
 * @param {string} timeStr - Time in HH:mm format
 * @returns {number} Minutes since midnight
 */
function parseTime(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}
