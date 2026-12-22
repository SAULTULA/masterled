import { useState } from 'react';
import { MessageCircle, Save, X } from 'lucide-react';
import { Tenant, Ticket, TicketStatus, UpdateTicketInput } from '../types/domain';
import { STATUS_LABELS } from '../utils/time';
import { buildStatusReplyWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import styles from './TicketDetailModal.module.css';

interface TicketDetailModalProps {
  tenant: Tenant;
  ticket: Ticket;
  onClose: () => void;
  onSave: (ticketId: string, patch: UpdateTicketInput) => Promise<void>;
}

const ALL_STATUSES: TicketStatus[] = ['pending', 'quoted', 'in_progress', 'ready', 'closed'];

export function TicketDetailModal({ tenant, ticket, onClose, onSave }: TicketDetailModalProps) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [estimatedPrice, setEstimatedPrice] = useState(ticket.estimatedPrice ?? '');
  const [internalNotes, setInternalNotes] = useState(ticket.internalNotes ?? '');
  const [saving, setSaving] = useState(false);

  const previewTicket: Ticket = {
    ...ticket,
    status,
    estimatedPrice,
    internalNotes,
  };

  const waMessage = buildStatusReplyWhatsAppMessage(tenant, previewTicket);
  const waUrl = buildWhatsAppUrl(ticket.customerPhone, waMessage);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(ticket.id, { status, estimatedPrice, internalNotes });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.Modal__backdrop} role="dialog" aria-modal="true">
      <div className={styles.Modal}>
        <div className={styles.Modal__header}>
          <div>
            <span className={styles.Modal__code}>Orden #{ticket.code}</span>
            <h2 className={styles.Modal__title}>{ticket.customerName}</h2>
          </div>
          <button type="button" className={styles.Modal__closeBtn} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.Modal__content}>
          <div className={styles.Modal__answers}>
            {Object.entries(ticket.answers).map(([key, value]) => (
              <div key={key} className={styles.Modal__answerRow}>
                <span className={styles.Modal__answerKey}>{key}</span>
                <span className={styles.Modal__answerVal}>{value}</span>
              </div>
            ))}
            {ticket.photoUrl && (
              <div className={styles.Modal__photoBox}>
                <img src={ticket.photoUrl} alt="Foto adjunta del cliente" />
              </div>
            )}
          </div>

          <div className={styles.Modal__field}>
            <label className={styles.Modal__label} htmlFor="ticketStatus">
              Estado de la consulta
            </label>
            <select
              id="ticketStatus"
              className={styles.Modal__input}
              value={status}
              onChange={(e) => setStatus(e.target.value as TicketStatus)}
            >
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.Modal__field}>
            <label className={styles.Modal__label} htmlFor="estimatedPrice">
              Presupuesto estimado (opcional)
            </label>
            <input
              id="estimatedPrice"
              type="text"
              className={styles.Modal__input}
              placeholder="Ej: $85.000"
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value)}
            />
          </div>

          <div className={styles.Modal__field}>
            <label className={styles.Modal__label} htmlFor="internalNotes">
              Notas internas del taller
            </label>
            <textarea
              id="internalNotes"
              rows={2}
              className={styles.Modal__textarea}
              placeholder="Repuesto pedido, código de placa, etc."
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
            />
          </div>

          <div className={styles.Modal__waPreview}>
            <span className={styles.Modal__label}>Mensaje automático para WhatsApp:</span>
            <p className={styles.Modal__waText}>{waMessage}</p>
          </div>
        </div>

        <div className={styles.Modal__footer}>
          <button
            type="button"
            className={styles.Modal__saveBtn}
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={16} />
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.Modal__waBtn}
            onClick={() =>
              onSave(ticket.id, {
                status,
                estimatedPrice,
                internalNotes,
                lastContactedAt: new Date().toISOString(),
              })
            }
          >
            <MessageCircle size={16} />
            Guardar y enviar WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
