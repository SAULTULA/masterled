import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  KeyRound,
  Lock,
  MessageCircle,
  PauseCircle,
  PlayCircle,
  Plus,
  Save,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CATEGORY_PRESETS } from '../data/presets';
import { dataService } from '../services/dataService';
import { ProspectLead, ProspectStatus, Tenant, TenantCategory } from '../types/domain';
import { formatTimeAgo } from '../utils/time';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import styles from './SuperAdminPage.module.css';

const EXPECTED_AUTH_HASH =
  (import.meta.env.VITE_SUPERADMIN_HASH as string | undefined)?.trim() ||
  '8f921e1eb4a4ac10b1cd1bf176cbb1cbdac8b9d72f3ff8541195d8ab6b7d078d';

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generatePassword(slug: string): string {
  const prefix = slug.replace(/[^a-z0-9]/gi, '').slice(0, 4).toLowerCase() || 'zc';
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${num}`;
}

export function SuperAdminPage() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('zerocaos_superadmin_ok') === '1',
  );
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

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
  const [newPassword, setNewPassword] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  // Modal editar cliente
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editSchedule, setEditSchedule] = useState('');
  const [editCategory, setEditCategory] = useState<TenantCategory>('tv_electronics');
  const [editPassword, setEditPassword] = useState('');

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

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const hash = await sha256Hex(`${usernameInput.trim().toLowerCase()}:${passwordInput}`);
    if (hash === EXPECTED_AUTH_HASH) {
      sessionStorage.setItem('zerocaos_superadmin_ok', '1');
      setUnlocked(true);
      setAuthError(false);
    } else {
      setAuthError(true);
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
        adminPassword: newPassword.trim() || generatePassword(newSlug),
      });
      setNewName('');
      setNewSlug('');
      setNewPhone('');
      setNewAddress('');
      setNewPassword('');
      await loadAll();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'No se pudo crear el cliente.');
    }
  };

  const openEditModal = (t: Tenant) => {
    setEditingTenant(t);
    setEditName(t.name);
    setEditPhone(t.whatsappPhone);
    setEditAddress(t.address);
    setEditSchedule(t.scheduleText);
    setEditCategory(t.category);
    setEditPassword(t.adminPassword ?? '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTenant) return;
    const preset = CATEGORY_PRESETS[editCategory];
    await dataService.updateTenant(editingTenant.id, {
      name: editName.trim(),
      whatsappPhone: editPhone.trim(),
      address: editAddress.trim(),
      scheduleText: editSchedule.trim(),
      category: editCategory,
      adminPassword: editPassword.trim(),
      formSchema: editCategory !== editingTenant.category ? preset.formSchema : editingTenant.formSchema,
    });
    setEditingTenant(null);
    await loadAll();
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
    const lines = [
      `¡Hola *${tenant.name}*! Ya tenés activo tu sistema *ZeroCaos* para no perder más mensajes.`,
      '',
      `🔗 *Link para pegar en tus redes y WhatsApp:*`,
      `${origin}/t/${tenant.slug}`,
      '',
      `📋 *Tu panel para ver consultas y avisar en 1 clic:*`,
      `${origin}/admin?tenant=${tenant.slug}`,
    ];
    if (tenant.adminPassword) {
      lines.push(`🔑 *Tu contraseña del panel:* ${tenant.adminPassword}`);
    }
    return lines.join('\n');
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
          <p>Ingresá tus credenciales de administrador para gestionar clientes y prospectos.</p>
          <input
            type="text"
            placeholder="Usuario"
            autoComplete="username"
            className={styles.Super__authInput}
            value={usernameInput}
            onChange={(e) => {
              setUsernameInput(e.target.value);
              setAuthError(false);
            }}
            autoFocus
          />
          <input
            type="password"
            placeholder="Contraseña"
            autoComplete="current-password"
            className={styles.Super__authInput}
            value={passwordInput}
            onChange={(e) => {
              setPasswordInput(e.target.value);
              setAuthError(false);
            }}
          />
          {authError && <span className={styles.Super__error}>Usuario o contraseña incorrectos</span>}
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
                  <div className={styles.Super__passWrap}>
                    <input
                      placeholder="Contraseña del panel (opcional)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className={styles.Super__genBtn}
                      onClick={() => setNewPassword(generatePassword(newSlug || newName))}
                      title="Generar contraseña"
                    >
                      <KeyRound size={14} />
                      Generar
                    </button>
                  </div>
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
                const origin = window.location.origin;
                const publicUrl = `${origin}/t/${t.slug}`;
                const adminUrl = `${origin}/admin?tenant=${t.slug}`;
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
                          {t.adminPassword && (
                            <span className={styles.Super__passBadge}>
                              <KeyRound size={11} />
                              Clave: {t.adminPassword}
                            </span>
                          )}
                        </div>
                        <h3 className={styles.Super__itemName}>{t.name}</h3>
                        <p className={styles.Super__itemMeta}>
                          {t.address} · WhatsApp: {t.whatsappPhone}
                        </p>
                        <p className={styles.Super__linksMeta}>
                          <span>Redes: {publicUrl}</span>
                          <span>Panel: {adminUrl}</span>
                        </p>
                      </div>

                      <div className={styles.Super__itemActions}>
                        <button
                          type="button"
                          className={styles.Super__actionBtn}
                          onClick={() => openEditModal(t)}
                        >
                          <Edit3 size={14} />
                          Editar
                        </button>

                        <button
                          type="button"
                          className={styles.Super__actionBtn}
                          onClick={() => handleCopyOnboarding(t)}
                        >
                          {copiedId === t.id ? <Check size={14} /> : <Copy size={14} />}
                          {copiedId === t.id ? 'Copiado' : 'Copiar accesos'}
                        </button>

                        <a
                          href={waOnboardingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.Super__waBtn}
                        >
                          <MessageCircle size={14} />
                          Enviar por WhatsApp
                        </a>

                        <Link to={`/t/${t.slug}`} className={styles.Super__actionBtn}>
                          <ExternalLink size={14} />
                          Redes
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

      {editingTenant && (
        <div className={styles.Super__modalBackdrop} role="dialog" aria-modal="true">
          <form className={styles.Super__modal} onSubmit={handleSaveEdit}>
            <div className={styles.Super__modalHeader}>
              <h2>Editar: {editingTenant.name}</h2>
              <button
                type="button"
                className={styles.Super__actionBtn}
                onClick={() => setEditingTenant(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className={styles.Super__formGrid}>
              <label className={styles.Super__modalField}>
                <span>Nombre</span>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} required />
              </label>

              <label className={styles.Super__modalField}>
                <span>WhatsApp</span>
                <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} required />
              </label>

              <label className={styles.Super__modalField}>
                <span>Dirección</span>
                <input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
              </label>

              <label className={styles.Super__modalField}>
                <span>Horarios</span>
                <input value={editSchedule} onChange={(e) => setEditSchedule(e.target.value)} />
              </label>

              <label className={styles.Super__modalField}>
                <span>Rubro</span>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as TenantCategory)}
                >
                  {Object.values(CATEGORY_PRESETS).map((p) => (
                    <option key={p.category} value={p.category}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.Super__modalField}>
                <span>Contraseña del panel (dejar vacío para sin clave)</span>
                <div className={styles.Super__passWrap}>
                  <input
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Ej: ml2026"
                  />
                  <button
                    type="button"
                    className={styles.Super__genBtn}
                    onClick={() => setEditPassword(generatePassword(editingTenant.slug))}
                  >
                    <KeyRound size={14} />
                    Generar
                  </button>
                </div>
              </label>
            </div>

            <div className={styles.Super__modalFooter}>
              <button type="submit" className={styles.Super__primaryBtn}>
                <Save size={16} />
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
