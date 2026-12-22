export function formatTimeAgo(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60_000));
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `Hace ${days} d`;
}

export const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  quoted: 'Presupuestado',
  in_progress: 'En taller',
  ready: 'Listo para retirar',
  closed: 'Entregado',
};
