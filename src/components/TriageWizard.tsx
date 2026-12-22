import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, ImagePlus, MessageCircle } from 'lucide-react';
import { dataService } from '../services/dataService';
import { Tenant, Ticket } from '../types/domain';
import { buildInquiryWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';
import styles from './TriageWizard.module.css';

interface TriageWizardProps {
  tenant: Tenant;
}

export function TriageWizard({ tenant }: TriageWizardProps) {
  const totalSteps = tenant.formSchema.length + 1;
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [photoName, setPhotoName] = useState<string | undefined>();
  const [photoUrl, setPhotoUrl] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<Ticket | null>(null);

  const isContactStep = stepIndex === tenant.formSchema.length;
  const currentSchemaStep = tenant.formSchema[stepIndex];

  const handleFieldChange = (fieldId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    setError(null);
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const validateCurrentStep = (): boolean => {
    if (isContactStep) {
      if (!customerName.trim() || !customerPhone.trim()) {
        setError('Completá tu nombre y WhatsApp para poder responderte.');
        return false;
      }
      return true;
    }

    for (const field of currentSchemaStep.fields) {
      if (field.required && !answers[field.id]?.trim()) {
        setError(`Por favor completá: ${field.label}`);
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
  };

  const handleBack = () => {
    setError(null);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateCurrentStep()) return;
    setSubmitting(true);
    setError(null);
    try {
      const ticket = await dataService.createTicket(tenant, {
        customerName,
        customerPhone,
        answers,
        photoUrl,
        photoName,
      });
      setCreatedTicket(ticket);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos guardar tu consulta.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdTicket) {
    const waMessage = buildInquiryWhatsAppMessage(tenant, createdTicket);
    const waUrl = buildWhatsAppUrl(tenant.whatsappPhone, waMessage);

    return (
      <div className={styles.Wizard__success}>
        <div className={styles.Wizard__successIcon}>
          <CheckCircle2 size={36} />
        </div>
        <h2 className={styles.Wizard__successTitle}>¡Consulta registrada!</h2>
        <p className={styles.Wizard__successCode}>Código #{createdTicket.code}</p>
        <p className={styles.Wizard__successDesc}>
          Tu consulta ya quedó guardada en el panel de <strong>{tenant.name}</strong> para que no
          quede colgada. Tocá el botón de abajo para enviarla también por WhatsApp con todos los
          datos ordenados:
        </p>

        <a
          className={styles.Wizard__whatsappButton}
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={20} />
          Enviar por WhatsApp ahora
        </a>

        <button
          type="button"
          className={styles.Wizard__resetButton}
          onClick={() => {
            setCreatedTicket(null);
            setStepIndex(0);
            setAnswers({});
            setCustomerName('');
            setCustomerPhone('');
            setPhotoName(undefined);
            setPhotoUrl(undefined);
          }}
        >
          Hacer otra consulta
        </button>
      </div>
    );
  }

  return (
    <form className={styles.Wizard} onSubmit={handleSubmit}>
      <div className={styles.Wizard__progress}>
        <div className={styles.Wizard__progressMeta}>
          <span>
            Paso {stepIndex + 1} de {totalSteps}
          </span>
          <span>{Math.round(((stepIndex + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className={styles.Wizard__progressTrack}>
          <div
            className={styles.Wizard__progressBar}
            style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {!isContactStep && currentSchemaStep && (
        <div className={styles.Wizard__stepBody}>
          <h2 className={styles.Wizard__stepTitle}>{currentSchemaStep.title}</h2>
          {currentSchemaStep.subtitle && (
            <p className={styles.Wizard__stepSubtitle}>{currentSchemaStep.subtitle}</p>
          )}

          {currentSchemaStep.fields.map((field) => (
            <div key={field.id} className={styles.Wizard__field}>
              <label className={styles.Wizard__label} htmlFor={field.id}>
                {field.label}
                {field.required && <span className={styles.Wizard__required}> *</span>}
              </label>

              {field.type === 'chips' && field.options && (
                <div className={styles.Wizard__chips}>
                  {field.options.map((option) => {
                    const selected = answers[field.id] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        className={`${styles.Wizard__chip} ${
                          selected ? styles['Wizard__chip--selected'] : ''
                        }`}
                        onClick={() => handleFieldChange(field.id, option)}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}

              {field.type === 'text' && (
                <input
                  id={field.id}
                  type="text"
                  className={styles.Wizard__input}
                  placeholder={field.placeholder}
                  value={answers[field.id] ?? ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                />
              )}

              {field.type === 'textarea' && (
                <textarea
                  id={field.id}
                  rows={3}
                  className={styles.Wizard__textarea}
                  placeholder={field.placeholder}
                  value={answers[field.id] ?? ''}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {isContactStep && (
        <div className={styles.Wizard__stepBody}>
          <h2 className={styles.Wizard__stepTitle}>Tus datos para responderte</h2>
          <p className={styles.Wizard__stepSubtitle}>
            Si podés, adjuntá una foto de la etiqueta trasera o de la falla.
          </p>

          <div className={styles.Wizard__field}>
            <label className={styles.Wizard__label} htmlFor="customerName">
              Tu nombre <span className={styles.Wizard__required}>*</span>
            </label>
            <input
              id="customerName"
              type="text"
              className={styles.Wizard__input}
              placeholder="Ej: Silvana Rode"
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                setError(null);
              }}
            />
          </div>

          <div className={styles.Wizard__field}>
            <label className={styles.Wizard__label} htmlFor="customerPhone">
              Tu WhatsApp <span className={styles.Wizard__required}>*</span>
            </label>
            <input
              id="customerPhone"
              type="tel"
              className={styles.Wizard__input}
              placeholder="Ej: 11 4455 6677"
              value={customerPhone}
              onChange={(e) => {
                setCustomerPhone(e.target.value);
                setError(null);
              }}
            />
          </div>

          <div className={styles.Wizard__field}>
            <span className={styles.Wizard__label}>Foto de etiqueta o falla (opcional)</span>
            <label className={styles.Wizard__uploadBox}>
              <ImagePlus size={20} />
              <span>{photoName ? `Adjunta: ${photoName}` : 'Subir foto desde el celular o PC'}</span>
              <input
                type="file"
                accept="image/*"
                className={styles.Wizard__fileInput}
                onChange={handlePhotoChange}
              />
            </label>
          </div>
        </div>
      )}

      {error && <p className={styles.Wizard__error}>{error}</p>}

      <div className={styles.Wizard__actions}>
        {stepIndex > 0 ? (
          <button type="button" className={styles.Wizard__backButton} onClick={handleBack}>
            <ChevronLeft size={18} />
            Atrás
          </button>
        ) : (
          <span />
        )}

        {!isContactStep ? (
          <button type="button" className={styles.Wizard__nextButton} onClick={handleNext}>
            Siguiente
            <ChevronRight size={18} />
          </button>
        ) : (
          <button type="submit" className={styles.Wizard__nextButton} disabled={submitting}>
            {submitting ? 'Guardando...' : 'Enviar consulta'}
            <MessageCircle size={18} />
          </button>
        )}
      </div>
    </form>
  );
}
