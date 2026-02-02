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

export async function handleslotInstructors(request, env, slotIdParam) {
  const slotId = slotIdParam ? parseInt(slotIdParam, 10) : null;
  if (slotIdParam && isNaN(slotId))
    return jsonResponse(
      { error: "ID évènement invalide" },
      400,
      getSecurityHeaders(),
    );

  const db = getServiceRoleDatabase(env);

  try {
    // GET list of instructors for an slot (with user details)
    if (request.method === "GET") {
      let query = db.from("slot_instructors").select(
        `
          *,
          planning_slots(*),
          users:instructor_id(id, first_name, last_name, email, phone, user_type)
        `,
      );

      if (slotId) query = query.eq("slot_id", slotId);

      const { data, error } = await query;
      if (error) return handleDatabaseError(error, "instructors.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // POST add instructor
    // POST add instructor(s)
    if (request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      // Support both single instructor and array of instructors
      const instructorIds = Array.isArray(body.instructor_ids)
        ? body.instructor_ids
        : body.instructor_id
          ? [body.instructor_id]
          : [];

      if (!body.slot_id) {
        return jsonResponse(
          { error: "Champs requis: slot_id" },
          400,
          getSecurityHeaders(),
        );
      }

      if (instructorIds.length === 0) {
        return jsonResponse(
          {
            error:
              "Au moins un instructeur requis (instructor_id ou instructor_ids)",
          },
          400,
          getSecurityHeaders(),
        );
      }

      // Prepare bulk insert data
      const insertData = instructorIds.map((instructorId) => ({
        slot_id: body.slot_id,
        instructor_id: instructorId,
        created_at: new Date().toISOString(),
      }));

      const { data, error } = await db
        .from("slot_instructors")
        .insert(insertData)
        .select(
          `
        *,
        planning_slots(*),
        users:instructor_id(id, first_name, last_name, email, phone, user_type)
      `,
        );

      if (error) return handleDatabaseError(error, "instructors.create", env);

      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // DELETE instructor from slot
    if (
      request.method === "DELETE" &&
      slotId &&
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
        .from("slot_instructors")
        .delete()
        .eq("slot_id", slotId)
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
