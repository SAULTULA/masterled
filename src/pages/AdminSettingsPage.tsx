import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, RotateCcw, Save } from 'lucide-react';
import { CATEGORY_PRESETS } from '../data/presets';
import { dataService } from '../services/dataService';
import { Tenant, TenantCategory } from '../types/domain';
import styles from './AdminSettingsPage.module.css';

export function AdminSettingsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const slugParam = searchParams.get('tenant') ?? 'masterled';

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [name, setName] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [address, setAddress] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [scheduleText, setScheduleText] = useState('');
  const [accentColor, setAccentColor] = useState('#22c55e');
  const [category, setCategory] = useState<TenantCategory>('tv_electronics');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Nuevo tenant multi-tenant
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newCategory, setNewCategory] = useState<TenantCategory>('general_service');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newSchedule, setNewSchedule] = useState('Lun a Vie 9:00 a 18:00 hs');
  const [newError, setNewError] = useState<string | null>(null);

  useEffect(() => {
    dataService.getTenantBySlug(slugParam).then((found) => {
      if (!found) return;
      setTenant(found);
      setName(found.name);
      setWhatsappPhone(found.whatsappPhone);
      setAddress(found.address);
      setMapsUrl(found.mapsUrl);
      setScheduleText(found.scheduleText);
      setAccentColor(found.accentColor);
      setCategory(found.category);
    });
  }, [slugParam]);

  const handleSaveTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant) return;
    const preset = CATEGORY_PRESETS[category];
    const updated = await dataService.updateTenant(tenant.id, {
      name,
      whatsappPhone,
      address,
      mapsUrl,
      scheduleText,
      accentColor,
      category,
      formSchema: category !== tenant.category ? preset.formSchema : tenant.formSchema,
    });
    setTenant(updated);
    setSavedMsg('Configuración guardada correctamente.');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewError(null);
    if (!newName.trim() || !newSlug.trim() || !newPhone.trim()) {
      setNewError('Completá nombre, enlace (slug) y WhatsApp.');
      return;
    }
    try {
      const created = await dataService.createTenant({
        name: newName,
        slug: newSlug,
        category: newCategory,
        whatsappPhone: newPhone,
        address: newAddress || 'A coordinar',
        scheduleText: newSchedule,
      });
      navigate(`/admin?tenant=${created.slug}`);
    } catch (err) {
      setNewError(err instanceof Error ? err.message : 'No se pudo crear el negocio.');
    }
  };

  if (!tenant) {
    return (
      <main className={styles.Settings}>
        <div className={styles.Settings__container}>Cargando configuración...</div>
      </main>
    );
  }

  return (
    <main
      className={styles.Settings}
      style={{ '--tenant-accent': accentColor } as React.CSSProperties}
    >
      <div className={styles.Settings__container}>
        <div className={styles.Settings__topBar}>
          <Link to={`/admin?tenant=${tenant.slug}`} className={styles.Settings__backLink}>
            <ArrowLeft size={16} />
            Volver al panel de {tenant.name}
          </Link>

          <button
            type="button"
            className={styles.Settings__resetBtn}
            onClick={() => {
              dataService.resetDemoData();
              navigate('/admin?tenant=masterled');
            }}
          >
            <RotateCcw size={14} />
            Restaurar datos demo
          </button>
        </div>

        <section className={styles.Settings__card}>
          <h1 className={styles.Settings__title}>Configuración del negocio ({tenant.slug})</h1>
          <form className={styles.Settings__form} onSubmit={handleSaveTenant}>
            <div className={styles.Settings__grid}>
              <label className={styles.Settings__field}>
                <span>Nombre del taller / profesional</span>
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </label>

              <label className={styles.Settings__field}>
                <span>WhatsApp receptor (con código país)</span>
                <input value={whatsappPhone} onChange={(e) => setWhatsappPhone(e.target.value)} />
              </label>

              <label className={styles.Settings__field}>
                <span>Dirección visible</span>
                <input value={address} onChange={(e) => setAddress(e.target.value)} />
              </label>

              <label className={styles.Settings__field}>
                <span>Link de Google Maps</span>
                <input value={mapsUrl} onChange={(e) => setMapsUrl(e.target.value)} />
              </label>

              <label className={styles.Settings__field}>
                <span>Horarios de atención</span>
                <input value={scheduleText} onChange={(e) => setScheduleText(e.target.value)} />
              </label>

              <label className={styles.Settings__field}>
                <span>Rubro / Preset de formulario</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TenantCategory)}
                >
                  {Object.values(CATEGORY_PRESETS).map((preset) => (
                    <option key={preset.category} value={preset.category}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.Settings__field}>
                <span>Color de marca</span>
                <input
                  type="color"
                  className={styles.Settings__colorInput}
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                />
              </label>
            </div>

            {savedMsg && <p className={styles.Settings__success}>{savedMsg}</p>}

            <button type="submit" className={styles.Settings__saveBtn}>
              <Save size={16} />
              Guardar cambios
            </button>
          </form>
        </section>

        <section className={styles.Settings__card}>
          <h2 className={styles.Settings__subtitle}>Crear nuevo negocio (Multi-Tenant)</h2>
          <p className={styles.Settings__hint}>
            Sumá otro técnico o profesional con su propio link público y su propio panel aislado.
          </p>

          <form className={styles.Settings__form} onSubmit={handleCreateTenant}>
            <div className={styles.Settings__grid}>
              <label className={styles.Settings__field}>
                <span>Nombre del negocio</span>
                <input
                  placeholder="Ej: CeluFix Quilmes"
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
              </label>

              <label className={styles.Settings__field}>
                <span>Enlace público (/t/...)</span>
                <input
                  placeholder="celufix-quilmes"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                />
              </label>

              <label className={styles.Settings__field}>
                <span>Rubro (carga preguntas automáticas)</span>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TenantCategory)}
                >
                  {Object.values(CATEGORY_PRESETS).map((preset) => (
                    <option key={preset.category} value={preset.category}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.Settings__field}>
                <span>WhatsApp</span>
                <input
                  placeholder="54911..."
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                />
              </label>

              <label className={styles.Settings__field}>
                <span>Dirección</span>
                <input
                  placeholder="Av. Mitre 1200, Quilmes"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                />
              </label>

              <label className={styles.Settings__field}>
                <span>Horarios</span>
                <input value={newSchedule} onChange={(e) => setNewSchedule(e.target.value)} />
              </label>
            </div>

            {newError && <p className={styles.Settings__error}>{newError}</p>}

            <button type="submit" className={styles.Settings__saveBtn}>
              <Plus size={16} />
              Crear negocio y abrir su panel
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
