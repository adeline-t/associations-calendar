import { useMemo, useState } from "react";
import {
  DAY_LABELS,
  MONTH_LABELS,
  getDaysOfMonth,
  toDateStr,
} from "../../utils";
import NavControls from "./NavControls";
import SlotCard from "./SlotCard";

const EVENT_TYPE_COLORS = {
  private_lesson: "#4ad975",
  grouped_lesson: "#4a90d9",
  special: "#e8a838",
  competition: "#e74c3c",
  blocked: "#9a9ab0",
};

function getSlotColor(slot) {
  return EVENT_TYPE_COLORS[slot.event?.event_type] || "#9a9ab0";
}

export default function MonthView({ slots = [], currentDate, setCurrentDate }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const currentDt = new Date(currentDate);
  const year = currentDt.getFullYear();
  const month = currentDt.getMonth();

  const days = getDaysOfMonth(year, month);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const goMonth = (dir) => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + dir);
    d.setDate(1);
    setCurrentDate(d);
    setSelectedDay(null);
  };

  const selectedDateStr = selectedDay ? toDateStr(selectedDay) : null;

  const selectedSlots = useMemo(() => {
    if (!selectedDateStr) return [];
    return slots
      .filter((s) => s.slot_date === selectedDateStr)
      .sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));
  }, [slots, selectedDateStr]);

  return (
    <div className="month-view">
      {/* Navigation */}
      <div className="month-nav">
        <NavControls
          label={`${MONTH_LABELS[month]} ${year}`}
          onPrev={() => goMonth(-1)}
          onNext={() => goMonth(1)}
        />
      </div>

      {/* Day labels */}
      <div className="month-day-labels">
        {DAY_LABELS.map((d) => (
          <div key={d} className="month-day-label">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="month-grid">
        {days.map((day, i) => {
          const dateStr = toDateStr(day);
          const daySlots = slots.filter((s) => s.slot_date === dateStr);

          const isToday = day.getTime() === today.getTime();
          const isCurrentMonth = day.getMonth() === month;
          const isSelected = selectedDateStr === dateStr;

          return (
            <div
              key={i}
              className={[
                "month-day",
                isToday && "today",
                isSelected && "selected",
                !isCurrentMonth && "outside",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => isCurrentMonth && setSelectedDay(day)}
            >
              <div className="month-day-number">{day.getDate()}</div>

              <div className="month-day-slots">
                {daySlots.slice(0, 2).map((slot) => (
                  <div
                    key={slot.id}
                    className="month-slot-bar"
                    style={{ background: getSlotColor(slot) }}
                  />
                ))}

                {daySlots.length > 2 && (
                  <div className="month-slot-more">+{daySlots.length - 2}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      <div className="month-detail">
        {selectedDay ? (
          <div>
            <div className="calendar-header">
              <div>
                <h1 className="calendar-title">
                  {DAY_LABELS[
                    selectedDay.getDay() === 0 ? 6 : selectedDay.getDay() - 1
                  ].toLowerCase()}{" "}
                  {selectedDay.getDate()} {MONTH_LABELS[selectedDay.getMonth()]}{" "}
                  {selectedDay.getFullYear()}
                </h1>
                <p className="calendar-subtitle">
                  {selectedSlots.length} créneau
                  {selectedSlots.length !== 1 ? "x" : ""}
                </p>
              </div>

              <button
                className="month-detail-close"
                onClick={() => setSelectedDay(null)}
              >
                ×
              </button>
            </div>

            <div className="month-detail-body">
              {selectedSlots.length > 0 ? (
                selectedSlots.map((slot) => (
                  <SlotCard key={slot.id} slot={slot} />
                ))
              ) : (
                <div className="month-detail-empty">Aucun créneau ce jour</div>
              )}
            </div>
          </div>
        ) : (
          <div className="month-detail-placeholder">
            <div className="month-detail-icon">📅</div>
            <div className="month-detail-hint">
              Sélectionnez un jour pour voir les créneaux
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
