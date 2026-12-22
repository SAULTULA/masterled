import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, ExternalLink, Search, Settings } from 'lucide-react';
import { TicketCard } from '../components/TicketCard';
import { TicketDetailModal } from '../components/TicketDetailModal';
import { dataService } from '../services/dataService';
import { Tenant, Ticket, TicketStatus, UpdateTicketInput } from '../types/domain';
import { STATUS_LABELS } from '../utils/time';
import styles from './AdminDashboardPage.module.css';

const FILTER_TABS: Array<{ key: TicketStatus | 'all'; label: string }> = [
  { key: 'pending', label: 'Sin responder' },
  { key: 'quoted', label: 'Presupuestados' },
  { key: 'in_progress', label: 'En taller' },
  { key: 'ready', label: 'Listos' },
  { key: 'all', label: 'Todos' },
];

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [activeTenant, setActiveTenant] = useState<Tenant | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [copied, setCopied] = useState(false);

  const requestedSlug = searchParams.get('tenant') ?? 'masterled';

  const loadTickets = useCallback(async (tenantId: string) => {
    const list = await dataService.listTickets(tenantId, 'all');
    setTickets(list);
  }, []);

  useEffect(() => {
    dataService.listTenants().then((list) => {
      setTenants(list);
      const match = list.find((t) => t.slug === requestedSlug) ?? list[0] ?? null;
      setActiveTenant(match);
      if (match) {
        loadTickets(match.id);
      }
    });
  }, [requestedSlug, loadTickets]);

  const handleTenantChange = (slug: string) => {
    setSearchParams({ tenant: slug });
  };

  const handleCopyPublicLink = async () => {
    if (!activeTenant) return;
    const url = `${window.location.origin}/t/${activeTenant.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleUpdateTicket = async (ticketId: string, patch: UpdateTicketInput) => {
    await dataService.updateTicket(ticketId, patch);
    if (activeTenant) {
      await loadTickets(activeTenant.id);
    }
  };

  const counts = useMemo(() => {
    return {
      pending: tickets.filter((t) => t.status === 'pending').length,
      inProgress: tickets.filter((t) => t.status === 'in_progress').length,
      ready: tickets.filter((t) => t.status === 'ready').length,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      const blob = `${t.code} ${t.customerName} ${t.customerPhone} ${Object.values(t.answers).join(' ')}`.toLowerCase();
      return blob.includes(q);
    });
  }, [tickets, statusFilter, searchTerm]);

  if (!activeTenant) {
    return (
      <main className={styles.Admin}>
        <div className={styles.Admin__container}>Cargando panel...</div>
      </main>
    );
  }

  return (
    <main
      className={styles.Admin}
      style={{ '--tenant-accent': activeTenant.accentColor } as React.CSSProperties}
    >
      <div className={styles.Admin__container}>
        <header className={styles.Admin__header}>
          <div className={styles.Admin__brandRow}>
            <div>
              <Link to="/" className={styles.Admin__brand}>
                ZeroCaos Panel
              </Link>
              <h1 className={styles.Admin__title}>{activeTenant.name}</h1>
            </div>

            <div className={styles.Admin__headerActions}>
              <select
                aria-label="Cambiar negocio"
                className={styles.Admin__tenantSelect}
                value={activeTenant.slug}
                onChange={(e) => handleTenantChange(e.target.value)}
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.slug}>
                    {t.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={styles.Admin__copyBtn}
                onClick={handleCopyPublicLink}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Link copiado' : 'Copiar link público'}
              </button>

              <Link to={`/t/${activeTenant.slug}`} className={styles.Admin__linkBtn}>
                <ExternalLink size={15} />
                Ver formulario
              </Link>

              <Link
                to={`/admin/settings?tenant=${activeTenant.slug}`}
                className={styles.Admin__linkBtn}
              >
                <Settings size={15} />
                Configurar
              </Link>
            </div>
          </div>

          <div className={styles.Admin__kpis}>
            <div className={styles.Admin__kpiCard}>
              <span className={styles.Admin__kpiLabel}>Mensajes sin responder</span>
              <strong className={styles.Admin__kpiValue}>{counts.pending}</strong>
            </div>
            <div className={styles.Admin__kpiCard}>
              <span className={styles.Admin__kpiLabel}>Equipos en taller</span>
              <strong className={styles.Admin__kpiValue}>{counts.inProgress}</strong>
            </div>
            <div className={styles.Admin__kpiCard}>
              <span className={styles.Admin__kpiLabel}>Listos para retirar</span>
              <strong className={styles.Admin__kpiValue}>{counts.ready}</strong>
            </div>
          </div>
        </header>

        <section className={styles.Admin__toolbar}>
          <div className={styles.Admin__tabs}>
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`${styles.Admin__tab} ${
                  statusFilter === tab.key ? styles['Admin__tab--active'] : ''
                }`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.Admin__searchBox}>
            <Search size={16} className={styles.Admin__searchIcon} />
            <input
              type="search"
              className={styles.Admin__searchInput}
              placeholder="Buscar por nombre, TV, falla o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </section>

        <section className={styles.Admin__grid}>
          {filteredTickets.length === 0 ? (
            <div className={styles.Admin__empty}>
              No hay consultas en "{STATUS_LABELS[statusFilter] ?? 'Todos'}".
            </div>
          ) : (
            filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                tenant={activeTenant}
                ticket={ticket}
                onSelect={setSelectedTicket}
                onMarkContacted={(t) =>
                  handleUpdateTicket(t.id, { lastContactedAt: new Date().toISOString() })
                }
              />
            ))
          )}
        </section>
      </div>

      {selectedTicket && (
        <TicketDetailModal
          tenant={activeTenant}
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onSave={handleUpdateTicket}
        />
      )}
    </main>
  );
}
