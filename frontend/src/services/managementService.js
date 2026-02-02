import { api } from "./api.js";
import { enrichSlot } from "../utils";

export const managementService = {
  // -----------------
  // Slots
  getAllSlots: async () =>
    api.get("/slots").then((r) => (r.data || []).map(enrichSlot)),
  getSlot: async (id) =>
    api.get(`/slots/${id}`).then((r) => enrichSlot(r.data)),
  getSlotFullDetails: async (id) =>
    api.get(`/slots/${id}/full-details`).then((r) => r.data),
  getScheduledSlots: async () =>
    api.get("/slots/scheduled").then((r) => (r.data || []).map(enrichSlot)),
  createSlot: (payload) =>
    api.post("/slots", payload).then((r) => enrichSlot(r.data)),
  updateSlot: (id, payload) =>
    api.put(`/slots/${id}`, payload).then((r) => enrichSlot(r.data)),
  cancelSlot: (id, payload) =>
    api
      .put(`/slots/${id}/cancel`, {
        cancellation_reason: payload.cancellation_reason,
      })
      .then((r) => enrichSlot(r.data)),
  deleteSlot: (id) => api.delete(`/slots/${id}`).then((r) => r.data),

  // -----------------
  // Events
  getAllEvents: () => api.get("/events").then((r) => r.data),
  getEvent: (id) => api.get(`/events/${id}`).then((r) => r.data),
  createEvent: (payload) => api.post("/events", payload).then((r) => r.data),
  updateEvent: (id, payload) =>
    api.put(`/events/${id}`, payload).then((r) => r.data),
  deleteEvent: (id) => api.delete(`/events/${id}`).then((r) => r.data),

  // -----------------
  // Participants
  getAllParticipants: () => api.get("/participants").then((r) => r.data),
  getParticipant: (id) => api.get(`/participants/${id}`).then((r) => r.data),
  addParticipant: (payload) =>
    api.post("/participants", payload).then((r) => r.data),
  updateParticipant: (id, payload) =>
    api.put(`/participants/${id}`, payload).then((r) => r.data),
  removeParticipant: (id) =>
    api.delete(`/participants/${id}`).then((r) => r.data),

  // -----------------
  // Recurrences
  getAllRecurrences: () => api.get("/recurrences").then((r) => r.data),
  getRecurrence: (id) => api.get(`/recurrences/${id}`).then((r) => r.data),
  createRecurrence: (payload) =>
    api.post("/recurrences", payload).then((r) => r.data),
  updateRecurrence: (id, payload) =>
    api.put(`/recurrences/${id}`, payload).then((r) => r.data),
  deleteRecurrence: (id) =>
    api.delete(`/recurrences/${id}`).then((r) => r.data),

  // -----------------
  // Event instructors
  getslotInstructors: async (eventId = null) => {
    const params = eventId ? { event_id: eventId } : {};
    return api.get("/instructors", { params }).then((r) => r.data);
  },

  // Single instructor assignment (kept for backward compatibility)
  assignInstructor: (payload) =>
    api.post("/instructors", payload).then((r) => r.data),

  // Bulk instructor assignment
  assignInstructors: (slotId, instructorIds) =>
    api
      .post("/instructors", {
        slot_id: slotId,
        instructor_ids: instructorIds,
      })
      .then((r) => r.data),

  removeInstructor: (eventId, instructorId) =>
    api
      .delete(`/instructors/${eventId}/instructor/${instructorId}`)
      .then((r) => r.data),

  // Bulk remove instructors
  removeInstructors: async (eventId, instructorIds) => {
    return Promise.all(
      instructorIds.map((instructorId) =>
        api.delete(`/instructors/${eventId}/instructor/${instructorId}`),
      ),
    ).then((results) => results.map((r) => r.data));
  },
};

export default managementService;
