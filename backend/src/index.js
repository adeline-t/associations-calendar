import { runRecurrenceCron } from "./crons/cronReccurence.js";
import { getSecurityHeaders, jsonResponse } from "./db.js";

// Users
import { handleUsers } from "./handlers/users.js";

// Calendar
import { handlePlanningSlots } from "./handlers/slots.js";
import { handleEvents } from "./handlers/events.js";
import { handleslotParticipants } from "./handlers/participants.js";
import { handleRecurrences } from "./handlers/recurrences.js";
import { handleslotInstructors } from "./handlers/instructors.js";
import { handleCalendarView } from "./handlers/calendar.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    console.log(`${method} ${path} - ${new Date().toISOString()}`);

    // -----------------------
    // CORS preflight
    // -----------------------
    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Max-Age": "86400",
          ...getSecurityHeaders(),
        },
      });
    }

    try {
      // -----------------------
      // Users routes
      // -----------------------
      if (path.startsWith("/api/users")) {
        return handleUsers(request, env, path.split("/")[3]);
      }

      // -----------------------
      // Calendar routes
      // -----------------------

      // Calendar routes
      if (path.startsWith("/api/calendar")) {
        return handleCalendarView(request, env);
      }

      // Slots CRUD & actions
      if (path.startsWith("/api/slots")) {
        const parts = path.split("/"); // ex: ["", "api", "calendar", "slots", "123", "cancel"]
        const slotId = parts[4];
        const action = parts[5]; // "cancel" ou "full-details" etc.

        if (slotId && action === "cancel") {
          return handlePlanningSlots(request, env, slotId);
        }

        if (slotId && action === "full-details") {
          return handlePlanningSlots(request, env, slotId);
        }

        return handlePlanningSlots(request, env, slotId || null);
      }

      // Events
      if (path.startsWith("/api/events")) {
        return handleEvents(request, env, path.split("/")[4]);
      }

      // Participants
      if (path.startsWith("/api/participants")) {
        return handleslotParticipants(request, env, path.split("/")[4]);
      }

      // Recurrences
      if (path.startsWith("/api/recurrences")) {
        return handleRecurrences(request, env, path.split("/")[4]);
      }

      // Instructors
      if (path.startsWith("/api/instructors")) {
        return handleslotInstructors(request, env, path.split("/")[4]);
      }

      // -----------------------
      // Health check
      // -----------------------
      if (["/api", "/api/", "/api/health"].includes(path)) {
        return jsonResponse(
          {
            status: "ok",
            message: "API opérationnelle",
            version: "2.0.0",
            timestamp: new Date().toISOString(),
            environment: env.ENVIRONMENT || "unknown",
          },
          200,
        );
      }

      // -----------------------
      // 404
      // -----------------------
      return jsonResponse(
        {
          error: "Route non trouvée",
        },
        404,
      );
    } catch (error) {
      console.error("Unhandled error:", error);
      return jsonResponse(
        {
          error: "Erreur serveur interne",
          message: error.message,
          timestamp: new Date().toISOString(),
        },
        500,
      );
    }
  },

  // -----------------------
  // Cron tasks
  // -----------------------
  async scheduled(event, env, ctx) {
    console.log(`[${new Date().toISOString()}] Cron triggered: ${event.cron}`);

    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing Supabase credentials");
    }

    try {
      await Promise.all([runRecurrenceCron(env)]);

      console.log("All cron tasks completed successfully");
    } catch (error) {
      console.error("Cron execution failed:", error);
      throw error;
    }
  },
};
