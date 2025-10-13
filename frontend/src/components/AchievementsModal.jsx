import { X } from "lucide-react";

export const AchievementsModal = ({
  show,
  selectedHabit,
  availableAchievements,
  linkedAchievements,
  loading,
  onLink,
  onUnlink,
  onClose
}) => {
  if (!show) return null;

  return (
    <div className="habit-modal-overlay" onClick={onClose}>
      <div className="habit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="habit-modal-header">
          <h2>🏆 Logros del Hábito</h2>
          <button onClick={onClose} className="habit-modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-6">Cargando logros...</p>
        ) : (
          <div className="habit-modal-body">
            <h3 className="text-lg font-semibold mb-3">Logros disponibles</h3>
            <div className="space-y-2">
              {availableAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2"
                >
                  <span>{ach.name}</span>
                  {linkedAchievements.some((l) => l.id === ach.id) ? (
                    <button
                      onClick={() => onUnlink(ach.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Quitar
                    </button>
                  ) : (
                    <button
                      onClick={() => onLink(ach.id)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Vincular
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};