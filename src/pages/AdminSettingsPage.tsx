import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { CATEGORY_PRESETS } from '../data/presets';
import { dataService } from '../services/dataService';
import { Tenant, TenantCategory } from '../types/domain';
import styles from './AdminSettingsPage.module.css';

export function AdminSettingsPage() {
  const [searchParams] = useSearchParams();
  const slugParam = searchParams.get('tenant') ?? '';

  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [name, setName] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [address, setAddress] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [scheduleText, setScheduleText] = useState('');
  const [accentColor, setAccentColor] = useState('#22c55e');
  const [category, setCategory] = useState<TenantCategory>('tv_electronics');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!slugParam) return;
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
        </div>

        <section className={styles.Settings__card}>
          <h1 className={styles.Settings__title}>Configuración de {tenant.name}</h1>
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
      </div>
    </main>
  );
}
