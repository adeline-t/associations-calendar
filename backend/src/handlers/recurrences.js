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
    // GET /api/recurrences
    // -----------------------------
    if (request.method === "GET" && !recurrenceId) {
      const { data, error } = await db
        .from("recurrences")
        .select(
          `
          *,
          recurrence_participants(
            id,
            user_id,
            users(id, first_name, last_name, user_type)
          )
        `,
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) return handleDatabaseError(error, "recurrences.list", env);
      return jsonResponse(data || [], 200, getSecurityHeaders());
    }

    // -----------------------------
    // GET /api/recurrences/:id
    // -----------------------------
    if (request.method === "GET" && recurrenceId && !action) {
      const { data, error } = await db
        .from("recurrences")
        .select(
          `
          *,
          recurrence_participants(
            id,
            user_id,
            users(id, first_name, last_name, user_type)
          )
        `,
        )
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

      const missing = validateRequired(["frequency"], body);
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

      const insertData = {
        frequency: body.frequency,
        interval: body.interval ?? 1,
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

      // Ajouter les participants si fournis
      if (body.participant_ids && Array.isArray(body.participant_ids)) {
        const participantsToAdd = body.participant_ids
          .filter((userId) => Number.isInteger(userId))
          .map((userId) => ({
            recurrence_id: recurrence.id,
            user_id: userId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }));

        if (participantsToAdd.length > 0) {
          const { error: participantsError } = await db
            .from("recurrence_participants")
            .insert(participantsToAdd);

          if (participantsError)
            console.error(
              "Error adding participants:",
              participantsError.message,
            );
        }
      }

      // Récupérer la récurrence avec ses participants
      const { data: fullRecurrence, error: fullError } = await db
        .from("recurrences")
        .select(
          `
          *,
          recurrence_participants(
            id,
            user_id,
            users(id, first_name, last_name, user_type)
          )
        `,
        )
        .eq("id", recurrence.id)
        .single();

      if (fullError)
        return handleDatabaseError(fullError, "recurrences.get", env);

      return jsonResponse(fullRecurrence, 201, getSecurityHeaders());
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

      // Mettre à jour la récurrence
      const { data, error } = await db
        .from("recurrences")
        .update(updateData)
        .eq("id", recurrenceId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "recurrences.update", env);

      // Gérer la mise à jour des participants si fournie
      if (body.participant_ids && Array.isArray(body.participant_ids)) {
        // Supprimer tous les participants existants
        await db
          .from("recurrence_participants")
          .delete()
          .eq("recurrence_id", recurrenceId);

        // Ajouter les nouveaux participants
        const participantsToAdd = body.participant_ids
          .filter((userId) => Number.isInteger(userId))
          .map((userId) => ({
            recurrence_id: recurrenceId,
            user_id: userId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }));

        if (participantsToAdd.length > 0) {
          const { error: participantsError } = await db
            .from("recurrence_participants")
            .insert(participantsToAdd);

          if (participantsError)
            console.error(
              "Error updating participants:",
              participantsError.message,
            );
        }
      }

      // Récupérer la récurrence avec ses participants
      const { data: fullRecurrence, error: fullError } = await db
        .from("recurrences")
        .select(
          `
          *,
          recurrence_participants(
            id,
            user_id,
            users(id, first_name, last_name, user_type)
          )
        `,
        )
        .eq("id", recurrenceId)
        .single();

      if (fullError)
        return handleDatabaseError(fullError, "recurrences.get", env);

      return jsonResponse(fullRecurrence, 200, getSecurityHeaders());
    }

    // -----------------------------
    // DELETE /api/recurrences/:id
    // -----------------------------
    if (request.method === "DELETE" && recurrenceId && !action) {
      const { data, error } = await db
        .from("recurrences")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", recurrenceId)
        .is("deleted_at", null)
        .select()
        .single();

      if (error) return handleDatabaseError(error, "recurrences.delete", env);

      // Les participants seront supprimés en cascade (ON DELETE CASCADE)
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
