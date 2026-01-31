/**
 * User-specific filter utilities
 */

import { isActive } from "./activity.js";
import { ACTIVITY_STATUS_FILTERS, COMMON_FILTERS } from "./activity.js";

/**
 * Filter users based on criteria
 * @param {Array} users - array of users
 * @param {Object} filters - filter criteria
 * @param {string} filters.activityStatus - activity status filter (ACTIVITY_STATUS_FILTERS)
 * @param {string} filters.userType - user type filter (member, teacher, etc., or 'all')
 * @returns {Array} filtered users
 */
export const filterUsers = (users, filters = {}) => {
  if (!users || !Array.isArray(users)) {
    return [];
  }

  let filtered = [...users];

  // Filter by activity status
  if (filters.activityStatus) {
    if (filters.activityStatus === ACTIVITY_STATUS_FILTERS.ACTIVE) {
      filtered = filtered.filter((user) =>
        isActive(user.activity_start_date, user.activity_end_date),
      );
    } else if (filters.activityStatus === ACTIVITY_STATUS_FILTERS.INACTIVE) {
      filtered = filtered.filter(
        (user) => !isActive(user.activity_start_date, user.activity_end_date),
      );
    }
    // If ACTIVITY_STATUS_FILTERS.ALL, no filtering needed
  }

  // Filter by user type
  if (filters.userType && filters.userType !== COMMON_FILTERS.ALL) {
    filtered = filtered.filter((user) => user.user_type === filters.userType);
  }

  // Filter by search term (first_name, last_name, email)
  if (filters.searchTerm && filters.searchTerm.trim()) {
    const term = filters.searchTerm.toLowerCase().trim();
    filtered = filtered.filter((user) => {
      const firstName = (user.first_name || "").toLowerCase();
      const lastName = (user.last_name || "").toLowerCase();
      const email = (user.email || "").toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim();

      return (
        firstName.includes(term) ||
        lastName.includes(term) ||
        fullName.includes(term) ||
        email.includes(term)
      );
    });
  }

  return filtered;
};

/**
 * Sort users by name
 * @param {Array} users - array of users
 * @param {string} order - 'asc' or 'desc'
 * @returns {Array} sorted users
 */
export const sortUsersByName = (users, order = "asc") => {
  if (!users || !Array.isArray(users)) {
    return [];
  }

  return [...users].sort((a, b) => {
    const nameA = `${a.last_name || ""} ${a.first_name || ""}`.toLowerCase();
    const nameB = `${b.last_name || ""} ${b.first_name || ""}`.toLowerCase();

    if (order === "desc") {
      return nameB.localeCompare(nameA);
    }
    return nameA.localeCompare(nameB);
  });
};
