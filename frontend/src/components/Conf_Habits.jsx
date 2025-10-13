import React, { useState, useEffect } from 'react';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../services/habitsApi';
import './Conf_Habits.css';

const Conf_Habits = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [formData, setFormData] = useState({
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
  });

  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      setLoading(true);
      const habitsData = await getHabits();
      setHabits(habitsData);
    } catch (error) {
      console.error('Error cargando hábitos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const submitData = {
        ...formData,
        options: formData.options ? JSON.parse(formData.options) : null
      };

      if (editingHabit) {
        await updateHabit(editingHabit.id, submitData);
      } else {
        await createHabit(submitData);
      }

      resetForm();
      await loadHabits();
    } catch (error) {
      console.error('Error guardando hábito:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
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
    });
    setEditingHabit(null);
  };

  const editHabit = (habit) => {
    setFormData({
      ...habit,
      options: habit.options ? JSON.stringify(habit.options) : ''
    });
    setEditingHabit(habit);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres desactivar este hábito?')) {
      try {
        await deleteHabit(id);
        await loadHabits();
      } catch (error) {
        console.error('Error eliminando hábito:', error);
      }
    }
  };

  const inputTypes = [
    { value: 'range', label: 'Deslizador' },
    { value: 'number', label: 'Número' },
    { value: 'select', label: 'Selección' },
    { value: 'checkbox', label: 'Checkbox' }
  ];

  const categories = [
    { value: 'salud', label: 'Salud' },
    { value: 'estudio', label: 'Estudio' },
    { value: 'bienestar', label: 'Bienestar' },
    { value: 'ejercicio', label: 'Ejercicio' },
    { value: 'alimentacion', label: 'Alimentación' },
    { value: 'mental', label: 'Salud Mental' }
  ];

  return (
    <div className="conf-habits-page">
      <div className="page-header">
        <h1>⚙️ Configurar Hábitos</h1>
        <p>Gestiona los hábitos que los usuarios pueden registrar diariamente</p>
      </div>

      <div className="conf-habits-content">
        {/* Formulario para crear/editar hábitos */}
        <div className="habit-form-section">
          <h2>{editingHabit ? '✏️ Editar Hábito' : '➕ Crear Nuevo Hábito'}</h2>
          
          <form onSubmit={handleSubmit} className="habit-config-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Icono</label>
                <input
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleInputChange}
                  placeholder="📊"
                  required
                />
              </div>

              <div className="form-group">
                <label>Nombre del Hábito *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ej: Horas de estudio"
                  required
                />
              </div>

              <div className="form-group">
                <label>Categoría *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Tipo de Input *</label>
                <select
                  name="input_type"
                  value={formData.input_type}
                  onChange={handleInputChange}
                  required
                >
                  {inputTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Descripción del hábito..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Unidad de medida</label>
                <input
                  type="text"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  placeholder="Ej: horas, minutos, nivel"
                />
              </div>

              <div className="form-group">
                <label>Valor Mínimo</label>
                <input
                  type="number"
                  name="min_value"
                  value={formData.min_value}
                  onChange={handleInputChange}
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label>Valor Máximo</label>
                <input
                  type="number"
                  name="max_value"
                  value={formData.max_value}
                  onChange={handleInputChange}
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label>Incremento</label>
                <input
                  type="number"
                  name="step"
                  value={formData.step}
                  onChange={handleInputChange}
                  step="0.1"
                />
              </div>

              <div className="form-group">
                <label>Peso</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  min="1"
                  max="10"
                />
              </div>

              {formData.input_type === 'select' && (
                <div className="form-group full-width">
                  <label>Opciones (JSON)</label>
                  <textarea
                    name="options"
                    value={formData.options}
                    onChange={handleInputChange}
                    placeholder='{"1": "Muy mala", "2": "Mala", "3": "Regular", "4": "Buena", "5": "Excelente"}'
                    rows="3"
                  />
                  <small>Formato: clave: valor en JSON</small>
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={resetForm}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Guardando...' : (editingHabit ? 'Actualizar' : 'Crear Hábito')}
              </button>
            </div>
          </form>
        </div>

        {/* Lista de hábitos existentes */}
        <div className="habits-list-section">
          <h2>📋 Hábitos Configurados</h2>
          
          {loading ? (
            <div className="loading">Cargando hábitos...</div>
          ) : habits.length === 0 ? (
            <div className="empty-state">
              <p>No hay hábitos configurados aún</p>
            </div>
          ) : (
            <div className="habits-grid">
              {habits.map(habit => (
                <div key={habit.id} className="habit-card">
                  <div className="habit-header">
                    <span className="habit-icon">{habit.icon}</span>
                    <div className="habit-info">
                      <h3>{habit.name}</h3>
                      <span className="habit-category">{habit.category}</span>
                    </div>
                  </div>
                  
                  <p className="habit-description">{habit.description}</p>
                  
                  <div className="habit-details">
                    <span>Tipo: {habit.input_type}</span>
                    {habit.unit && <span>Unidad: {habit.unit}</span>}
                    <span>Peso: {habit.weight}</span>
                  </div>

                  <div className="habit-actions">
                    <button
                      onClick={() => editHabit(habit)}
                      className="btn-edit"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(habit.id)}
                      className="btn-delete"
                    >
                      Desactivar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Conf_Habits;