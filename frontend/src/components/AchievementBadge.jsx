// components/AchievementBadge.jsx
import { Trophy } from 'lucide-react';

export const AchievementBadge = ({ count, onClick }) => (
  <button
    onClick={onClick}
    className="achievement-badge"
    title={`${count} logro(s) vinculado(s)`}
  >
    <Trophy className="w-4 h-4" />
    <span>{count}</span>
  </button>
);