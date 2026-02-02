import {
  checkRateLimit,
  getServiceRoleDatabase,
  getSecurityHeaders,
  handleDbError,
  jsonResponse,
  validateEmail,
  validatePhone,
  validateRequired,
} from "../db.js";

const VALID_USER_TYPES = [
  "member",
  "teacher",
  "board_member",
  "helper",
  "student",
];

/**
 * /api/users
 * Riders + instructors (user_type)
 */
export async function handleUsers(request, env, userId = null) {
  const db = getServiceRoleDatabase(env);
  const url = new URL(request.url);
  const pathParts = url.pathname.split("/").filter(Boolean);
  const clientIP = request.headers.get("CF-Connecting-IP") || "unknown";

  // Rate limit
  if (!checkRateLimit(clientIP, 60, 60000)) {
    return jsonResponse(
      { error: "Trop de requêtes" },
      429,
      getSecurityHeaders(),
    );
  }

  if (request.method === "OPTIONS") {
    return jsonResponse({}, 204, getSecurityHeaders());
  }

  try {
    // --------------------------------------------------
    // GET /api/users (with optional ?user_type=xxx filter)
    // --------------------------------------------------
    if (request.method === "GET" && !userId) {
      const userType = url.searchParams.get("user_type");

      let query = db
        .from("users")
        .select("*")
        .is("deleted_at", null)
        .order("last_name");

      // Apply filter if user_type is provided
      if (userType) {
        if (!VALID_USER_TYPES.includes(userType)) {
          return jsonResponse(
            {
              error: `user_type invalide. Valeurs: ${VALID_USER_TYPES.join(", ")}`,
            },
            400,
            getSecurityHeaders(),
          );
        }
        query = query.eq("user_type", userType);
      }

      const { data: users, error } = await query;

      console.log("Request User on", userType, users);
      if (error) return handleDbError(error);

      return jsonResponse(users ?? [], 200, getSecurityHeaders());
    }

    // --------------------------------------------------
    // GET /api/users
    // --------------------------------------------------
    if (request.method === "GET" && !userId) {
      const { data: users, error } = await db
        .from("users")
        .select("*")
        .is("deleted_at", null)
        .order("last_name");

      if (error) return handleDbError(error);

      return jsonResponse(users, 200, getSecurityHeaders());
    }

    // --------------------------------------------------
    // GET /api/users/:id
    // --------------------------------------------------
    if (request.method === "GET" && userId) {
      const id = Number(userId);
      if (!Number.isInteger(id)) {
        return jsonResponse(
          { error: "ID invalide" },
          400,
          getSecurityHeaders(),
        );
      }

      const { data, error } = await db
        .from("users")
        .select("*")
        .eq("id", id)
        .single();

      if (error) return handleDbError(error);

      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // --------------------------------------------------
    // POST /api/users
    // --------------------------------------------------
    if (request.method === "POST" && !userId) {
      const body = await request.json().catch(() => null);
      if (!body)
        return jsonResponse(
          { error: "Corps de requête invalide" },
          400,
          getSecurityHeaders(),
        );

      const missing = validateRequired(
        ["first_name", "last_name", "user_type"],
        body,
      );
      if (missing)
        return jsonResponse(
          { error: `Champs requis: ${missing}` },
          400,
          getSecurityHeaders(),
        );

      if (!VALID_USER_TYPES.includes(body.user_type))
        return jsonResponse(
          {
            error: `user_type invalide. Valeurs: ${VALID_USER_TYPES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );

      if (body.email && !validateEmail(body.email))
        return jsonResponse(
          { error: "Format d'email invalide" },
          400,
          getSecurityHeaders(),
        );

      if (body.phone && !validatePhone(body.phone))
        return jsonResponse(
          { error: "Format de téléphone invalide" },
          400,
          getSecurityHeaders(),
        );

      const insertData = {
        first_name: body.first_name.trim(),
        last_name: body.last_name.trim(),
        user_type: body.user_type,
        phone: body.phone || null,
        email: body.email?.toLowerCase() || null,
        activity_start_date:
          body.activity_start_date || new Date().toISOString().split("T")[0],
        activity_end_date: body.activity_end_date || null,
      };

      const { data, error } = await db
        .from("users")
        .insert(insertData)
        .select()
        .single();
      if (error) return handleDbError(error);

      return jsonResponse(data, 201, getSecurityHeaders());
    }

    // --------------------------------------------------
    // PUT /api/users/:id
    // --------------------------------------------------
    if (request.method === "PUT" && userId) {
      const id = Number(userId);
      const body = await request.json().catch(() => null);

      if (!Number.isInteger(id) || !body)
        return jsonResponse(
          { error: "ID ou corps de requête invalide" },
          400,
          getSecurityHeaders(),
        );

      if (body.user_type && !VALID_USER_TYPES.includes(body.user_type))
        return jsonResponse(
          {
            error: `user_type invalide. Valeurs: ${VALID_USER_TYPES.join(", ")}`,
          },
          400,
          getSecurityHeaders(),
        );

      if (body.email && !validateEmail(body.email))
        return jsonResponse(
          { error: "Format d'email invalide" },
          400,
          getSecurityHeaders(),
        );

      if (body.phone && !validatePhone(body.phone))
        return jsonResponse(
          { error: "Format de téléphone invalide" },
          400,
          getSecurityHeaders(),
        );

      const updateData = {};
      [
        "first_name",
        "last_name",
        "user_type",
        "phone",
        "email",
        "activity_start_date",
        "activity_end_date",
      ].forEach((field) => {
        if (body[field] !== undefined) updateData[field] = body[field];
      });

      const { data, error } = await db
        .from("users")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) return handleDbError(error);

      return jsonResponse(data, 200, getSecurityHeaders());
    }

    // --------------------------------------------------
    // DELETE /api/users/:id (soft delete)
    // --------------------------------------------------
    if (request.method === "DELETE" && userId) {
      const id = Number(userId);
      if (!Number.isInteger(id))
        return jsonResponse(
          { error: "ID invalide" },
          400,
          getSecurityHeaders(),
        );

      const { error } = await db
        .from("users")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", id);

      if (error) return handleDbError(error);

      return jsonResponse(
        { message: "Utilisateur supprimé" },
        200,
        getSecurityHeaders(),
      );
    }

    return jsonResponse(
      { error: "Route non trouvée" },
      404,
      getSecurityHeaders(),
    );
  } catch (error) {
    console.error("Unexpected error in handleUsers:", error);
    return jsonResponse(
      { error: "Erreur serveur interne" },
      500,
      getSecurityHeaders(),
    );
  }
}
