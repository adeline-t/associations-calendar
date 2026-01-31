import {
  getSecurityHeaders,
  jsonResponse,
  validateRequired,
  getServiceRoleDatabase,
} from "../db.js";
import {
  handleDatabaseError,
  handleUnexpectedError,
} from "../utils/errorHandler.js";

export async function handleEventInstructors(request, env, eventIdParam) {
  const eventId = eventIdParam ? parseInt(eventIdParam, 10) : null;
  if (eventIdParam && isNaN(eventId))
    return jsonResponse(
      { error: "ID évènement invalide" },
      400,
      getSecurityHeaders(),
    );

  const db = getServiceRoleDatabase(env);

  try {
    // GET list of instructors for an event (with user details)
    if (request.method === "GET") {
      let query = db.from("event_instructors").select(
        `
          *,
          events(*),
          users:instructor_id(id, first_name, last_name, email, phone, user_type)
        `,
      );

      if (eventId) query = query.eq("event_id", eventId);

      const { data, error } = await query;
      if (error) return handleDatabaseError(error, "instructors.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // POST add instructor
    if (request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      const missing = validateRequired(["event_id", "instructor_id"], body);
      if (missing)
        return jsonResponse(
          { error: `Champs requis: ${missing}` },
          400,
          getSecurityHeaders(),
        );

      const insertData = {
        event_id: body.event_id,
        instructor_id: body.instructor_id,
        role: body.role ?? "instructor",
        created_at: new Date().toISOString(),
      };

      const { data, error } = await db
        .from("event_instructors")
        .insert(insertData)
        .select(
          `
          *,
          events(*),
          users:instructor_id(id, first_name, last_name, email, phone, user_type)
        `,
        )
        .single();
      if (error) return handleDatabaseError(error, "instructors.create", env);
      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // DELETE instructor from event
    if (
      request.method === "DELETE" &&
      eventId &&
      request.url.includes("/instructor/")
    ) {
      const instructorId = parseInt(request.url.split("/instructor/")[1], 10);
      if (isNaN(instructorId))
        return jsonResponse(
          { error: "ID instructeur invalide" },
          400,
          getSecurityHeaders(),
        );

      const { error } = await db
        .from("event_instructors")
        .delete()
        .eq("event_id", eventId)
        .eq("instructor_id", instructorId);

      if (error) return handleDatabaseError(error, "instructors.delete", env);
      return jsonResponse(
        { message: "Instructeur supprimé" },
        200,
        getSecurityHeaders(),
      );
    }

    return jsonResponse(
      { error: "Méthode non autorisée" },
      405,
      getSecurityHeaders(),
    );
  } catch (err) {
    return handleUnexpectedError(err, "instructors", env);
  }
}
