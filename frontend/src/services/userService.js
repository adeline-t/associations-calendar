/**
 * User Service - Handles all user-related API operations
 */
import { USER_TYPES } from "../lib/domain/domain-constants.js";
import { validateUserForm } from "../lib/helpers/index.js";
import { api, createCrudOperations } from "./api.js";

const userService = {
  // Basic CRUD operations
  ...createCrudOperations("users"),

  /**
   * Create user with validation
   * @param {Object} data - User data
   * @returns {Promise<Object>} Created user
   */
  create: async (data) => {
    const validation = validateUserForm(data);
    if (!validation.isValid) {
      throw new Error(JSON.stringify(validation.errors));
    }

    // Validate user_type
    if (!Object.values(USER_TYPES).includes(data.user_type)) {
      throw new Error(
        JSON.stringify({
          user_type:
            'Le type doit être "member", "teacher", "board_member", "helper" ou "student"',
        }),
      );
    }

    const validatedData = {
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      user_type: data.user_type,
      phone: data.phone?.trim() || null,
      email: data.email?.trim().toLowerCase() || null,
      activity_start_date: data.activity_start_date || null,
      activity_end_date: data.activity_end_date || null,
    };

    const response = await api.post("/users", validatedData);
    return response.data;
  },

  /**
   * Update user with validation
   * @param {number} id - User ID
   * @param {Object} data - User data
   * @returns {Promise<Object>} Updated user
   */
  update: async (id, data) => {
    const validation = validateUserForm(data);
    if (!validation.isValid) {
      throw new Error(JSON.stringify(validation.errors));
    }

    // Validate user_type if provided
    if (data.user_type && !Object.values(USER_TYPES).includes(data.user_type)) {
      throw new Error(
        JSON.stringify({
          user_type:
            'Le type doit être "member", "teacher", "board_member", "helper" ou "student"',
        }),
      );
    }

    const validatedData = {
      first_name: data.first_name?.trim(),
      last_name: data.last_name?.trim(),
      user_type: data.user_type,
      phone: data.phone?.trim() || null,
      email: data.email?.trim().toLowerCase() || null,
      activity_start_date: data.activity_start_date || null,
      activity_end_date: data.activity_end_date || null,
    };

    // Remove undefined values
    Object.keys(validatedData).forEach(
      (key) => validatedData[key] === undefined && delete validatedData[key],
    );

    const response = await api.put(`/users/${id}`, validatedData);
    return response.data;
  },

  /**
   * Get users by type
   * @param {string} userType - User type filter
   * @returns {Promise<Array>} Filtered users
   */
  getByType: async (userType) => {
    const response = await api.get("/users", {
      params: { user_type: userType },
    });
    return response.data;
  },

  /**
   * Get all teachers/instructors
   * @returns {Promise<Array>} Teachers
   */
  getTeachers: async () => {
    return userService.getByType(USER_TYPES.TEACHER);
  },

  /**
   * Get all members
   * @returns {Promise<Array>} Members
   */
  getMembers: async () => {
    return userService.getByType(USER_TYPES.MEMBER);
  },

  /**
   * Get all students
   * @returns {Promise<Array>} Students
   */
  getStudents: async () => {
    return userService.getByType(USER_TYPES.STUDENT);
  },

  /**
   * Get active users only
   * @returns {Promise<Array>} Active users
   */
  getActive: async () => {
    const users = await userService.getAll();
    const now = new Date();
    return users.filter((user) => {
      const start = user.activity_start_date
        ? new Date(user.activity_start_date)
        : null;
      const end = user.activity_end_date
        ? new Date(user.activity_end_date)
        : null;
      if (start && start > now) return false;
      if (end && end < now) return false;
      return true;
    });
  },

  /**
   * Get user types
   * @returns {Array} User types
   */
  getUserTypes: () => Object.values(USER_TYPES),

  // -----------------
  // Event Instructors (from event_instructors table)
  // -----------------

  /**
   * Get all event instructors assignments
   * @param {number} eventId - Optional event ID filter
   * @returns {Promise<Array>} Event instructor assignments
   */
  getEventInstructors: async (eventId = null) => {
    const params = eventId ? { event_id: eventId } : {};
    const response = await api.get("/calendar/instructors", { params });
    return response.data;
  },

  /**
   * Assign instructor to an event
   * @param {Object} payload - Instructor assignment data
   * @param {number} payload.event_id - Event ID
   * @param {number} payload.instructor_id - User ID (must be a teacher)
   * @param {string} payload.role - Role (default: 'instructor')
   * @returns {Promise<Object>} Created assignment
   */
  assignInstructor: async (payload) => {
    const response = await api.post("/calendar/instructors", payload);
    return response.data;
  },

  /**
   * Remove instructor from an event
   * @param {number} eventId - Event ID
   * @param {number} instructorId - User ID
   * @returns {Promise<Object>} Result
   */
  removeInstructor: async (eventId, instructorId) => {
    const response = await api.delete(
      `/calendar/instructors/${eventId}/instructor/${instructorId}`,
    );
    return response.data;
  },
};

export default userService;
