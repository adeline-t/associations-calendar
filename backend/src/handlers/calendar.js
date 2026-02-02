import {
  getSecurityHeaders,
  jsonResponse,
  getServiceRoleDatabase,
} from "../db.js";
import {
  handleDatabaseError,
  handleUnexpectedError,
} from "../utils/errorHandler.js";

export async function handleCalendarView(request, env, path) {
  if (request.method !== "GET")
    return jsonResponse(
      { error: "Méthode non autorisée" },
      405,
      getSecurityHeaders(),
    );

  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  if (!from || !to)
    return jsonResponse(
      { error: "Paramètres requis: from, to (YYYY-MM-DD)" },
      400,
      getSecurityHeaders(),
    );
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to))
    return jsonResponse(
      { error: "Format invalide. Utilisez YYYY-MM-DD" },
      400,
      getSecurityHeaders(),
    );
  if (from > to)
    return jsonResponse(
      { error: "'from' doit être <= 'to'" },
      400,
      getSecurityHeaders(),
    );

  const db = getServiceRoleDatabase(env);

  try {
    const { data, error } = await db
      .from("planning_slots")
      .select(
        `
        id,
        slot_date,
        start_time,
        end_time,
        is_all_day,
        slot_status,
        events (id, name, event_type),
        slot_participants (
          id,
          users (id, first_name, last_name),
          status
        ),
        slot_instructors (
          id,
          users:instructor_id (id, first_name, last_name)
        )
      `,
      )
      .gte("slot_date", from)
      .lte("slot_date", to)
      .is("deleted_at", null)
      .order("slot_date", { ascending: true })
      .order("start_time", { ascending: true });

    if (error) return handleDatabaseError(error, "calendar.view", env);

    // --------- slot-centric normalization ----------
    const normalized = (data || []).map((slot) => ({
      id: slot.id, // SLOT ID racine
      slot_date: slot.slot_date,
      start_time: slot.start_time,
      end_time: slot.end_time,
      is_all_day: slot.is_all_day,
      slot_status: slot.slot_status,

      event: slot.events ?? null,
      participants: slot.slot_participants ?? [],
      instructors: slot.slot_instructors ?? [],
    }));

    return jsonResponse(normalized, 200, getSecurityHeaders());
  } catch (err) {
    return handleUnexpectedError(err, "calendarView", env);
  }
}
