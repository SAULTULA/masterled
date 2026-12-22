import { CheckCheck, Clock, MessageCircle, Phone } from 'lucide-react';
import { Tenant, Ticket } from '../types/domain';
import { formatTimeAgo, STATUS_LABELS } from '../utils/time';
import {
  buildStatusReplyWhatsAppMessage,
  buildTicketSummary,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import styles from './TicketCard.module.css';

interface TicketCardProps {
  tenant: Tenant;
  ticket: Ticket;
  onSelect: (ticket: Ticket) => void;
  onMarkContacted: (ticket: Ticket) => void;
  onMarkDelivered: (ticket: Ticket) => void;
}

export function TicketCard({
  tenant,
  ticket,
  onSelect,
  onMarkContacted,
  onMarkDelivered,
}: TicketCardProps) {
  const summary = buildTicketSummary(ticket.answers);
  const waMessage = buildStatusReplyWhatsAppMessage(tenant, ticket);
  const waUrl = buildWhatsAppUrl(ticket.customerPhone, waMessage);

  return (
    <article className={styles.TicketCard}>
      <div className={styles.TicketCard__header}>
        <div className={styles.TicketCard__codeGroup}>
          <span className={styles.TicketCard__code}>#{ticket.code}</span>
          <span
            className={`${styles.TicketCard__status} ${
              styles[`TicketCard__status--${ticket.status}`]
            }`}
          >
            {STATUS_LABELS[ticket.status] ?? ticket.status}
          </span>
        </div>
        <span className={styles.TicketCard__time}>
          <Clock size={13} />
          {formatTimeAgo(ticket.createdAt)}
        </span>
      </div>

      <button
        type="button"
        className={styles.TicketCard__body}
        onClick={() => onSelect(ticket)}
      >
        <h3 className={styles.TicketCard__customer}>{ticket.customerName}</h3>
        <p className={styles.TicketCard__summary}>{summary}</p>
        {ticket.answers.details && (
          <p className={styles.TicketCard__details}>"{ticket.answers.details}"</p>
        )}
      </button>

      <div className={styles.TicketCard__footer}>
        <span className={styles.TicketCard__phone}>
          <Phone size={13} />
          {ticket.customerPhone}
        </span>

        <div className={styles.TicketCard__actions}>
          <button
            type="button"
            className={styles.TicketCard__detailBtn}
            onClick={() => onSelect(ticket)}
          >
            Ver ficha
          </button>
          {ticket.status !== 'closed' && (
            <button
              type="button"
              className={styles.TicketCard__deliverBtn}
              onClick={() => onMarkDelivered(ticket)}
              title="Marcar como entregado y ocultar de la vista activa"
            >
              <CheckCheck size={14} />
              Entregado
            </button>
          )}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.TicketCard__waBtn}
            onClick={() => onMarkContacted(ticket)}
          >
            <MessageCircle size={15} />
            Avisar por WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
