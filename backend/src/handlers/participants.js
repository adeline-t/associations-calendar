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

export async function handleslotParticipants(request, env, path) {
  const db = getServiceRoleDatabase(env);

  // Parse path: /api/participants, /api/participants/23, /api/participants/23/cancel
  const parts = path.split("/").filter(Boolean);
  const participantId = parts[2] ? parseInt(parts[2], 10) : null;
  const action = parts[3]; // "cancel", "mark-absent", etc.

  // Validation de l'ID si présent
  if (parts[2] && isNaN(participantId)) {
    return jsonResponse({ error: "ID invalide" }, 400, getSecurityHeaders());
  }

  const participantColumns = ["planning_slot_id", "user_id", "status"];
  const PARTICIPANT_STATUSES = {
    PRESENT: "present",
    CANCELLED: "cancelled",
    PENDING: "pending",
    ABSENT_UNJUSTIFIED: "absent_unjustified",
    EXCLUDED: "excluded",
    OBSERVER: "observer",
  };

  try {
    // -----------------------------
    // PUT /api/participants/:id/cancel
    // -----------------------------
    if (request.method === "PUT" && participantId && action === "cancel") {
      const { data, error } = await db
        .from("slot_participants")
        .update({
          status: PARTICIPANT_STATUSES.CANCELLED,
          updated_at: new Date().toISOString(),
        })
        .eq("id", participantId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "participants.cancel", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // PUT /api/participants/:id/mark-absent
    // -----------------------------
    if (request.method === "PUT" && participantId && action === "mark-absent") {
      const body = await request.json().catch(() => null);
      const isUnjustified = body?.is_unjustified ?? false;

      const { data, error } = await db
        .from("slot_participants")
        .update({
          status: PARTICIPANT_STATUSES.ABSENT_UNJUSTIFIED,
          updated_at: new Date().toISOString(),
        })
        .eq("id", participantId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error)
        return handleDatabaseError(error, "participants.mark-absent", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/participants
    // -----------------------------
    if (request.method === "GET" && !participantId) {
      const { data, error } = await db
        .from("slot_participants")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) return handleDatabaseError(error, "participants.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/participants/:id
    // -----------------------------
    if (request.method === "GET" && participantId && !action) {
      const { data, error } = await db
        .from("slot_participants")
        .select("*")
        .eq("id", participantId)
        .is("deleted_at", null)
        .single();

      if (error) return handleDatabaseError(error, "participants.get", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // POST /api/participants
    // -----------------------------
    if (request.method === "POST" && !participantId) {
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
        status: body.status ?? PARTICIPANT_STATUSES.PENDING,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };

      const { data, error } = await db
        .from("slot_participants")
        .insert(insertData)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "participants.create", env);
      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // -----------------------------
    // PUT /api/participants/:id
    // -----------------------------
    if (request.method === "PUT" && participantId && !action) {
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
        .from("slot_participants")
        .update(updateData)
        .eq("id", participantId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "participants.update", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // DELETE /api/participants/:id
    // -----------------------------
    if (request.method === "DELETE" && participantId && !action) {
      const { data, error } = await db
        .from("slot_participants")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", participantId)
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
