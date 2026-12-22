import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  MessageCircle,
  MessageSquareOff,
  Send,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { dataService } from '../services/dataService';
import { Tenant } from '../types/domain';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import styles from './HomePage.module.css';

const OWNER_WHATSAPP =
  (import.meta.env.VITE_OWNER_WHATSAPP as string | undefined)?.trim() || '5491100000000';

export function HomePage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [prospectName, setProspectName] = useState('');
  const [prospectBusiness, setProspectBusiness] = useState('');
  const [prospectCategory, setProspectCategory] = useState('Reparación TV / Electrónica');
  const [prospectPhone, setProspectPhone] = useState('');
  const [prospectNote, setProspectNote] = useState('');
  const [sentInquiry, setSentInquiry] = useState<{
    name: string;
    business: string;
    category: string;
    phone: string;
    note: string;
  } | null>(null);

  useEffect(() => {
    dataService.listTenants().then(setTenants);
  }, []);

  const handleProspectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prospectName.trim() || !prospectPhone.trim()) return;

    const payload = {
      name: prospectName.trim(),
      business: prospectBusiness.trim() || 'Mi negocio / servicio',
      category: prospectCategory,
      phone: prospectPhone.trim(),
      note: prospectNote.trim(),
    };

    const masterTenant = tenants[0];
    if (masterTenant) {
      await dataService
        .createTicket(masterTenant, {
          customerName: `[PROSPECTO ZEROCAOS] ${payload.name}`,
          customerPhone: payload.phone,
          answers: {
            negocio: payload.business,
            rubro: payload.category,
            consulta: payload.note || 'Quiero implementar ZeroCaos para mi negocio.',
          },
        })
        .catch(() => undefined);
    }

    setSentInquiry(payload);
  };

  const prospectWaUrl = sentInquiry
    ? buildWhatsAppUrl(
        OWNER_WHATSAPP,
        [
          `Hola! Soy *${sentInquiry.name}* (${sentInquiry.business} - ${sentInquiry.category}).`,
          `Quiero consultar para implementar *ZeroCaos* y dejar de perder mensajes en WhatsApp.`,
          sentInquiry.note ? `Detalle: ${sentInquiry.note}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      )
    : '#';

  return (
    <main className={styles.Home}>
      <div className={styles.Home__container}>
        <nav className={styles.Home__nav}>
          <span className={styles.Home__brand}>ZeroCaos</span>
          <div className={styles.Home__navLinks}>
            <a href="#como-funciona" className={styles.Home__navLink}>
              Cómo funciona
            </a>
            <a href="#solicitar" className={styles.Home__navLink}>
              Quiero ZeroCaos
            </a>
            <Link to="/t/masterled" className={styles.Home__navCta}>
              Ver Demo en vivo
            </Link>
          </div>
        </nav>

        <header className={styles.Home__hero}>
          <span className={styles.Home__pill}>
            <Sparkles size={14} />
            ZeroCaos · Plataforma Multi-Tenant para Técnicos y Profesionales
          </span>
          <h1 className={styles.Home__title}>
            Cero mensajes colgados en WhatsApp.
            <span className={styles.Home__accent}> Consultas ordenadas desde el primer clic.</span>
          </h1>
          <p className={styles.Home__subtitle}>
            Si tus videos o recomendaciones te traen decenas de mensajes por día y no llegás a
            contestar todo, ZeroCaos filtra cada consulta en 3 pasos, muestra tu dirección al
            instante y guarda todo en un panel para responder por WhatsApp en 1 clic.
          </p>

          <div className={styles.Home__ctaGroup}>
            <Link to="/t/masterled" className={styles.Home__primaryCta}>
              Probar Demo Master Led Service TV
              <ArrowRight size={18} />
            </Link>
            <Link to="/admin?tenant=masterled" className={styles.Home__secondaryCta}>
              Abrir Panel del Técnico
            </Link>
          </div>
        </header>

        <section id="como-funciona" className={styles.Home__features}>
          <article className={styles.Home__featureCard}>
            <MessageSquareOff size={22} className={styles.Home__featureIcon} />
            <h2>1. Adiós "¿Dirección?" y "No respondés"</h2>
            <p>
              Tu link único muestra ubicación con Google Maps y horarios arriba de todo antes de que
              el cliente escriba.
            </p>
          </article>

          <article className={styles.Home__featureCard}>
            <Smartphone size={22} className={styles.Home__featureIcon} />
            <h2>2. Ningún mensaje queda colgado</h2>
            <p>
              El cliente carga equipo, falla y foto. Aunque cierre WhatsApp, su pedido queda
              guardado en tu bandeja de Pendientes.
            </p>
          </article>

          <article className={styles.Home__featureCard}>
            <Layers size={22} className={styles.Home__featureIcon} />
            <h2>3. Multi-Tenant para cualquier rubro</h2>
            <p>
              Adaptable a talleres de TV, refrigeración, celulares, mecánica, estética o turnos
              profesionales.
            </p>
          </article>
        </section>

        <section id="solicitar" className={styles.Home__leadSection}>
          <div className={styles.Home__leadInfo}>
            <span className={styles.Home__pill}>Sumá tu negocio a ZeroCaos</span>
            <h2 className={styles.Home__leadTitle}>
              ¿Querés este sistema funcionando con tu marca y tu WhatsApp?
            </h2>
            <p className={styles.Home__leadDesc}>
              Dejanos tus datos y te armamos tu enlace personalizado (ej.{' '}
              <code>/t/tu-taller</code>) con las preguntas de tu rubro listas para poner en
              Facebook, Instagram, TikTok y tu mensaje automático de WhatsApp.
            </p>
            <ul className={styles.Home__leadList}>
              <li>Enlace propio listo en el día</li>
              <li>Panel de órdenes Pendientes / En taller / Listos</li>
              <li>Aviso automático al cliente por WhatsApp en 1 clic</li>
            </ul>
          </div>

          <div className={styles.Home__leadCard}>
            {sentInquiry ? (
              <div className={styles.Home__leadSuccess}>
                <CheckCircle2 size={36} className={styles.Home__featureIcon} />
                <h3>¡Consulta registrada!</h3>
                <p>
                  Gracias <strong>{sentInquiry.name}</strong>. Ya guardamos tu pedido. Tocá el
                  botón para hablar directo por WhatsApp y activar tu enlace:
                </p>
                <a
                  href={prospectWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.Home__primaryCta}
                >
                  <MessageCircle size={18} />
                  Hablar por WhatsApp ahora
                </a>
                <button
                  type="button"
                  className={styles.Home__resetLink}
                  onClick={() => {
                    setSentInquiry(null);
                    setProspectName('');
                    setProspectBusiness('');
                    setProspectPhone('');
                    setProspectNote('');
                  }}
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form className={styles.Home__leadForm} onSubmit={handleProspectSubmit}>
                <h3>Solicitá tu demo personalizada</h3>

                <label className={styles.Home__field}>
                  <span>Tu nombre *</span>
                  <input
                    required
                    placeholder="Ej: Martín Gómez"
                    value={prospectName}
                    onChange={(e) => setProspectName(e.target.value)}
                  />
                </label>

                <label className={styles.Home__field}>
                  <span>Nombre de tu taller o servicio</span>
                  <input
                    placeholder="Ej: ElectroService Zona Sur"
                    value={prospectBusiness}
                    onChange={(e) => setProspectBusiness(e.target.value)}
                  />
                </label>

                <label className={styles.Home__field}>
                  <span>Rubro</span>
                  <select
                    value={prospectCategory}
                    onChange={(e) => setProspectCategory(e.target.value)}
                  >
                    <option value="Reparación TV / Electrónica">Reparación TV / Electrónica</option>
                    <option value="Aires Acondicionados / Refrigeración">
                      Aires Acondicionados / Refrigeración
                    </option>
                    <option value="Celulares / PC">Celulares / PC</option>
                    <option value="Mecánica / Taller Automotor">
                      Mecánica / Taller Automotor
                    </option>
                    <option value="Otro servicio o profesión">Otro servicio o profesión</option>
                  </select>
                </label>

                <label className={styles.Home__field}>
                  <span>Tu WhatsApp *</span>
                  <input
                    required
                    type="tel"
                    placeholder="Ej: 11 5566 7788"
                    value={prospectPhone}
                    onChange={(e) => setProspectPhone(e.target.value)}
                  />
                </label>

                <label className={styles.Home__field}>
                  <span>Contanos qué necesitás (opcional)</span>
                  <textarea
                    rows={2}
                    placeholder="Ej: Me escriben mucho por Instagram y no llego a responder..."
                    value={prospectNote}
                    onChange={(e) => setProspectNote(e.target.value)}
                  />
                </label>

                <button type="submit" className={styles.Home__submitBtn}>
                  <Send size={16} />
                  Quiero mi enlace ZeroCaos
                </button>
              </form>
            )}
          </div>
        </section>

        <section className={styles.Home__tenants}>
          <div className={styles.Home__tenantsHeader}>
            <h2>Negocios activos en la plataforma</h2>
            <Link to="/admin/settings?tenant=masterled" className={styles.Home__addLink}>
              + Crear nuevo negocio
            </Link>
          </div>

          <div className={styles.Home__tenantsGrid}>
            {tenants.map((t) => (
              <div key={t.id} className={styles.Home__tenantCard}>
                <div>
                  <span className={styles.Home__tenantSlug}>/t/{t.slug}</span>
                  <h3>{t.name}</h3>
                  <p>{t.address}</p>
                </div>
                <div className={styles.Home__tenantActions}>
                  <Link to={`/t/${t.slug}`} className={styles.Home__tenantBtn}>
                    Formulario cliente
                  </Link>
                  <Link to={`/admin?tenant=${t.slug}`} className={styles.Home__tenantBtnAlt}>
                    Panel técnico
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
