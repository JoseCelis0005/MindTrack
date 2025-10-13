// components/HabitsTable.jsx
import { Edit2, Trash2, Activity } from 'lucide-react';
import { AchievementBadge } from './AchievementBadge';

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

const getInputTypeLabel = (type) => {
  const found = inputTypes.find(t => t.value === type);
  return found ? found.label : type;
};

export const HabitsTable = ({ 
  habits, 
  loading, 
  onEdit, 
  onDelete, 
  onManageAchievements 
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando hábitos...</p>
        </div>
      </div>
    );
  }

  if (habits.length === 0) {
    return (
      <div className="text-center py-20 px-6">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Activity className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay hábitos configurados</h3>
        <p className="text-gray-500 mb-6">Comienza creando tu primer hábito para el seguimiento diario.</p>
      </div>
    );
  }

  return (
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
            <HabitRow 
              key={habit.id}
              habit={habit}
              onEdit={onEdit}
              onDelete={onDelete}
              onManageAchievements={onManageAchievements}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const HabitRow = ({ habit, onEdit, onDelete, onManageAchievements }) => (
  <tr className="hover:bg-gray-50 transition-colors duration-150 ease-in-out">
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
      <HabitRange habit={habit} />
    </td>
    <td className="px-6 py-4">
      <WeightIndicator weight={habit.weight} />
    </td>
    <td className="px-6 py-4">
      <div className="action-buttons">
        <AchievementBadge 
          count={habit.linked_achievements?.length || 0}
          onClick={() => onManageAchievements(habit)}
        />
        <button
          onClick={() => onEdit(habit)}
          className="action-btn edit"
          title="Editar"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(habit.id)}
          className="action-btn delete"
          title="Desactivar"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </td>
  </tr>
);

const HabitRange = ({ habit }) => {
  if (habit.input_type === 'select') {
    return <span className="text-xs text-gray-500">Ver opciones</span>;
  }
  
  if (habit.input_type === 'checkbox') {
    return <span className="text-xs text-gray-500">Sí/No</span>;
  }

  return (
    <>
      <span className="font-medium">{habit.min_value}</span>
      {' - '}
      <span className="font-medium">{habit.max_value}</span>
      {habit.unit && <span className="text-gray-500 ml-1">{habit.unit}</span>}
    </>
  );
};

const WeightIndicator = ({ weight }) => (
  <div className="flex items-center gap-1">
    {[...Array(5)].map((_, i) => (
      <div
        key={i}
        className={`w-2 h-5 rounded ${
          i < weight ? 'bg-indigo-500' : 'bg-gray-200'
        }`}
      ></div>
    ))}
    <span className="ml-2 text-sm font-medium text-gray-700">{weight}</span>
  </div>
);