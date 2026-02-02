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

const SLOT_STATUSES = ["scheduled", "confirmed", "completed", "cancelled"];
const slotColumns = [
  "slot_status",
  "cancellation_reason",
  "start_time",
  "end_time",
  "is_all_day",
  "slot_date",
  "event_id",
];

export async function handlePlanningSlots(request, env, path) {
  const db = getServiceRoleDatabase(env);

  // Parse path: /api/slots, /api/slots/23, /api/slots/23/cancel, /api/slots/23/instructors, /api/slots/23/instructors/2/details
  const parts = path.split("/").filter(Boolean);
  const slotId = parts[2] ? parseInt(parts[2], 10) : null;
  const subResource = parts[3]; // "cancel", "instructors", "participants", etc.
  const subResourceId = parts[4] ? parseInt(parts[4], 10) : null;
  const action = parts[5]; // "details", etc.

  // Validation de l'ID si présent
  if (parts[2] && isNaN(slotId)) {
    return jsonResponse({ error: "ID slot invalide" }, 400, getSecurityHeaders());
  }

  if (parts[4] && isNaN(subResourceId)) {
    return jsonResponse({ error: "ID sous-ressource invalide" }, 400, getSecurityHeaders());
  }

  try {
    const body =
      request.method !== "GET" ? await request.json().catch(() => null) : null;

    // -----------------------------
    // GET /api/slots/:id/instructors/:instructorId/details
    // -----------------------------
    if (request.method === "GET" && slotId && subResource === "instructors" && subResourceId && action === "details") {
      const { data, error } = await db
        .from("slot_instructors")
        .select("*, users:instructor_id(id, first_name, last_name, email, phone, user_type)")
        .eq("slot_id", slotId)
        .eq("instructor_id", subResourceId)
        .single();
      
      if (error) return handleDatabaseError(error, "slots.instructor.details", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/slots/:id/instructors
    // -----------------------------
    if (request.method === "GET" && slotId && subResource === "instructors" && !subResourceId) {
      const { data, error } = await db
        .from("slot_instructors")
        .select("*, users:instructor_id(id, first_name, last_name, email, phone, user_type)")
        .eq("slot_id", slotId);
      
      if (error) return handleDatabaseError(error, "slots.instructors.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/slots/:id/participants
    // -----------------------------
    if (request.method === "GET" && slotId && subResource === "participants" && !subResourceId) {
      const { data, error } = await db
        .from("slot_participants")
        .select("*, users(id, first_name, last_name, email, phone, user_type)")
        .eq("planning_slot_id", slotId);
      
      if (error) return handleDatabaseError(error, "slots.participants.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // PUT /api/slots/:id/cancel
    // -----------------------------
    if (request.method === "PUT" && slotId && subResource === "cancel") {
      if (!body || typeof body.cancellation_reason !== "string")
        return jsonResponse(
          { error: "cancellation_reason requis (string)" },
          400,
          getSecurityHeaders(),
        );

      const { data: slot, error } = await db
        .from("planning_slots")
        .update({
          slot_status: "cancelled",
          cancellation_reason: body.cancellation_reason,
          updated_at: new Date().toISOString(),
        })
        .eq("id", slotId)
        .select()
        .single();
      
      if (error) return handleDatabaseError(error, "slots.cancel", env);
      return jsonResponse(slot, 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/slots/:id
    // -----------------------------
    if (request.method === "GET" && slotId && !subResource) {
      const { data, error } = await db
        .from("planning_slots")
        .select("*, events(*), slot_participants(*), slot_instructors(*)")
        .eq("id", slotId)
        .is("deleted_at", null)
        .single();
      
      if (error) return handleDatabaseError(error, "slots.get", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/slots
    // -----------------------------
    if (request.method === "GET" && !slotId) {
      const { data, error } = await db
        .from("planning_slots")
        .select("*, events(*), slot_participants(*), slot_instructors(*)")
        .is("deleted_at", null)
        .order("slot_date", { ascending: true })
        .order("start_time", { ascending: true });
      
      if (error) return handleDatabaseError(error, "slots.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // POST /api/slots
    // -----------------------------
    if (request.method === "POST" && !slotId) {
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );
      
      const missing = validateRequired(
        ["slot_date", "start_time", "end_time", "slot_status", "event_id"],
        body,
      );
      if (missing)
        return jsonResponse(
          { error: `Champs requis: ${missing}` },
          400,
          getSecurityHeaders(),
        );
      
      if (!SLOT_STATUSES.includes(body.slot_status))
        return jsonResponse(
          {
            error: `slot_status invalide. Valeurs: ${SLOT_STATUSES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );

      const slotData = {
        ...body,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };
      
      const { data: slot, error } = await db
        .from("planning_slots")
        .insert(slotData)
        .select()
        .single();
      
      if (error) return handleDatabaseError(error, "slots.create", env);
      return jsonResponse(slot, 201, getSecurityHeaders());
    }

    // -----------------------------
    // PUT /api/slots/:id
    // -----------------------------
    if (request.method === "PUT" && slotId && !subResource) {
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );
      
      if (body.slot_status && !SLOT_STATUSES.includes(body.slot_status))
        return jsonResponse(
          {
            error: `slot_status invalide. Valeurs: ${SLOT_STATUSES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );

      const updateData = { updated_at: new Date().toISOString() };
      
      for (const col of slotColumns)
        if (body[col] !== undefined) updateData[col] = body[col];

      const { data: slot, error } = await db
        .from("planning_slots")
        .update(updateData)
        .eq("id", slotId)
        .is("deleted_at", null)
        .select()
        .single();
      
      if (error) return handleDatabaseError(error, "slots.update", env);
      return jsonResponse(slot, 200, getSecurityHeaders());
    }

    // -----------------------------
    // DELETE /api/slots/:id
    // -----------------------------
    if (request.method === "DELETE" && slotId && !subResource) {
      const { data: slot, error } = await db
        .from("planning_slots")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", slotId)
        .select()
        .single();
      
      if (error) return handleDatabaseError(error, "slots.delete", env);
      return jsonResponse(
        { message: "Planning slot supprimé", slot },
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
    return handleUnexpectedError(err, "slots", env);
  }
}
