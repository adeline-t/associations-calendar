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

export async function handleslotInstructors(request, env, path) {
  const db = getServiceRoleDatabase(env);

  // Parse path: /api/instructors, /api/instructors/22, /api/instructors/22/instructor/5
  const parts = path.split("/").filter(Boolean);
  const slotId = parts[2] ? parseInt(parts[2], 10) : null;
  const subResource = parts[3]; // "instructor"
  const instructorId = parts[4] ? parseInt(parts[4], 10) : null;

  // Validation des IDs si présents
  if (parts[2] && isNaN(slotId)) {
    return jsonResponse(
      { error: "ID slot invalide" },
      400,
      getSecurityHeaders(),
    );
  }

  if (parts[4] && isNaN(instructorId)) {
    return jsonResponse(
      { error: "ID instructeur invalide" },
      400,
      getSecurityHeaders(),
    );
  }

  try {
    // -----------------------------
    // DELETE /api/instructors/:slotId/instructor/:instructorId
    // -----------------------------
    if (request.method === "DELETE" && slotId && subResource === "instructor" && instructorId) {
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

    // -----------------------------
    // GET /api/instructors (all) or /api/instructors/:slotId (filtered by slot)
    // -----------------------------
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

    // -----------------------------
    // POST /api/instructors
    // -----------------------------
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

    return jsonResponse(
      { error: "Méthode non autorisée" },
      405,
      getSecurityHeaders(),
    );
  } catch (err) {
    return handleUnexpectedError(err, "instructors", env);
  }
}
