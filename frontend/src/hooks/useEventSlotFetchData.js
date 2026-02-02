// hooks/useFetchEventSlotData.js
import { useState, useEffect } from "react";
import { userService } from "../services/userService.js";
import { managementService } from "../services/managementService.js";

/**
 * Hook centralisé pour fetch toutes les données nécessaires au formulaire
 */
export function useEventSlotFetchData(slotId = null) {
  const [data, setData] = useState({
    teachers: [],
    allUsers: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Charger en parallèle
        const promises = [userService.getTeachers(), userService.getAll()];

        const results = await Promise.all(promises);

        setData({
          teachers: results[0],
          allUsers: results[1],
        });
      } catch (err) {
        setError(err.message);
        console.error("Erreur chargement données:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slotId]);

  return { data, loading, error };
}
