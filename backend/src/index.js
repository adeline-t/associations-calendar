import { runRecurrenceCron } from "./crons/cronReccurence.js";
import { getSecurityHeaders, jsonResponse } from "./db.js";

// Users
import { handleUsers } from "./handlers/users.js";

// Calendar
import { handlePlanningSlots } from "./handlers/slots.js";
import { handleEvents } from "./handlers/events.js";
import { handleEventParticipants } from "./handlers/participants.js";
import { handleRecurrences } from "./handlers/recurrences.js";
import { handleEventInstructors } from "./handlers/instructors.js";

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

      // Week view
      if (path.startsWith("/api/calendar/week")) {
        return handleCalendarWeek(request, env);
      }

      // Slots
      if (path === "/api/calendar/slots/scheduled") {
        return handlePlanningSlots(request, env, null);
      }

      if (path.match(/^\/api\/calendar\/slots\/\d+\/cancel$/)) {
        const slotId = path.split("/")[4];
        return handlePlanningSlots(request, env, slotId);
      }

      if (path.match(/^\/api\/calendar\/slots\/\d+\/full-details$/)) {
        const slotId = path.split("/")[4];
        return handlePlanningSlots(request, env, slotId);
      }

      if (path.startsWith("/api/calendar/slots")) {
        return handlePlanningSlots(request, env, path.split("/")[4]);
      }

      // Events
      if (path.startsWith("/api/calendar/events")) {
        return handleEvents(request, env, path.split("/")[4]);
      }

      // Participants
      if (path.startsWith("/api/calendar/participants")) {
        return handleEventParticipants(request, env, path.split("/")[4]);
      }

      // Recurrences
      if (path.startsWith("/api/calendar/recurrences")) {
        return handleRecurrences(request, env, path.split("/")[4]);
      }

      // Instructors
      if (path.startsWith("/api/calendar/instructors")) {
        return handleEventInstructors(request, env, path.split("/")[4]);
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
