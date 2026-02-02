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

export const EVENT_TYPES = {
  PRIVATE_LESSON: "private_lesson",
  GROUPED_LESSON: "grouped_lesson",
  BLOCKED: "blocked",
  SPECIAL: "special",
  COMPETITION: "competition",
};

export const EVENT_TYPE_VALUES = Object.values(EVENT_TYPES);

export async function handleEvents(request, env, path) {
  const db = getServiceRoleDatabase(env);
  
  // Parse path: /api/events, /api/events/23, /api/events/23/duplicate
  const parts = path.split("/").filter(Boolean);
  const eventId = parts[2] ? parseInt(parts[2], 10) : null;
  const action = parts[3]; // "duplicate", "archive", etc.

  // Validation de l'ID si présent
  if (parts[2] && isNaN(eventId)) {
    return jsonResponse({ error: "ID invalide" }, 400, getSecurityHeaders());
  }

  const eventColumns = ["event_type", "name"];

  try {
    // -----------------------------
    // GET /api/events
    // -----------------------------
    if (request.method === "GET" && !eventId) {
      const { data, error } = await db
        .from("events")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) return handleDatabaseError(error, "events.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/events/:id
    // -----------------------------
    if (request.method === "GET" && eventId && !action) {
      const { data, error } = await db
        .from("events")
        .select("*")
        .eq("id", eventId)
        .is("deleted_at", null)
        .single();

      if (error) return handleDatabaseError(error, "events.get", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // POST /api/events
    // -----------------------------
    if (request.method === "POST" && !eventId) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      const missing = validateRequired(["event_type"], body);
      if (missing)
        return jsonResponse(
          { error: `Champs requis: ${missing}` },
          400,
          getSecurityHeaders(),
        );

      if (!EVENT_TYPE_VALUES.includes(body.event_type)) {
        return jsonResponse(
          {
            error: `event_type invalide. Valeurs: ${EVENT_TYPE_VALUES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );
      }

      const insertData = {
        event_type: body.event_type,
        name: body.name ?? "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };

      const { data, error } = await db
        .from("events")
        .insert(insertData)
        .select()
        .single();
      if (error) return handleDatabaseError(error, "events.create", env);

      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // -----------------------------
    // POST /api/events/:id/duplicate
    // -----------------------------
    if (request.method === "POST" && eventId && action === "duplicate") {
      // Récupérer l'événement source
      const { data: sourceEvent, error: fetchError } = await db
        .from("events")
        .select("*")
        .eq("id", eventId)
        .is("deleted_at", null)
        .single();

      if (fetchError) return handleDatabaseError(fetchError, "events.get", env);

      // Créer une copie
      const duplicateData = {
        event_type: sourceEvent.event_type,
        name: `${sourceEvent.name} (copie)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };

      const { data, error } = await db
        .from("events")
        .insert(duplicateData)
        .select()
        .single();
      
      if (error) return handleDatabaseError(error, "events.duplicate", env);
      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // -----------------------------
    // PUT /api/events/:id
    // -----------------------------
    if (request.method === "PUT" && eventId && !action) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      if (body.event_type && !EVENT_TYPE_VALUES.includes(body.event_type)) {
        return jsonResponse(
          {
            error: `event_type invalide. Valeurs: ${EVENT_TYPE_VALUES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );
      }

      const updateData = { updated_at: new Date().toISOString() };
      for (const col of eventColumns)
        if (body[col] !== undefined) updateData[col] = body[col];

      const { data, error } = await db
        .from("events")
        .update(updateData)
        .eq("id", eventId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "events.update", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // DELETE /api/events/:id
    // -----------------------------
    if (request.method === "DELETE" && eventId && !action) {
      const { data, error } = await db
        .from("events")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", eventId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "events.delete", env);
      return jsonResponse(
        { message: "Event supprimé", event: data },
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
    return handleUnexpectedError(err, "events", env);
  }
}
