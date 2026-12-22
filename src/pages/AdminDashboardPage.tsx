import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Copy, Download, ExternalLink, Lock, Search, Settings } from 'lucide-react';
import { TicketCard } from '../components/TicketCard';
import { TicketDetailModal } from '../components/TicketDetailModal';
import { dataService } from '../services/dataService';
import { Tenant, Ticket, TicketStatus, UpdateTicketInput } from '../types/domain';
import { STATUS_LABELS } from '../utils/time';
import styles from './AdminDashboardPage.module.css';

const FILTER_TABS: Array<{ key: TicketStatus | 'active'; label: string }> = [
  { key: 'pending', label: 'Sin responder' },
  { key: 'quoted', label: 'Presupuestados' },
  { key: 'in_progress', label: 'En taller' },
  { key: 'ready', label: 'Listos' },
  { key: 'active', label: 'Activos' },
  { key: 'closed', label: 'Entregados' },
];

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTenant, setActiveTenant] = useState<Tenant | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'active'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [copied, setCopied] = useState(false);
  const [clientPassInput, setClientPassInput] = useState('');
  const [clientPassError, setClientPassError] = useState(false);
  const [clientUnlocked, setClientUnlocked] = useState(false);
  const [slugInput, setSlugInput] = useState('');
  const [installPrompt, setInstallPrompt] = useState<Event & { prompt: () => Promise<void> } | null>(
    null,
  );

  const requestedSlug =
    searchParams.get('tenant') ?? localStorage.getItem('zerocaos_last_tenant_slug') ?? '';

  const loadTickets = useCallback(async (tenantId: string) => {
    const list = await dataService.listTickets(tenantId, 'all');
    setTickets(list);
  }, []);

  useEffect(() => {
    if (!requestedSlug) {
      setActiveTenant(null);
      return;
    }
    dataService.getTenantBySlug(requestedSlug).then((match) => {
      setActiveTenant(match);
      if (match) {
        localStorage.setItem('zerocaos_last_tenant_slug', match.slug);
        const needsPass = Boolean(match.adminPassword?.trim());
        const alreadyOk =
          sessionStorage.getItem(`zerocaos_tenant_auth_${match.slug}`) === '1';
        setClientUnlocked(!needsPass || alreadyOk);
        loadTickets(match.id);
      }
    });
  }, [requestedSlug, loadTickets]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as Event & { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  useEffect(() => {
    if (!activeTenant) return;
    const manifestObj = {
      name: `${activeTenant.name} — Panel`,
      short_name: activeTenant.name.slice(0, 14),
      start_url: `${window.location.origin}/admin?tenant=${activeTenant.slug}`,
      scope: `${window.location.origin}/`,
      display: 'standalone',
      background_color: '#0b0f17',
      theme_color: activeTenant.accentColor || '#22c55e',
      icons: [
        {
          src: `${window.location.origin}/ksm.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable',
        },
      ],
    };
    const link = document.querySelector('link[rel="manifest"]');
    if (link) {
      link.setAttribute(
        'href',
        `data:application/manifest+json;charset=utf-8,${encodeURIComponent(
          JSON.stringify(manifestObj),
        )}`,
      );
    }
  }, [activeTenant]);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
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
      if (statusFilter === 'active') {
        if (t.status === 'closed') return false;
      } else if (t.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const blob = `${t.code} ${t.customerName} ${t.customerPhone} ${Object.values(t.answers).join(' ')}`.toLowerCase();
      return blob.includes(q);
    });
  }, [tickets, statusFilter, searchTerm]);

  if (!requestedSlug) {
    return (
      <main className={styles.Admin}>
        <div className={styles.Admin__container}>
          <form
            className={styles.Admin__empty}
            style={{ maxWidth: '400px', margin: '3rem auto', textAlign: 'center' }}
            onSubmit={(e) => {
              e.preventDefault();
              const clean = slugInput.trim().toLowerCase();
              if (clean) {
                setSearchParams({ tenant: clean });
              }
            }}
          >
            <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem' }}>ZeroCaos Panel</h1>
            <p style={{ margin: '0 0 1rem', fontSize: '0.9rem' }}>
              Ingresá el código de tu negocio para abrir tu bandeja de consultas.
            </p>
            <input
              type="text"
              placeholder="Ej: masterled"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-bg)',
                marginBottom: '0.75rem',
                textAlign: 'center',
              }}
              autoFocus
            />
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: 'var(--tenant-accent)',
                color: 'var(--tenant-accent-contrast)',
                fontWeight: 700,
              }}
            >
              Continuar
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!activeTenant) {
    return (
      <main className={styles.Admin}>
        <div className={styles.Admin__container}>Cargando panel...</div>
      </main>
    );
  }

  if (!clientUnlocked && activeTenant.adminPassword) {
    return (
      <main
        className={styles.Admin}
        style={{ '--tenant-accent': activeTenant.accentColor } as React.CSSProperties}
      >
        <div className={styles.Admin__container}>
          <form
            className={styles.Admin__empty}
            style={{ maxWidth: '400px', margin: '3rem auto', textAlign: 'center' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (clientPassInput.trim() === activeTenant.adminPassword) {
                sessionStorage.setItem(`zerocaos_tenant_auth_${activeTenant.slug}`, '1');
                setClientUnlocked(true);
                setClientPassError(false);
              } else {
                setClientPassError(true);
              }
            }}
          >
            <Lock size={28} style={{ margin: '0 auto 0.75rem', color: 'var(--tenant-accent)' }} />
            <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem' }}>{activeTenant.name}</h1>
            <p style={{ margin: '0 0 1rem', fontSize: '0.9rem' }}>
              Ingresá tu contraseña para ver tus consultas.
            </p>
            <input
              type="password"
              placeholder="Contraseña"
              value={clientPassInput}
              onChange={(e) => {
                setClientPassInput(e.target.value);
                setClientPassError(false);
              }}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-bg)',
                marginBottom: '0.75rem',
                textAlign: 'center',
              }}
              autoFocus
            />
            {clientPassError && (
              <p style={{ color: 'var(--color-danger)', fontSize: '0.85rem', margin: '0 0 0.75rem' }}>
                Contraseña incorrecta
              </p>
            )}
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: 'var(--tenant-accent)',
                color: 'var(--tenant-accent-contrast)',
                fontWeight: 700,
              }}
            >
              Ingresar al panel
            </button>
          </form>
        </div>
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
              {installPrompt && (
                <button type="button" className={styles.Admin__copyBtn} onClick={handleInstallApp}>
                  <Download size={15} />
                  Instalar App
                </button>
              )}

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
            <button
              type="button"
              className={styles.Admin__kpiCard}
              onClick={() => setStatusFilter('pending')}
            >
              <span className={styles.Admin__kpiLabel}>Mensajes sin responder</span>
              <strong className={styles.Admin__kpiValue}>{counts.pending}</strong>
            </button>
            <button
              type="button"
              className={styles.Admin__kpiCard}
              onClick={() => setStatusFilter('in_progress')}
            >
              <span className={styles.Admin__kpiLabel}>Equipos en taller</span>
              <strong className={styles.Admin__kpiValue}>{counts.inProgress}</strong>
            </button>
            <button
              type="button"
              className={styles.Admin__kpiCard}
              onClick={() => setStatusFilter('ready')}
            >
              <span className={styles.Admin__kpiLabel}>Listos para retirar</span>
              <strong className={styles.Admin__kpiValue}>{counts.ready}</strong>
            </button>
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
              No hay consultas en "
              {statusFilter === 'active' ? 'Activos' : STATUS_LABELS[statusFilter] ?? 'Esta vista'}".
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
                onMarkDelivered={(t) => handleUpdateTicket(t.id, { status: 'closed' })}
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
