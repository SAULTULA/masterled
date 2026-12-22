import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Lock,
  MessageCircle,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { CATEGORY_PRESETS } from '../data/presets';
import { dataService } from '../services/dataService';
import { ProspectLead, ProspectStatus, Tenant, TenantCategory } from '../types/domain';
import { formatTimeAgo } from '../utils/time';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import styles from './SuperAdminPage.module.css';

const SUPERADMIN_PIN =
  (import.meta.env.VITE_SUPERADMIN_PIN as string | undefined)?.trim() || '2026';

export function SuperAdminPage() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('zerocaos_superadmin_ok') === '1',
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [tab, setTab] = useState<'tenants' | 'prospects'>('tenants');
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [prospects, setProspects] = useState<ProspectLead[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form crear cliente
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newCategory, setNewCategory] = useState<TenantCategory>('tv_electronics');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newSchedule, setNewSchedule] = useState('Lun a Vie 9:00 a 18:00 hs');
  const [createError, setCreateError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [tList, pList] = await Promise.all([
      dataService.listAllTenants(),
      dataService.listProspects(),
    ]);
    setTenants(tList);
    setProspects(pList);
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadAll();
    }
  }, [unlocked, loadAll]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === SUPERADMIN_PIN) {
      sessionStorage.setItem('zerocaos_superadmin_ok', '1');
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!newName.trim() || !newSlug.trim() || !newPhone.trim()) {
      setCreateError('Completá nombre, slug y WhatsApp del cliente.');
      return;
    }
    try {
      await dataService.createTenant({
        name: newName,
        slug: newSlug,
        category: newCategory,
        whatsappPhone: newPhone,
        address: newAddress || 'A coordinar',
        scheduleText: newSchedule,
      });
      setNewName('');
      setNewSlug('');
      setNewPhone('');
      setNewAddress('');
      await loadAll();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No se pudo crear el cliente.');
    }
  };

  const handleToggleActive = async (tenant: Tenant) => {
    await dataService.toggleTenantActive(tenant.id, !tenant.isActive);
    await loadAll();
  };

  const handleDeleteTenant = async (tenant: Tenant) => {
    if (!window.confirm(`¿Eliminar definitivamente a "${tenant.name}" y sus consultas?`)) return;
    await dataService.deleteTenant(tenant.id);
    await loadAll();
  };

  const buildClientOnboardingMessage = (tenant: Tenant) => {
    const origin = window.location.origin;
    return [
      `¡Hola *${tenant.name}*! Ya tenés activo tu sistema *ZeroCaos* para no perder más mensajes.`,
      '',
      `🔗 *Link para tus clientes* (ponelo en Instagram, Facebook, TikTok y en tu mensaje automático de WhatsApp):`,
      `${origin}/t/${tenant.slug}`,
      '',
      `📋 *Tu panel para ver consultas y avisar por WhatsApp en 1 clic:*`,
      `${origin}/admin?tenant=${tenant.slug}`,
      '',
      `⚙️ *Editar tus datos/horarios:*`,
      `${origin}/admin/settings?tenant=${tenant.slug}`,
    ].join('\n');
  };

  const handleCopyOnboarding = async (tenant: Tenant) => {
    await navigator.clipboard.writeText(buildClientOnboardingMessage(tenant));
    setCopiedId(tenant.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleProspectStatus = async (lead: ProspectLead, status: ProspectStatus) => {
    await dataService.updateProspectStatus(lead.id, status);
    await loadAll();
  };

  if (!unlocked) {
    return (
      <main className={styles.Super}>
        <form className={styles.Super__lockCard} onSubmit={handleUnlock}>
          <div className={styles.Super__lockIcon}>
            <Lock size={28} />
          </div>
          <h1>Panel Dueño · KSM Servicios</h1>
          <p>Ingresá tu PIN de administrador de ZeroCaos para gestionar clientes y prospectos.</p>
          <input
            type="password"
            placeholder="PIN de acceso"
            className={styles.Super__pinInput}
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value);
              setPinError(false);
            }}
            autoFocus
          />
          {pinError && <span className={styles.Super__error}>PIN incorrecto</span>}
          <button type="submit" className={styles.Super__primaryBtn}>
            Entrar al panel
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className={styles.Super}>
      <div className={styles.Super__container}>
        <header className={styles.Super__header}>
          <div>
            <Link to="/" className={styles.Super__brand}>
              ZeroCaos · KSM Servicios
            </Link>
            <h1 className={styles.Super__title}>Control Central de Clientes y Prospectos</h1>
          </div>

          <div className={styles.Super__tabs}>
            <button
              type="button"
              className={`${styles.Super__tab} ${
                tab === 'tenants' ? styles['Super__tab--active'] : ''
              }`}
              onClick={() => setTab('tenants')}
            >
              <Users size={16} />
              Clientes ({tenants.length})
            </button>
            <button
              type="button"
              className={`${styles.Super__tab} ${
                tab === 'prospects' ? styles['Super__tab--active'] : ''
              }`}
              onClick={() => setTab('prospects')}
            >
              <MessageCircle size={16} />
              Consultas de la Landing ({prospects.length})
            </button>
          </div>
        </header>

        {tab === 'tenants' && (
          <div className={styles.Super__content}>
            <section className={styles.Super__card}>
              <h2 className={styles.Super__cardTitle}>Dar de alta nuevo cliente</h2>
              <form className={styles.Super__form} onSubmit={handleCreateClient}>
                <div className={styles.Super__formGrid}>
                  <input
                    placeholder="Nombre del negocio *"
                    value={newName}
                    onChange={(e) => {
                      setNewName(e.target.value);
                      if (!newSlug) {
                        setNewSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, ''),
                        );
                      }
                    }}
                  />
                  <input
                    placeholder="Slug URL (ej: taller-sur) *"
                    value={newSlug}
                    onChange={(e) => setNewSlug(e.target.value)}
                  />
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TenantCategory)}
                  >
                    {Object.values(CATEGORY_PRESETS).map((p) => (
                      <option key={p.category} value={p.category}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="WhatsApp cliente (54911...) *"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                  />
                  <input
                    placeholder="Dirección / Zona"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                  />
                  <input
                    placeholder="Horarios"
                    value={newSchedule}
                    onChange={(e) => setNewSchedule(e.target.value)}
                  />
                </div>
                {createError && <p className={styles.Super__error}>{createError}</p>}
                <button type="submit" className={styles.Super__primaryBtn}>
                  <Plus size={16} />
                  Crear cliente
                </button>
              </form>
            </section>

            <section className={styles.Super__list}>
              {tenants.map((t) => {
                const waOnboardingUrl = buildWhatsAppUrl(
                  t.whatsappPhone,
                  buildClientOnboardingMessage(t),
                );
                return (
                  <article key={t.id} className={styles.Super__itemCard}>
                    <div className={styles.Super__itemTop}>
                      <div>
                        <div className={styles.Super__itemBadges}>
                          <span className={styles.Super__slug}>/t/{t.slug}</span>
                          <span
                            className={`${styles.Super__statusBadge} ${
                              t.isActive
                                ? styles['Super__statusBadge--active']
                                : styles['Super__statusBadge--paused']
                            }`}
                          >
                            {t.isActive ? 'Activo' : 'Suspendido'}
                          </span>
                        </div>
                        <h3 className={styles.Super__itemName}>{t.name}</h3>
                        <p className={styles.Super__itemMeta}>
                          {t.address} · WhatsApp: {t.whatsappPhone}
                        </p>
                      </div>

                      <div className={styles.Super__itemActions}>
                        <button
                          type="button"
                          className={styles.Super__actionBtn}
                          onClick={() => handleCopyOnboarding(t)}
                        >
                          {copiedId === t.id ? <Check size={14} /> : <Copy size={14} />}
                          {copiedId === t.id ? 'Info copiada' : 'Copiar accesos'}
                        </button>

                        <a
                          href={waOnboardingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.Super__waBtn}
                        >
                          <MessageCircle size={14} />
                          Enviar info por WhatsApp
                        </a>

                        <Link to={`/t/${t.slug}`} className={styles.Super__actionBtn}>
                          <ExternalLink size={14} />
                          Formulario
                        </Link>

                        <Link to={`/admin?tenant=${t.slug}`} className={styles.Super__actionBtn}>
                          Panel
                        </Link>

                        <button
                          type="button"
                          className={styles.Super__actionBtn}
                          onClick={() => handleToggleActive(t)}
                        >
                          {t.isActive ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
                          {t.isActive ? 'Suspender' : 'Habilitar'}
                        </button>

                        <button
                          type="button"
                          className={styles.Super__deleteBtn}
                          onClick={() => handleDeleteTenant(t)}
                          title="Eliminar cliente"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        )}

        {tab === 'prospects' && (
          <section className={styles.Super__list}>
            {prospects.length === 0 ? (
              <div className={styles.Super__empty}>
                Todavía no entraron consultas desde el formulario de la landing.
              </div>
            ) : (
              prospects.map((lead) => {
                const replyUrl = buildWhatsAppUrl(
                  lead.phone,
                  `¡Hola ${lead.name}! Vi tu consulta en ZeroCaos para ${lead.business} (${lead.category}). ¿Te paso la demo funcionando para que veas cómo queda?`,
                );
                return (
                  <article key={lead.id} className={styles.Super__itemCard}>
                    <div className={styles.Super__itemTop}>
                      <div>
                        <span className={styles.Super__slug}>
                          {lead.category} · {formatTimeAgo(lead.createdAt)}
                        </span>
                        <h3 className={styles.Super__itemName}>
                          {lead.name} — {lead.business}
                        </h3>
                        <p className={styles.Super__itemMeta}>
                          WhatsApp: {lead.phone}
                          {lead.note ? ` · "${lead.note}"` : ''}
                        </p>
                      </div>

                      <div className={styles.Super__itemActions}>
                        <select
                          aria-label="Estado del prospecto"
                          className={styles.Super__select}
                          value={lead.status}
                          onChange={(e) =>
                            handleProspectStatus(lead, e.target.value as ProspectStatus)
                          }
                        >
                          <option value="new">Nuevo</option>
                          <option value="contacted">Contactado</option>
                          <option value="converted">Cliente activo</option>
                        </select>

                        <a
                          href={replyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.Super__waBtn}
                          onClick={() => handleProspectStatus(lead, 'contacted')}
                        >
                          <MessageCircle size={14} />
                          Responder por WhatsApp
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}
      </div>
    </main>
  );
}
