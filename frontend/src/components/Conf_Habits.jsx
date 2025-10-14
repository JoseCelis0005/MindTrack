// Conf_Habits.jsx
import React from 'react';
import { Plus, Activity } from 'lucide-react';
import { useHabits } from '../hooks/useHabits';
import { useAchievements } from '../hooks/useAchievements';
import { useHabitForm } from '../hooks/useHabitForm';
import { HabitsTable } from '../components/HabitsTable';
import { HabitFormModal } from '../components/HabitFormModal';
import { AchievementsModal } from '../components/AchievementsModal';
import './Conf_Habits.css';

const Conf_Habits = () => {
  const { habits, loading, addHabit, editHabit, removeHabit } = useHabits();
  const achievements = useAchievements();
  const habitForm = useHabitForm();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = habitForm.getSubmitData();
      
      if (habitForm.editingHabit) {
        await editHabit(habitForm.editingHabit.id, submitData);
      } else {
        await addHabit(submitData);
      }
      
      habitForm.closeModal();
    } catch (error) {
      console.error('Error guardando hábito:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres desactivar este hábito?')) {
      try {
        await removeHabit(id);
      } catch (error) {
        console.error('Error eliminando hábito:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <Header 
          habitsCount={habits.length}
          onOpenCreateModal={habitForm.openCreateModal}
        />

        {/* Tabla de Hábitos */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <HabitsTable 
            habits={habits}
            loading={loading}
            onEdit={habitForm.openEditModal}
            onDelete={handleDelete}
            onManageAchievements={achievements.openAchievementsModal}
          />
        </div>

        {/* Modal de Formulario */}
        <HabitFormModal
          show={habitForm.showModal}
          editingHabit={habitForm.editingHabit}
          formData={habitForm.formData}
          onChange={habitForm.handleInputChange}
          onSubmit={handleSubmit}
          onClose={habitForm.closeModal}
          loading={loading}
        />

        {/* Modal de Logros */}
        <AchievementsModal
          show={achievements.showAchievementsModal}
          selectedHabit={achievements.selectedHabit}
          availableAchievements={achievements.availableAchievements}
          linkedAchievements={achievements.linkedAchievements}
          loading={achievements.loadingAchievements}
          onLink={achievements.linkAchievement}
          onUnlink={achievements.unlinkAchievement}
          onClose={achievements.closeAchievementsModal}
          onCreateAchievement={achievements.createAchievement} 
        />
      </div>
    </div>
  );
};

const Header = ({ habitsCount, onOpenCreateModal }) => (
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
        <button onClick={onOpenCreateModal} className="btn-new-habit">
          <Plus className="w-5 h-5" />
          Crear Nuevo Hábito
        </button>
      </div>
    </div>

    <div className="header-stats">
      <div className="stat-card">
        <span className="stat-number">{habitsCount}</span>
        <span className="stat-label">Hábitos Totales</span>
      </div>
      <div className="stat-card">
        <span className="stat-number">
          {habitsCount > 0 ? Math.round(habitsCount * 0.3) : 0}
        </span>
        <span className="stat-label">Salud</span>
      </div>
      <div className="stat-card">
        <span className="stat-number">
          {habitsCount > 0 ? Math.round(habitsCount * 0.2) : 0}
        </span>
        <span className="stat-label">Mental</span>
      </div>
    </div>
  </div>
);

export default Conf_Habits;