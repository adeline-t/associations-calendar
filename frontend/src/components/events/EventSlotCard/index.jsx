// components/forms/EventSlotCard/index.jsx
import { useMemo } from "react";
import { useEventSlotCreate } from "../../../hooks/useEventSlotCreate";
import { useEventSlotEdit } from "../../../hooks/useEventSlotEdit";
import { useEventSlotFetchData } from "../../../hooks/useEventSlotFetchData";
import { useEventSlotFormData } from "../../../hooks/useEventSlotFormData";
import { getEventTypeOptions } from "../../../utils";
import EventSlotLayout from "./EventSlotLayout";

export default function EventSlotForm({ event, slot, onSuccess, onCancel }) {
  /* 1. Data */
  const { data, loading } = useEventSlotFetchData(slot?.id);

  /* 2. Form state */
  const form = useEventSlotFormData(event, slot);

  /* 3. Actions */
  const { createEventSlot, submitting: submittingCreate } =
    useEventSlotCreate(onSuccess);

  const { updateEventSlot, submitting: submittingEdit } = useEventSlotEdit(
    event,
    slot,
    onSuccess,
  );
  console.log("formdata.part", form.formData.participants);
  /* 4. Derived data */
  const displayedParticipants = useMemo(() => {
    if (!data?.allUsers) return [];
    return form.formData.participants
      .map((p) => ({
        ...p,
        users: data.allUsers.find((u) => u.id === p.user_id),
      }))
      .sort((a, b) => {
        const nameA = a.users?.first_name || "";
        const nameB = b.users?.first_name || "";
        return nameA.localeCompare(nameB);
      });
  }, [data, form.formData.participants]);

  const availableUsers = useMemo(() => {
    if (!data?.allUsers) return [];
    const used = displayedParticipants.map((p) => p.user_id);
    return data.allUsers
      .filter((u) => !used.includes(u.id))
      .sort((a, b) => {
        const nameA = a.first_name || "";
        const nameB = b.first_name || "";
        return nameA.localeCompare(nameB);
      });
  }, [data, displayedParticipants]);

  const currentUserId = null; // TODO: récupérer l'ID de l'utilisateur connecté

  /* 5. Submit */
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      form.isEditing
        ? await updateEventSlot(
            form.formData,
            form.initialInstructorIds,
            form.initialParticipants,
          )
        : await createEventSlot(form.formData);
    } catch (err) {
      form.setErrors({ submit: err.message });
    }
  };

  return (
    <EventSlotLayout
      loading={loading}
      onCancel={onCancel}
      onSubmit={handleSubmit}
      data={data}
      form={form}
      submitting={submittingCreate || submittingEdit}
      eventTypeOptions={getEventTypeOptions()}
      displayedParticipants={displayedParticipants}
      availableUsers={availableUsers}
      currentUserId={currentUserId}
    />
  );
}
