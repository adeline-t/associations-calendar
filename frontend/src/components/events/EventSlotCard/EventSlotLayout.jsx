// components/forms/EventSlotCard/EventSlotCardLayout.jsx
import { Icons } from "../../../utils/icons";
import ParticipantsCard from "./ParticipantsCard";
import AvailableUsersCard from "./AvailableUsersCard";
import EventSlotDetailCard from "./EventSlotDetailCard";
import RecurrenceCard from "./RecurrenceCard";

export default function EventSlotLayout({
  loading,
  onCancel,
  onSubmit,
  form,
  submitting,
  eventTypeOptions,
  data,
  displayedParticipants,
  availableUsers,
  currentUserId,
  recurrence,
  onRecurrenceChange,
  onDeleteRecurrence,
  recurrenceError,
}) {
  if (loading) {
    return <div className="modal-overlay">Chargement…</div>;
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal modal--xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>
            <Icons.Calendar />
            {form.isEditing ? "Modifier l'événement" : "Créer un événement"}
          </h2>
          <button className="btn btn-icon-modern" onClick={onCancel}>
            <Icons.X />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          <form onSubmit={onSubmit}>
            {/* SIDEBAR FORM */}
            <div className="modal-card-grid">
              <div className="modal-card-sidebar">
                <EventSlotDetailCard
                  formData={form.formData}
                  errors={form.errors}
                  handleChange={form.handleChange}
                  toggleInstructor={form.toggleInstructor}
                  instructors={data.teachers}
                  eventTypeOptions={eventTypeOptions}
                />

                <RecurrenceCard
                  recurrence={recurrence}
                  onChange={onRecurrenceChange}
                  onDelete={onDeleteRecurrence}
                  saveError={recurrenceError}
                />
              </div>

              <div className="modal-card-main">
                {/* MAIN */}
                <ParticipantsCard
                  participants={displayedParticipants}
                  currentUserId={currentUserId}
                  onStatusChange={form.updateParticipantStatus}
                  onRemove={form.toggleParticipant}
                />

                <AvailableUsersCard
                  users={availableUsers}
                  onAddUser={form.toggleParticipant}
                />
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Annuler
          </button>
          <button
            className="btn btn-primary"
            disabled={submitting}
            onClick={onSubmit}
          >
            <Icons.Save /> Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}
