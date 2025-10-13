// hooks/useHabitForm.js
import { useState } from 'react';

const initialFormData = {
  name: '',
  description: '',
  category: 'salud',
  input_type: 'range',
  min_value: 0,
  max_value: 100,
  step: 1,
  unit: '',
  options: '',
  icon: '📊',
  weight: 1
};

export const useHabitForm = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const openCreateModal = () => {
    setFormData(initialFormData);
    setEditingHabit(null);
    setShowModal(true);
  };

  const openEditModal = (habit) => {
    setFormData({
      ...habit,
      options: habit.options ? JSON.stringify(habit.options) : ''
    });
    setEditingHabit(habit);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingHabit(null);
    setFormData(initialFormData);
  };

  const getSubmitData = () => ({
    ...formData,
    options: formData.options ? JSON.parse(formData.options) : null
  });

  return {
    showModal,
    editingHabit,
    formData,
    handleInputChange,
    openCreateModal,
    openEditModal,
    closeModal,
    getSubmitData
  };
};