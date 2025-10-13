import React, { useState, useEffect } from 'react';
import { getHabits, createHabit, updateHabit, deleteHabit } from '../services/habitsApi';
import './Conf_Habits.css';
import { X, Plus, Edit2, Trash2, Activity } from 'lucide-react';

const Conf_Habits = () => {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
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
      setShowModal(false);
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
    setShowModal(true);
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

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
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

  const getCategoryColor = (category) => {
    const colors = {
      salud: 'bg-green-100 text-green-700',
      estudio: 'bg-blue-100 text-blue-700',
      bienestar: 'bg-purple-100 text-purple-700',
      ejercicio: 'bg-orange-100 text-orange-700',
      alimentacion: 'bg-yellow-100 text-yellow-700',
      mental: 'bg-pink-100 text-pink-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  const getInputTypeLabel = (type) => {
    const found = inputTypes.find(t => t.value === type);
    return found ? found.label : type;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        {/*<div className="header-container relative overflow-hidden rounded-2xl shadow-lg border border-gray-100 mb-10">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/90 to-purple-600/90 opacity-90"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.08),_transparent_60%)]"></div>

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 p-10 text-white">
            <div className="flex items-center gap-5">
              <div className="icon-container">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-sm">Configuración de Hábitos</h1>
                <p className="text-indigo-100 mt-2 text-sm sm:text-base max-w-md leading-relaxed">
                  Gestiona y personaliza los hábitos que los usuarios pueden registrar diariamente para mejorar su bienestar.
                </p>
              </div>
            </div>

            <button
              onClick={openCreateModal}
              className="btn-new-habit flex items-center gap-2 bg-white text-indigo-700 px-6 py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              <Plus className="w-5 h-5" />
              Nuevo Hábito
            </button>
          </div>
        </div>*/}

        {/* Header mejorado */}
        <div className="header-container">
          <div className="header-content">
            <div className="header-left">
              <div className="icon-container">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="header-title">⚙️ Configuración de Hábitos</h1>
                <p className="header-subtitle">
                  Gestiona y personaliza los hábitos disponibles en MindTrack para mejorar el bienestar de los usuarios.
                </p>
              </div>
            </div>

            <div className="header-right">
              <button onClick={openCreateModal} className="btn-new-habit">
                <Plus className="w-5 h-5" />
                Crear Nuevo Hábito
              </button>
            </div>
          </div>

          {/* Pequeña sección de estadísticas decorativa */}
          <div className="header-stats">
            <div className="stat-card">
              <span className="stat-number">{habits.length}</span>
              <span className="stat-label">Hábitos Totales</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">
                {habits.filter(h => h.category === 'salud').length}
              </span>
              <span className="stat-label">Salud</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">
                {habits.filter(h => h.category === 'mental').length}
              </span>
              <span className="stat-label">Mental</span>
            </div>
          </div>
        </div>

        {/* Tabla de Hábitos */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Cargando hábitos...</p>
              </div>
            </div>
          ) : habits.length === 0 ? (
            <div className="text-center py-20 px-6">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay hábitos configurados</h3>
              <p className="text-gray-500 mb-6">Comienza creando tu primer hábito para el seguimiento diario.</p>
              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md"
              >
                <Plus className="w-5 h-5" />
                Crear Primer Hábito
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] border-collapse">
                <thead className="bg-gradient-to-r from-indigo-50 to-purple-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Hábito</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Categoría</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Tipo</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rango</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Peso</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {habits.map((habit) => (
                    <tr
                      key={habit.id}
                      className="hover:bg-gray-50 transition-colors duration-150 ease-in-out"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{habit.icon}</span>
                          <div>
                            <p className="font-semibold text-gray-800">{habit.name}</p>
                            <p className="text-sm text-gray-500 max-w-xs truncate">{habit.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`category-badge bg-${habit.category}`}>
                          {categories.find((c) => c.value === habit.category)?.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-700">{getInputTypeLabel(habit.input_type)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-700">
                          {habit.input_type === 'select' ? (
                            <span className="text-xs text-gray-500">Ver opciones</span>
                          ) : habit.input_type === 'checkbox' ? (
                            <span className="text-xs text-gray-500">Sí/No</span>
                          ) : (
                            <>
                              <span className="font-medium">{habit.min_value}</span>
                              {' - '}
                              <span className="font-medium">{habit.max_value}</span>
                              {habit.unit && <span className="text-gray-500 ml-1">{habit.unit}</span>}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-5 rounded ${
                                i < habit.weight ? 'bg-indigo-500' : 'bg-gray-200'
                              }`}
                            ></div>
                          ))}
                          <span className="ml-2 text-sm font-medium text-gray-700">{habit.weight}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="action-buttons">
                          <button
                            onClick={() => editHabit(habit)}
                            className="action-btn edit"
                            title="Editar"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(habit.id)}
                            className="action-btn delete"
                            title="Desactivar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>


      {/* Modal */}
      {showModal && (
        <div className="habit-modal-overlay" onClick={closeModal}>
          <div className="habit-modal" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="habit-modal-header">
              <h2>{editingHabit ? '✏️ Editar Hábito' : '➕ Crear Nuevo Hábito'}</h2>
              <button onClick={closeModal} className="habit-modal-close">✖</button>
            </div>

            {/* Body */}
            <form className="habit-modal-body" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Icono del hábito</label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleInputChange}
                    placeholder="📊"
                    className="input"
                    required
                  />
                </div>

                <div className="form-group full">
                  <label>Nombre del hábito *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Ej: Horas de estudio"
                    className="input"
                    required
                  />
                </div>

                <div className="form-group full">
                  <label>Descripción</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="input"
                    placeholder="Descripción del hábito..."
                    rows="3"
                  ></textarea>
                </div>

                <div className="form-group">
                  <label>Categoría *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="input"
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
                    className="input"
                  >
                    {inputTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Unidad de medida</label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                    placeholder="Ej: horas, minutos..."
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Peso (1-10)</label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                    min="1"
                    max="10"
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Valor Mínimo</label>
                  <input
                    type="number"
                    name="min_value"
                    value={formData.min_value}
                    onChange={handleInputChange}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Valor Máximo</label>
                  <input
                    type="number"
                    name="max_value"
                    value={formData.max_value}
                    onChange={handleInputChange}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Incremento</label>
                  <input
                    type="number"
                    name="step"
                    value={formData.step}
                    onChange={handleInputChange}
                    className="input"
                  />
                </div>

                {formData.input_type === 'select' && (
                  <div className="form-group full">
                    <label>Opciones (formato JSON)</label>
                    <textarea
                      name="options"
                      value={formData.options}
                      onChange={handleInputChange}
                      className="input"
                      placeholder='{"1": "Mala", "2": "Buena"}'
                      rows="4"
                    ></textarea>
                    <small className="hint">
                      Ejemplo: {"{"}"1": "Mala", "2": "Regular", "3": "Excelente"{"}"}
                    </small>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="habit-modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Guardando...' : editingHabit ? 'Actualizar Hábito' : 'Crear Hábito'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Conf_Habits;
