import { Tenant, Ticket } from '../types/domain';

export function formatPhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('549')) return digits;
  if (digits.startsWith('54')) return digits;
  if (digits.startsWith('0')) return `549${digits.slice(1)}`;
  if (digits.length === 10) return `549${digits}`;
  return digits;
}

export function buildTicketSummary(answers: Record<string, string>): string {
  const parts = Object.values(answers)
    .map((v) => v.trim())
    .filter(Boolean);
  return parts.slice(0, 3).join(' · ') || 'Consulta general';
}

export function buildInquiryWhatsAppMessage(tenant: Tenant, ticket: Ticket): string {
  const lines = [
    `Hola *${tenant.name}*, acabo de cargar mi consulta *#${ticket.code}* en ZeroCaos:`,
    `• Nombre: ${ticket.customerName}`,
  ];

  for (const step of tenant.formSchema) {
    for (const field of step.fields) {
      const val = ticket.answers[field.id]?.trim();
      if (val) {
        lines.push(`• ${field.label}: ${val}`);
      }
    }
  }

  if (ticket.photoName) {
    lines.push(`• Foto adjunta: ${ticket.photoName}`);
  }

  lines.push('', '¡Quedo atento a tu respuesta, gracias!');
  return lines.join('\n');
}

export function buildStatusReplyWhatsAppMessage(tenant: Tenant, ticket: Ticket): string {
  const template = tenant.messageTemplates[ticket.status] || tenant.messageTemplates.pending;
  const summary = buildTicketSummary(ticket.answers);
  const price = ticket.estimatedPrice?.trim() || 'a confirmar';
  const priceText = ticket.estimatedPrice?.trim()
    ? `Total estimado: ${ticket.estimatedPrice.trim()}.`
    : '';

  return template
    .replaceAll('{customerName}', ticket.customerName)
    .replaceAll('{code}', ticket.code)
    .replaceAll('{tenantName}', tenant.name)
    .replaceAll('{summary}', summary)
    .replaceAll('{price}', price)
    .replaceAll('{priceText}', priceText)
    .replaceAll('{address}', tenant.address || 'nuestro taller')
    .replaceAll('{schedule}', tenant.scheduleText || 'horario habitual')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = formatPhoneForWhatsApp(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
