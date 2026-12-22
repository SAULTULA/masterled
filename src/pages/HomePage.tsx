import React, { useState } from 'react';
import {
  ArrowDown,
  CheckCircle2,
  KeyRound,
  Layers,
  MessageCircle,
  MessageSquareOff,
  Send,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { dataService } from '../services/dataService';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import styles from './HomePage.module.css';

const OWNER_WHATSAPP =
  (import.meta.env.VITE_OWNER_WHATSAPP as string | undefined)?.trim() || '5491100000000';

const RUBROS = [
  'Talleres de TV y Electrónica',
  'Aires Acondicionados y Refrigeración',
  'Celulares, Tablets y Notebooks',
  'Mecánica y Talleres Automotores',
  'Plomería, Gas y Electricidad',
  'Turnos y Servicios Profesionales',
];

export function HomePage() {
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

    await dataService
      .createProspect({
        name: payload.name,
        business: payload.business,
        category: payload.category,
        phone: payload.phone,
        note: payload.note,
      })
      .catch(() => undefined);

    setSentInquiry(payload);
  };

  const prospectWaUrl = sentInquiry
    ? buildWhatsAppUrl(
        OWNER_WHATSAPP,
        [
          `Hola! Soy *${sentInquiry.name}* (${sentInquiry.business} - ${sentInquiry.category}).`,
          `Quiero consultar para contratar *ZeroCaos* y dejar de perder mensajes en WhatsApp.`,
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
          <span className={styles.Home__brand}>
            ZeroCaos <small className={styles.Home__brandSub}>by KSM Servicios</small>
          </span>
          <div className={styles.Home__navLinks}>
            <a href="#como-funciona" className={styles.Home__navLink}>
              Cómo funciona
            </a>
            <a href="#rubros" className={styles.Home__navLink}>
              Rubros
            </a>
            <a href="#solicitar" className={styles.Home__navCta}>
              Solicitar ZeroCaos
            </a>
            <Link
              to="/superadmin"
              className={styles.Home__ownerDoor}
              title="Acceso KSM Servicios"
              aria-label="Acceso administrador KSM Servicios"
            >
              <KeyRound size={14} />
            </Link>
          </div>
        </nav>

        <header className={styles.Home__hero}>
          <span className={styles.Home__pill}>
            <Sparkles size={14} />
            ZeroCaos · Gestión inteligente de consultas para WhatsApp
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
            <a href="#solicitar" className={styles.Home__primaryCta}>
              Quiero ZeroCaos para mi negocio
              <ArrowDown size={18} />
            </a>
            <a href="#como-funciona" className={styles.Home__secondaryCta}>
              Cómo funciona
            </a>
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
            <h2>3. Respuestas y avisos en 1 clic</h2>
            <p>
              Pasá una orden a Presupuestado, En taller o Listo para retirar y avisá por WhatsApp
              sin redactar desde cero.
            </p>
          </article>
        </section>

        <section id="rubros" className={styles.Home__rubros}>
          <div className={styles.Home__rubrosHeader}>
            <Wrench size={18} className={styles.Home__featureIcon} />
            <h2>Adaptado a tu rubro desde el primer día</h2>
          </div>
          <div className={styles.Home__rubrosGrid}>
            {RUBROS.map((rubro) => (
              <div key={rubro} className={styles.Home__rubroChip}>
                {rubro}
              </div>
            ))}
          </div>
        </section>

        <section id="solicitar" className={styles.Home__leadSection}>
          <div className={styles.Home__leadInfo}>
            <span className={styles.Home__pill}>Contratar ZeroCaos</span>
            <h2 className={styles.Home__leadTitle}>
              ¿Querés este sistema funcionando con tu marca y tu WhatsApp?
            </h2>
            <p className={styles.Home__leadDesc}>
              Dejanos tus datos y te armamos tu enlace personalizado listo para poner en Facebook,
              Instagram, TikTok y en el mensaje automático de tu WhatsApp Business.
            </p>
            <ul className={styles.Home__leadList}>
              <li>Enlace propio con tu nombre, logo, dirección y horarios</li>
              <li>Formulario rápido adaptado a las fallas de tu rubro</li>
              <li>Panel privado para gestionar consultas y avisar en 1 clic</li>
            </ul>
          </div>

          <div className={styles.Home__leadCard}>
            {sentInquiry ? (
              <div className={styles.Home__leadSuccess}>
                <CheckCircle2 size={36} className={styles.Home__featureIcon} />
                <h3>¡Consulta registrada!</h3>
                <p>
                  Gracias <strong>{sentInquiry.name}</strong>. Ya guardamos tu pedido. Tocá el
                  botón para hablar directo por WhatsApp y coordinar tu alta:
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
                <h3>Consultá para activar tu cuenta</h3>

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

        <footer className={styles.Home__footer}>
          <div className={styles.Home__footerBrand}>
            <img
              src="/ksm.png"
              alt="KSM Servicios"
              className={styles.Home__footerLogo}
            />
            <a
              href="https://ksmservicios.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.Home__footerLink}
            >
              ksmservicios.com.ar
            </a>
          </div>
          <p className={styles.Home__footerCopy}>
            © {new Date().getFullYear()} KSM Servicios · Todos los derechos reservados.
          </p>
        </footer>
      </div>
    </main>
  );
}
