// hooks/useUserSelection.js
import { useState, useCallback, useEffect } from "react";
import { userService } from "../services/userService.js";

export function useUserSelection(excludeUserIds = []) {
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const users = await userService.getAll();
        setAllUsers(users);
      } catch (err) {
        console.error("Erreur chargement utilisateurs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const toggleUser = useCallback((userId) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedUserIds([]);
  }, []);

  const selectAll = useCallback(() => {
    const selectableIds = availableUsers.map((u) => u.id);
    setSelectedUserIds(selectableIds);
  }, [allUsers, excludeUserIds]);

  // Filtrer les utilisateurs disponibles
  const availableUsers = allUsers.filter(
    (user) => !excludeUserIds.includes(user.id),
  );

  return {
    allUsers,
    availableUsers,
    selectedUserIds,
    toggleUser,
    clearSelection,
    selectAll,
    loading,
  };
}
