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
  const parts = path.split("/").filter(Boolean);
  const participantId = parts[2] ? parseInt(parts[2], 10) : null;
  const action = parts[3];

  if (parts[2] && isNaN(participantId)) {
    return jsonResponse({ error: "ID invalide" }, 400, getSecurityHeaders());
  }

  const PARTICIPANT_STATUSES = {
    PRESENT: "present",
    CANCELLED: "cancelled",
    PENDING: "pending",
    ABSENT_UNJUSTIFIED: "absent_unjustified",
    EXCLUDED: "excluded",
    OBSERVER: "observer",
  };

  try {
    // GET /api/participants?slot_id=123
    if (request.method === "GET" && !participantId) {
      const url = new URL(request.url);
      const slotId = url.searchParams.get("slot_id");

      let query = db
        .from("slot_participants")
        .select(
          `
          *,
          users:user_id (
            id,
            first_name,
            last_name,
            email
          )
        `,
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (slotId) {
        query = query.eq("slot_id", parseInt(slotId, 10));
      }

      const { data, error } = await query;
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
    // POST /api/participants - BATCH SUPPORT
    // -----------------------------
    if (request.method === "POST" && !participantId) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      if (!body.slot_id) {
        return jsonResponse(
          { error: "Champs requis: slot_id" },
          400,
          getSecurityHeaders(),
        );
      }

      // Support both formats:
      // 1. { slot_id, slot_participants: [{ user_id, status }, ...] }
      // 2. { slot_id, user_id, status } (legacy single format)
      let participants = [];

      if (body.slot_participants && Array.isArray(body.slot_participants)) {
        // New format with array of participants
        participants = body.slot_participants;
      } else if (body.user_id) {
        // Legacy format with single user
        participants = [
          {
            user_id: body.user_id,
            status: body.status,
          },
        ];
      } else if (body.user_ids && Array.isArray(body.user_ids)) {
        // Legacy format with array of user IDs
        participants = body.user_ids.map((userId) => ({
          user_id: userId,
          status: body.status,
        }));
      }

      if (participants.length === 0) {
        return jsonResponse(
          {
            error:
              "Au moins un participant requis (slot_participants, user_id ou user_ids)",
          },
          400,
          getSecurityHeaders(),
        );
      }

      // Validate each participant has user_id
      for (const participant of participants) {
        if (!participant.user_id) {
          return jsonResponse(
            { error: "Chaque participant doit avoir un user_id" },
            400,
            getSecurityHeaders(),
          );
        }
      }

      // Prepare bulk insert data
      const insertData = participants.map((participant) => ({
        slot_id: body.slot_id,
        user_id: participant.user_id,
        status: participant.status ?? PARTICIPANT_STATUSES.PENDING,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      }));

      const { data, error } = await db
        .from("slot_participants")
        .insert(insertData)
        .select(
          `
          *,
          users:user_id (
            id,
            first_name,
            last_name,
            email,
            user_type
          )
        `,
        );

      if (error) return handleDatabaseError(error, "participants.create", env);
      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // PUT /api/participants/:id/status
    if (request.method === "PUT" && participantId && action === "status") {
      const body = await request.json().catch(() => null);
      if (!body?.status) {
        return jsonResponse(
          { error: "Status requis" },
          400,
          getSecurityHeaders(),
        );
      }

      const { data, error } = await db
        .from("slot_participants")
        .update({
          status: body.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", participantId)
        .is("deleted_at", null)
        .select(
          `
          *,
          users:user_id (
            id,
            first_name,
            last_name,
            email,
            user_type
          )
        `,
        )
        .single();

      if (error)
        return handleDatabaseError(error, "participants.updateStatus", env);
      return jsonResponse(data, 200, getSecurityHeaders());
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
      if (body.status !== undefined) updateData.status = body.status;
      if (body.user_id !== undefined) updateData.user_id = body.user_id;

      const { data, error } = await db
        .from("slot_participants")
        .update(updateData)
        .eq("id", participantId)
        .is("deleted_at", null)
        .select(
          `
          *,
          users:user_id (
            id,
            first_name,
            last_name,
            email,
            user_type
          )
        `,
        )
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
