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

const RECURRENCE_FREQUENCIES = ["daily", "weekly", "monthly"];

export async function handleRecurrences(request, env, path) {
  const db = getServiceRoleDatabase(env);

  // Parse path: /api/recurrences, /api/recurrences/23, /api/recurrences/23/generate
  const parts = path.split("/").filter(Boolean);
  const recurrenceId = parts[2] ? parseInt(parts[2], 10) : null;
  const action = parts[3]; // "generate", etc.

  // Validation de l'ID si présent
  if (parts[2] && isNaN(recurrenceId)) {
    return jsonResponse({ error: "ID invalide" }, 400, getSecurityHeaders());
  }

  try {
    // -----------------------------
    // GET /api/recurrences?event_id=X
    // -----------------------------
    if (request.method === "GET" && !recurrenceId) {
      const url = new URL(request.url);
      const eventId = url.searchParams.get("event_id");

      let query = db
        .from("recurrences")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      // Filtrer par event_id si fourni
      if (eventId) {
        const eventIdNum = parseInt(eventId, 10);
        if (isNaN(eventIdNum)) {
          return jsonResponse(
            { error: "event_id invalide" },
            400,
            getSecurityHeaders(),
          );
        }
        query = query.eq("event_id", eventIdNum);
      }

      const { data, error } = await query;

      if (error) return handleDatabaseError(error, "recurrences.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/recurrences/:id
    // -----------------------------
    if (request.method === "GET" && recurrenceId && !action) {
      const { data, error } = await db
        .from("recurrences")
        .select("*")
        .eq("id", recurrenceId)
        .is("deleted_at", null)
        .single();

      if (error) return handleDatabaseError(error, "recurrences.get", env);
      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // POST /api/recurrences
    // -----------------------------
    if (request.method === "POST" && !recurrenceId) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      const missing = validateRequired(["frequency", "event_id"], body);
      if (missing)
        return jsonResponse(
          { error: `Champs requis: ${missing}` },
          400,
          getSecurityHeaders(),
        );

      if (!RECURRENCE_FREQUENCIES.includes(body.frequency))
        return jsonResponse(
          {
            error: `frequency invalide. Valeurs: ${RECURRENCE_FREQUENCIES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );

      // Validation de l'intervalle
      if (body.interval !== undefined) {
        const interval = Number(body.interval);
        if (!Number.isInteger(interval) || interval < 1) {
          return jsonResponse(
            { error: "interval doit être un entier >= 1" },
            400,
            getSecurityHeaders(),
          );
        }
      }

      // Validation des week_days pour récurrence weekly
      if (body.frequency === "weekly") {
        if (
          !body.week_days ||
          !Array.isArray(body.week_days) ||
          body.week_days.length === 0
        ) {
          return jsonResponse(
            { error: "week_days requis pour récurrence hebdomadaire" },
            400,
            getSecurityHeaders(),
          );
        }
        // Vérifier que tous les jours sont entre 1 et 7
        if (
          !body.week_days.every(
            (day) => Number.isInteger(day) && day >= 1 && day <= 7,
          )
        ) {
          return jsonResponse(
            {
              error:
                "week_days doit contenir des entiers entre 1 (lundi) et 7 (dimanche)",
            },
            400,
            getSecurityHeaders(),
          );
        }
      }

      // Validation des horaires
      if (!body.is_all_day) {
        const missingTime = validateRequired(["start_time", "end_time"], body);
        if (missingTime) {
          return jsonResponse(
            { error: `Horaires requis si is_all_day=false: ${missingTime}` },
            400,
            getSecurityHeaders(),
          );
        }
      }

      const insertData = {
        event_id: body.event_id,
        frequency: body.frequency,
        interval: body.interval ?? 1,
        week_days: body.frequency === "weekly" ? body.week_days : [],
        is_all_day: body.is_all_day ?? false,
        start_time: body.is_all_day ? null : body.start_time,
        end_time: body.is_all_day ? null : body.end_time,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        deleted_at: null,
      };

      // Créer la récurrence
      const { data: recurrence, error: recurrenceError } = await db
        .from("recurrences")
        .insert(insertData)
        .select()
        .single();

      if (recurrenceError)
        return handleDatabaseError(recurrenceError, "recurrences.create", env);

      return jsonResponse(recurrence, 201, getSecurityHeaders());
    }

    // -----------------------------
    // PUT /api/recurrences/:id
    // -----------------------------
    if (request.method === "PUT" && recurrenceId && !action) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps invalide" },
          400,
          getSecurityHeaders(),
        );

      const updateData = { updated_at: new Date().toISOString() };

      if (body.frequency) {
        if (!RECURRENCE_FREQUENCIES.includes(body.frequency))
          return jsonResponse(
            {
              error: `frequency invalide. Valeurs: ${RECURRENCE_FREQUENCIES.join(", ")}`,
            },
            400,
            getSecurityHeaders(),
          );
        updateData.frequency = body.frequency;
      }

      if (body.interval !== undefined) {
        const interval = Number(body.interval);
        if (!Number.isInteger(interval) || interval < 1)
          return jsonResponse(
            { error: "interval doit être un entier >= 1" },
            400,
            getSecurityHeaders(),
          );
        updateData.interval = interval;
      }

      if (body.week_days !== undefined) {
        if (!Array.isArray(body.week_days)) {
          return jsonResponse(
            { error: "week_days doit être un tableau" },
            400,
            getSecurityHeaders(),
          );
        }
        if (
          body.week_days.length > 0 &&
          !body.week_days.every(
            (day) => Number.isInteger(day) && day >= 1 && day <= 7,
          )
        ) {
          return jsonResponse(
            {
              error:
                "week_days doit contenir des entiers entre 1 (lundi) et 7 (dimanche)",
            },
            400,
            getSecurityHeaders(),
          );
        }
        updateData.week_days = body.week_days;
      }

      if (body.is_all_day !== undefined) {
        updateData.is_all_day = body.is_all_day;
        if (body.is_all_day) {
          updateData.start_time = null;
          updateData.end_time = null;
        }
      }

      if (body.start_time !== undefined) {
        updateData.start_time = body.start_time;
      }

      if (body.end_time !== undefined) {
        updateData.end_time = body.end_time;
      }

      // Mettre à jour la récurrence
      const { data, error } = await db
        .from("recurrences")
        .update(updateData)
        .eq("id", recurrenceId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "recurrences.update", env);

      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // -----------------------------
    // DELETE /api/recurrences/:id
    // -----------------------------
    if (request.method === "DELETE" && recurrenceId && !action) {
      const { data, error } = await db
        .from("recurrences")
        .delete()
        .eq("id", recurrenceId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "recurrences.delete", env);

      return jsonResponse(
        { message: "Récurrence supprimée", recurrence: data },
        200,
        getSecurityHeaders(),
      );
    }

    return jsonResponse(
      { error: "Route non trouvée" },
      404,
      getSecurityHeaders(),
    );
  } catch (err) {
    return handleUnexpectedError(err, "recurrences", env);
  }
}
