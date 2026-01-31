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

export async function handleEventParticipants(request, env, idParam) {
  const id = idParam ? parseInt(idParam, 10) : null;
  if (idParam && isNaN(id))
    return jsonResponse({ error: "ID invalide" }, 400, getSecurityHeaders());

  const db = getServiceRoleDatabase(env);
  const participantColumns = [
    "planning_slot_id",
    "user_id",
    "is_cancelled",
    "is_absence_unjustified",
  ];

  try {
    // GET list of participants
    if (request.method === "GET" && !id) {
      const { data, error } = await db
        .from("event_participants")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });
      if (error) return handleDatabaseError(error, "participants.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // GET single participant
    if (request.method === "GET" && id) {
      const { data, error } = await db
        .from("event_participants")
        .select("*")
        .eq("id", id)
        .is("deleted_at", null)
        .single();
      if (error) return handleDatabaseError(error, "participants.get", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // POST create participant
    if (request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      const missing = validateRequired(["planning_slot_id"], body);
      if (missing)
        return jsonResponse(
          { error: `Champs requis: ${missing}` },
          400,
          getSecurityHeaders(),
        );

      const insertData = {
        planning_slot_id: body.planning_slot_id,
        user_id: body.user_id || null,
        is_cancelled: body.is_cancelled ?? false,
        is_absence_unjustified: body.is_absence_unjustified ?? false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };

      const { data, error } = await db
        .from("event_participants")
        .insert(insertData)
        .select()
        .single();
      if (error) return handleDatabaseError(error, "participants.create", env);
      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // PUT update participant
    if (request.method === "PUT" && id) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      const updateData = { updated_at: new Date().toISOString() };
      for (const col of participantColumns)
        if (body[col] !== undefined) updateData[col] = body[col];

      const { data, error } = await db
        .from("event_participants")
        .update(updateData)
        .eq("id", id)
        .is("deleted_at", null)
        .select()
        .single();
      if (error) return handleDatabaseError(error, "participants.update", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // DELETE soft-delete participant
    if (request.method === "DELETE" && id) {
      const { data, error } = await db
        .from("event_participants")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .is("deleted_at", null)
        .select()
        .single();
      if (error) return handleDatabaseError(error, "participants.delete", env);
      return jsonResponse(
        { message: "Participant supprimé", participant: data },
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
    return handleUnexpectedError(err, "participants", env);
  }
}
