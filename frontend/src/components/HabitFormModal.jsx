// components/HabitFormModal.jsx
import { X } from 'lucide-react';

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

export const HabitFormModal = ({ 
  show, 
  editingHabit, 
  formData, 
  onChange, 
  onSubmit, 
  onClose, 
  loading 
}) => {
  if (!show) return null;

  return (
    <div className="habit-modal-overlay" onClick={onClose}>
      <div className="habit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="habit-modal-header">
          <h2>{editingHabit ? '✏️ Editar Hábito' : '➕ Crear Nuevo Hábito'}</h2>
          <button onClick={onClose} className="habit-modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form className="habit-modal-body" onSubmit={onSubmit}>
          <FormFields formData={formData} onChange={onChange} />
          
          <div className="habit-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : editingHabit ? 'Actualizar Hábito' : 'Crear Hábito'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const FormFields = ({ formData, onChange }) => (
  <div className="form-grid">
    <FormGroup full>
      <label>Icono del hábito</label>
      <input
        type="text"
        name="icon"
        value={formData.icon}
        onChange={onChange}
        placeholder="📊"
        className="input"
        required
      />
    </FormGroup>

    <FormGroup full>
      <label>Nombre del hábito *</label>
      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={onChange}
        placeholder="Ej: Horas de estudio"
        className="input"
        required
      />
    </FormGroup>

    <FormGroup full>
      <label>Descripción</label>
      <textarea
        name="description"
        value={formData.description}
        onChange={onChange}
        className="input"
        placeholder="Descripción del hábito..."
        rows="3"
      />
    </FormGroup>

    <FormGroup>
      <label>Categoría *</label>
      <select name="category" value={formData.category} onChange={onChange} className="input">
        {categories.map(cat => (
          <option key={cat.value} value={cat.value}>{cat.label}</option>
        ))}
      </select>
    </FormGroup>

    <FormGroup>
      <label>Tipo de Input *</label>
      <select name="input_type" value={formData.input_type} onChange={onChange} className="input">
        {inputTypes.map(type => (
          <option key={type.value} value={type.value}>{type.label}</option>
        ))}
      </select>
    </FormGroup>

    <FormGroup>
      <label>Unidad de medida</label>
      <input
        type="text"
        name="unit"
        value={formData.unit}
        onChange={onChange}
        placeholder="Ej: horas, minutos..."
        className="input"
      />
    </FormGroup>

    <FormGroup>
      <label>Peso (1-10)</label>
      <input
        type="number"
        name="weight"
        value={formData.weight}
        onChange={onChange}
        min="1"
        max="10"
        className="input"
      />
    </FormGroup>

    <FormGroup>
      <label>Valor Mínimo</label>
      <input
        type="number"
        name="min_value"
        value={formData.min_value}
        onChange={onChange}
        className="input"
      />
    </FormGroup>

    <FormGroup>
      <label>Valor Máximo</label>
      <input
        type="number"
        name="max_value"
        value={formData.max_value}
        onChange={onChange}
        className="input"
      />
    </FormGroup>

    <FormGroup>
      <label>Incremento</label>
      <input
        type="number"
        name="step"
        value={formData.step}
        onChange={onChange}
        className="input"
      />
    </FormGroup>

    {formData.input_type === 'select' && (
      <FormGroup full>
        <label>Opciones (formato JSON)</label>
        <textarea
          name="options"
          value={formData.options}
          onChange={onChange}
          className="input"
          placeholder='{"1": "Mala", "2": "Buena"}'
          rows="4"
        />
        <small className="hint">
          Ejemplo: {"{"}"1": "Mala", "2": "Regular", "3": "Excelente"{"}"}
        </small>
      </FormGroup>
    )}
  </div>
);

const FormGroup = ({ full = false, children }) => (
  <div className={`form-group ${full ? 'full' : ''}`}>
    {children}
  </div>
);