import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { TriageWizard } from '../components/TriageWizard';
import { dataService } from '../services/dataService';
import { Tenant } from '../types/domain';
import styles from './PublicTriagePage.module.css';

export function PublicTriagePage() {
  const { slug = 'masterled' } = useParams();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    dataService.getTenantBySlug(slug).then((found) => {
      if (!active) return;
      setTenant(found);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className={styles.Page}>
        <div className={styles.Page__container}>
          <p className={styles.Page__loading}>Cargando taller...</p>
        </div>
      </main>
    );
  }

  if (!tenant) {
    return (
      <main className={styles.Page}>
        <div className={styles.Page__container}>
          <div className={styles.Page__notFound}>
            <h1>Negocio no encontrado</h1>
            <p>El enlace "{slug}" no existe o está desactivado.</p>
            <Link to="/" className={styles.Page__backHome}>
              <ArrowLeft size={16} />
              Volver al inicio de ZeroCaos
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className={styles.Page}
      style={{ '--tenant-accent': tenant.accentColor } as React.CSSProperties}
    >
      <div className={styles.Page__container}>
        <div className={styles.Page__topNav}>
          <Link to="/" className={styles.Page__brandLink}>
            ZeroCaos
          </Link>
          <Link to={`/admin?tenant=${tenant.slug}`} className={styles.Page__adminLink}>
            Soy el técnico (Ir al panel)
          </Link>
        </div>

        <header className={styles.Page__header}>
          <span className={styles.Page__badge}>
            <ShieldCheck size={14} />
            Respuesta garantizada · Sin mensajes colgados
          </span>
          <h1 className={styles.Page__title}>{tenant.name}</h1>
          <p className={styles.Page__tagline}>{tenant.tagline}</p>

          <div className={styles.Page__infoGrid}>
            <a
              href={tenant.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.Page__infoCard}
            >
              <MapPin size={18} className={styles.Page__infoIcon} />
              <div>
                <span className={styles.Page__infoLabel}>Ubicación (Ver en Maps)</span>
                <strong className={styles.Page__infoValue}>{tenant.address}</strong>
              </div>
            </a>

            <div className={styles.Page__infoCard}>
              <Clock size={18} className={styles.Page__infoIcon} />
              <div>
                <span className={styles.Page__infoLabel}>Horarios de atención</span>
                <strong className={styles.Page__infoValue}>{tenant.scheduleText}</strong>
              </div>
            </div>
          </div>
        </header>

        <TriageWizard tenant={tenant} />
      </div>
    </main>
  );
}
