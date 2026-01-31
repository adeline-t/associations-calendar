/**
 * Normalize HH:mm format
 */
export function normalizeTimeToHHMM(time) {
  if (!time) return "00:00";
  if (typeof time === "string") {
    const parts = time.split(":");
    if (parts.length >= 2)
      return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
  }
  return "00:00";
}

export function enrichSlot(slot) {
  if (!slot) return slot;
  return {
    ...slot,
    start_time: normalizeTimeToHHMM(slot.start_time),
    end_time: normalizeTimeToHHMM(slot.end_time),
  };
}
