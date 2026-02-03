import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Icons } from "../../../utils/icons";
import { WEEK_DAYS } from "../../../utils";
import "../../../styles/feature/recurrences.css";

const FREQUENCY_OPTIONS = [
  { value: "daily", label: "Quotidien" },
  { value: "weekly", label: "Hebdomadaire" },
  { value: "monthly", label: "Mensuel" },
];

export default function RecurrenceCard({
  recurrence,
  onChange,
  onDelete,
  saveError,
}) {
  const [formData, setFormData] = useState({
    frequency: recurrence?.frequency || "weekly",
    interval: recurrence?.interval || 1,
    week_days: recurrence?.week_days || [],
  });

  useEffect(() => {
    if (recurrence) {
      setFormData({
        frequency: recurrence.frequency || "weekly",
        interval: recurrence.interval || 1,
        week_days: recurrence.week_days || [],
      });
    }
  }, [recurrence]);

  const handleChange = (field, value) => {
    const updatedData = { ...formData, [field]: value };
    setFormData(updatedData);
    onChange?.(updatedData);
  };

  const toggleWeekDay = (dayIndex) => {
    setFormData((prev) => {
      const weekDays = prev.week_days || [];
      const updatedWeekDays = weekDays.includes(dayIndex)
        ? weekDays.filter((d) => d !== dayIndex)
        : [...weekDays, dayIndex].sort((a, b) => a - b);

      const updatedData = { ...prev, week_days: updatedWeekDays };
      onChange?.(updatedData);
      return updatedData;
    });
  };

  const handleStartEditing = () => {
    const initialData = {
      frequency: "weekly",
      interval: 1,
      week_days: [],
    };
    setFormData(initialData);
    onChange?.(initialData);
  };

  const handleCancel = () => {
    onChange?.(null);
  };

  const handleDelete = async () => {
    if (recurrence?.id) {
      await onDelete(recurrence.id);
    } else if (recurrence) {
      onChange?.(null);
    }
  };

  // Vue : Pas de récurrence
  if (!recurrence) {
    return (
      <div className="info-card">
        <div className="info-card-header">
          <h3>Récurrence</h3>
          <button
            className="btn btn-icon-modern card-header-btn"
            onClick={handleStartEditing}
          >
            <Icons.Add />
          </button>
        </div>
        <div className="info-card-body">
          <p className="text-muted">Aucune récurrence définie</p>
        </div>
      </div>
    );
  }

  // Vue : Formulaire d'édition/création
  return (
    <div className="info-card">
      <div className="info-card-header">
        <div className="info-card-title">
          <h3>{recurrence.isPending ? "Nouvelle récurrence" : "Récurrence"}</h3>
        </div>
        <div className="header-actions-group">
          <button
            type="button"
            className="btn btn-icon-modern card-header-btn"
            onClick={handleDelete}
            title="Supprimer"
          >
            <Icons.Delete />
          </button>
          {recurrence.isPending && (
            <button
              type="button"
              className="btn btn-icon-modern card-header-btn"
              onClick={handleCancel}
              title="Annuler"
            >
              <Icons.Cancel />
            </button>
          )}
        </div>
      </div>
      <div className="info-card-body">
        <div className="entity-form">
          {/* Erreurs globales */}
          {saveError && (
            <div className="alert alert-error">
              <Icons.Warning />
              <span>{saveError}</span>
            </div>
          )}

          {/* Fréquence */}
          <div className="form-section">
            <div className="form-group">
              <label htmlFor="frequency">
                Type de récurrence <span className="required">*</span>
              </label>
              <select
                id="frequency"
                className="form-select"
                value={formData.frequency}
                onChange={(e) => handleChange("frequency", e.target.value)}
              >
                {FREQUENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Jours de la semaine (si hebdomadaire) */}
            {formData.frequency === "weekly" && (
              <div className="form-group">
                <label>
                  Jours de la semaine <span className="required">*</span>
                </label>
                <div className="days-selector-grid">
                  {WEEK_DAYS.map((dayLabel, index) => {
                    const dayIndex = index + 1; // 1=Lun, 2=Mar, ..., 7=Dim
                    const selected = formData.week_days.includes(dayIndex);
                    return (
                      <button
                        key={dayIndex}
                        type="button"
                        className={`day-button ${selected ? "selected" : ""}`}
                        onClick={() => toggleWeekDay(dayIndex)}
                      >
                        {dayLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

RecurrenceCard.propTypes = {
  recurrence: PropTypes.object,
  onChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  saveError: PropTypes.string,
};
