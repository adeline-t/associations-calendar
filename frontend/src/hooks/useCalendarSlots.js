import { useState, useCallback } from "react";
import { calendarService } from "../services/calendarService";

/**
 * slots = [
 *   {
 *     id,             // SLOT ID
 *     slot_date,
 *     start_time,
 *     end_time,
 *     is_all_day,
 *     slot_status,
 *     event: { id, name, event_type },
 *     participants: [],
 *     instructors: [],
 *     _optimistic?: boolean,
 *     _status?: "pending" | "confirmed" | "conflict"
 *   }
 * ]
 */
export function useCalendarSlots() {
  const [slots, setSlots] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  /* ============================
     FETCH SERVER
     ============================ */
  const refetchSlots = useCallback(async (from, to) => {
    setIsSyncing(true);
    try {
      const data = await calendarService.getCalendarView(from, to);
      setSlots(data); // data is slot-normalized
    } finally {
      setIsSyncing(false);
    }
  }, []);

  /* ============================
     OPTIMISTIC ADD
     ============================ */
  const addOptimisticSlot = useCallback(({ slot, event }) => {
    const tempId = `tmp-${crypto.randomUUID()}`;
    const optimisticSlot = {
      id: tempId,
      slot_date: slot.slot_date,
      start_time: slot.start_time,
      end_time: slot.end_time,
      is_all_day: slot.is_all_day ?? false,
      slot_status: slot.slot_status ?? "scheduled",
      event: event ?? null,
      participants: slot.participants ?? [],
      instructors: slot.instructors ?? [],
      _optimistic: true,
      _status: "pending",
    };

    setSlots((prev) => [...prev, optimisticSlot]);
    return tempId;
  }, []);

  /* ============================
     CONFIRMATION
     ============================ */
  const confirmSlot = useCallback((tempId, confirmedSlot) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === tempId
          ? { ...confirmedSlot, _optimistic: false, _status: "confirmed" }
          : s,
      ),
    );
  }, []);

  /* ============================
     CONFLICT / ROLLBACK
     ============================ */
  const markSlotConflict = useCallback((tempId, message) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === tempId ? { ...s, _status: "conflict", _error: message } : s,
      ),
    );
  }, []);

  const rollbackSlot = useCallback((tempId) => {
    setSlots((prev) => prev.filter((s) => s.id !== tempId));
  }, []);

  return {
    slots,
    isSyncing,
    refetchSlots,
    addOptimisticSlot,
    confirmSlot,
    markSlotConflict,
    rollbackSlot,
  };
}
