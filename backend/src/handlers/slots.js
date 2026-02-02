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

export async function handlePlanningSlots(request, env, idParam) {
  const id = idParam ? parseInt(idParam, 10) : null;
  if (idParam && isNaN(id))
    return jsonResponse({ error: "ID invalide" }, 400, getSecurityHeaders());

  const db = getServiceRoleDatabase(env);

  try {
    const body =
      request.method !== "GET" ? await request.json().catch(() => null) : null;

    // -----------------------------
    // GET single slot
    // -----------------------------
    if (request.method === "GET" && id) {
      const { data, error } = await db
        .from("planning_slots")
        .select("*, events(*) , slot_participants(*), slot_instructors(*)")
        .eq("id", id)
        .is("deleted_at", null)
        .single();
      if (error) return handleDatabaseError(error, "slots.get", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET all slots
    // -----------------------------
    if (request.method === "GET" && !id) {
      const { data, error } = await db
        .from("planning_slots")
        .select("*, events(*) , slot_participants(*), slot_instructors(*)")
        .is("deleted_at", null)
        .order("slot_date", { ascending: true })
        .order("start_time", { ascending: true });
      if (error) return handleDatabaseError(error, "slots.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // POST create slot
    // -----------------------------
    if (request.method === "POST") {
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
    // PUT update slot
    // -----------------------------
    if (request.method === "PUT" && id) {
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
        .eq("id", id)
        .is("deleted_at", null)
        .select()
        .single();
      if (error) return handleDatabaseError(error, "slots.update", env);
      return jsonResponse(slot, 200, getSecurityHeaders());
    }

    // -----------------------------
    // PUT cancel slot
    // -----------------------------
    if (request.method === "PUT" && id && request.url.endsWith("/cancel")) {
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
        .eq("id", id)
        .select()
        .single();
      if (error) return handleDatabaseError(error, "slots.cancel", env);
      return jsonResponse(slot, 200, getSecurityHeaders());
    }

    // -----------------------------
    // DELETE soft delete slot
    // -----------------------------
    if (request.method === "DELETE" && id) {
      const { data: slot, error } = await db
        .from("planning_slots")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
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
