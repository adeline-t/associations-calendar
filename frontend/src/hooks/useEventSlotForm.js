import { useEffect, useState, useMemo } from "react";
import { EVENT_TYPES, getTodayISO, SLOT_STATUSES } from "../utils";
import { validateEventForm } from "../utils/validators.js";
import { managementService } from "../services/managementService.js";
import { userService } from "../services/userService.js";

export function useEventSlotForm(event, slot, onCancel, onSuccess) {
  const initialFormData = useMemo(
    () => ({
      name: "Entrainement",
      event_type: EVENT_TYPES.GROUPED_LESSON,
      slot_date: getTodayISO(),
      start_time: "19:00",
      end_time: "22:00",
      is_all_day: false,
      instructor_ids: [], // ← nouveau
    }),
    [],
  );

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const isEditing = !!(event && slot);

  // Charger la liste des enseignants
  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const data = await userService.getTeachers();
        console.log("data", data);
        setTeachers(data);
      } catch (err) {
        console.error("Erreur lors du chargement des enseignants", err);

        setErrors({
          fetch: err.message || "Erreur lors du chargement des données",
        });
      }
    };

    fetchTeachers();
  }, []);

  // Initialiser le formulaire si édition
  useEffect(() => {
    if (isEditing) {
      setFormData({
        name: event.name || "Entrainement",
        event_type: event.event_type || EVENT_TYPES.GROUPED_LESSON,
        slot_date: slot.slot_date || getTodayISO(),
        start_time: slot.start_time || "19:00",
        end_time: slot.end_time || "22:00",
        is_all_day: slot.is_all_day || false,
        instructor_ids: slot.instructors?.map((i) => i.id) || [],
      });
    } else {
      resetForm();
    }
  }, [event, slot]);

  // Toggle instructeur
  const toggleInstructor = (id) => {
    setFormData((prev) => {
      const isSelected = prev.instructor_ids.includes(id);
      const instructor_ids = isSelected
        ? prev.instructor_ids.filter((i) => i !== id)
        : [...prev.instructor_ids, id];
      return { ...prev, instructor_ids };
    });
  };

  // Gestion des champs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue = type === "checkbox" ? checked : value;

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

      if (isEditing) {
        await Promise.all([
          managementService.updateEvent(event.id, eventPayload),
          managementService.updateSlot(slot.id, slotPayload),
        ]);
      } else {
        const createdEvent = await managementService.createEvent(eventPayload);
        const createdSlot = await managementService.createSlot({
          ...slotPayload,
          event_id: createdEvent.id,
        });
        await managementService.assignInstructors(
          createdSlot.id,
          formData.instructor_ids,
        );
      }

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
    teachers, // liste des enseignants
    toggleInstructor, // fonction pour les boutons
  };
}
