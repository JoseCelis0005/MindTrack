// hooks/useHabits.js
import { useState, useEffect } from 'react';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../services/habitsApi';

export const useHabits = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHabits = async () => {
    try {
      setLoading(true);
      const habitsData = await getHabits();
      setHabits(habitsData);
    } catch (error) {
      console.error('Error cargando hábitos:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addHabit = async (habitData) => {
    const newHabit = await createHabit(habitData);
    setHabits(prev => [...prev, newHabit]);
    return newHabit;
  };

  const editHabit = async (id, habitData) => {
    const updatedHabit = await updateHabit(id, habitData);
    setHabits(prev => prev.map(h => h.id === id ? updatedHabit : h));
    return updatedHabit;
  };

  const removeHabit = async (id) => {
    await deleteHabit(id);
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  useEffect(() => {
    loadHabits();
  }, []);

  return {
    habits,
    loading,
    loadHabits,
    addHabit,
    editHabit,
    removeHabit
  };
};