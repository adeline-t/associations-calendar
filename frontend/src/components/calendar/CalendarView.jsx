import { useState, useEffect } from "react";
import { format } from "date-fns";
import { getTodayISO, Icons } from "../../utils";
import { useCalendarSlots } from "../../hooks/useCalendarSlots";
import { getCalendarRange } from "../../utils/formatters";

import MonthView from "./MonthView";
import WeekView from "./WeekView";
import TimelineView from "./TimelineView";
import ViewSelector from "./ViewSelector";
import EventSlotForm from "../events/EventSlotForm";
import Modal from "../common/Modal";

export default function CalendarView() {
  const [view, setView] = useState("timeline");
  const [currentDate, setCurrentDate] = useState(getTodayISO());
  const [isEventSlotFormOpen, setIsEventSlotFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [editingSlot, setEditingSlot] = useState(null);

  const { slots, refetchSlots } = useCalendarSlots();

  useEffect(() => {
    const { from, to } = getCalendarRange(view, currentDate);
    refetchSlots(format(from, "yyyy-MM-dd"), format(to, "yyyy-MM-dd"));
  }, [view, currentDate, refetchSlots]);

  const handleFormSuccess = async () => {
    setIsEventSlotFormOpen(false);
    setEditingEvent(null);
    setEditingSlot(null);

    const { from, to } = getCalendarRange(view, currentDate);
    await refetchSlots(format(from, "yyyy-MM-dd"), format(to, "yyyy-MM-dd"));
  };

  const handleFormCancel = () => {
    setIsEventSlotFormOpen(false);
    setEditingEvent(null);
    setEditingSlot(null);
  };

  const handleCardClick = (slot) => {
    setEditingEvent(slot.event);
    setEditingSlot(slot);
    setIsEventSlotFormOpen(true);
  };

  const handleRegisterClick = (slot) => {};

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <div className="calendar-title">
          <h1>Calendrier</h1>
          <p>Événements et inscriptions</p>
        </div>

        <div className="calendar-actions">
          <ViewSelector active={view} onChange={setView} />
          <button
            className="btn btn-primary"
            onClick={() => setIsEventSlotFormOpen(true)}
          >
            <Icons.Add /> Créer un événement
          </button>
        </div>
      </div>

      <div className="calendar-content">
        {view === "timeline" && (
          <TimelineView
            slots={slots}
            onCardClick={handleCardClick}
            onRegisterClick={handleRegisterClick}
          />
        )}
        {view === "week" && (
          <WeekView
            slots={slots}
            currentDate={currentDate}
            setCurrentDate={setCurrentDate}
            onCardClick={handleCardClick}
            onRegisterClick={handleRegisterClick}
          />
        )}
        {view === "month" && (
          <MonthView
            slots={slots}
            currentDate={currentDate}
            setCurrentDate={setCurrentDate}
            onCardClick={handleCardClick}
            onRegisterClick={handleRegisterClick}
          />
        )}
      </div>

      {isEventSlotFormOpen && (
        <Modal isOpen onClose={handleFormCancel}>
          <EventSlotForm
            event={editingEvent}
            slot={editingSlot}
            onCancel={handleFormCancel}
            onSuccess={handleFormSuccess}
          />
        </Modal>
      )}
    </div>
  );
}
