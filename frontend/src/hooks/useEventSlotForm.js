import { useEffect, useState, useMemo } from "react";
import { EVENT_TYPES, getTodayISO, SLOT_STATUSES } from "../utils";
import { validateEventForm } from "../utils/validators.js";
import { managementService } from "../services/managementService.js";

/**
 * Custom hook pour gérer le formulaire d'un event + son slot
 * @param {Object} event  - Event à éditer (optionnel)
 * @param {Object} slot   - Slot à éditer (optionnel)
 * @param {Function} onCancel - Callback annulation
 */
export function useEventSlotForm(event, slot, onCancel, onSuccess) {
  const initialFormData = useMemo(
    () => ({
      name: "Entrainement",
      event_type: EVENT_TYPES.GROUPED_LESSON,
      slot_date: getTodayISO(),
      start_time: "19:00",
      end_time: "22:00",
      is_all_day: false,
    }),
    [],
  );

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const isEditing = !!(event && slot);

  useEffect(() => {
    if (isEditing) {
      setFormData({
        name: event.name || "Entrainement",
        event_type: event.event_type || EVENT_TYPES.GROUPED_LESSON,
        slot_date: slot.slot_date || getTodayISO(),
        start_time: slot.start_time || "19:00",
        end_time: slot.end_time || "22:00",
        is_all_day: slot.is_all_day || false,
      });
    } else {
      resetForm();
    }
  }, [event, slot]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;

    setFormData((prev) => {
      const updated = { ...prev, [name]: newValue };
      if (name === "is_all_day" && checked) {
        updated.start_time = "";
        updated.end_time = "";
      }
      return updated;
    });

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const { isValid, errors: validationErrors } = validateEventForm(formData);
    if (!isValid) {
      setErrors(validationErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async (e) => {
    console.log("handleSubmit");
    e.preventDefault();
    setErrors({});

    const eventPayload = {
      name: formData.name,
      event_type: formData.event_type,
    };
    const slotPayload = {
      slot_date: formData.slot_date,
      start_time: formData.is_all_day ? null : formData.start_time,
      end_time: formData.is_all_day ? null : formData.end_time,
      is_all_day: formData.is_all_day,
      slot_status: SLOT_STATUSES.SCHEDULED,
    };

    try {
      setSubmitting(true);

      console.log("handleSubmit 2");
      if (isEditing) {
        // EDIT — parallèle, les deux existent déjà, pas de dépendance
        await Promise.all([
          managementService.updateEvent(event.id, eventPayload),
          managementService.updateSlot(slot.id, slotPayload),
        ]);
      } else {
        // CREATE — séquentiel, le slot a besoin de l'event_id
        const createdEvent = await managementService.createEvent(eventPayload);
        await managementService.createSlot({
          ...slotPayload,
          event_id: createdEvent.id,
        });
      }

      console.log("handleSubmit 3");
      onSuccess();
    } catch (err) {
      setErrors({
        submit: err.message || "Erreur lors de l'enregistrement",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setErrors({});
    if (onCancel) onCancel();
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setErrors({});
  };

  return {
    formData,
    errors,
    submitting,
    handleChange,
    handleSubmit,
    handleCancel,
    validateForm,
    resetForm,
    setErrors,
    setFormData,
  };
}
