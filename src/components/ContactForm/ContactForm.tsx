import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Mail } from 'lucide-react';
import { services } from '../../data/services';
import { isValidEmail, isValidPhone, maskPhone } from '../../utils/validation';
import { formatQuoteMessage, mailtoLink, whatsappLink, type QuoteRequest } from '../../utils/whatsapp';
import { buttonClasses } from '../Button/buttonStyles';
import { WhatsAppIcon } from '../WhatsAppButton/WhatsAppIcon';

const projectTypeOptions = [...services.map((s) => s.formLabel), 'Outro'];

type Field = keyof QuoteRequest;
type Errors = Partial<Record<Field, string>>;

function validate(data: QuoteRequest): Errors {
  const e: Errors = {};
  if (data.name.trim().length < 3) e.name = 'Informe seu nome completo.';
  if (!isValidPhone(data.phone)) e.phone = 'Informe um telefone com DDD, por exemplo (41) 99999-9999.';
  if (data.email.trim() && !isValidEmail(data.email)) e.email = 'Confira o e-mail: ele parece incompleto.';
  if (!data.projectType) e.projectType = 'Selecione o tipo de projeto.';
  if (data.city.trim().length < 2) e.city = 'Informe a cidade da obra.';
  if (data.message.trim().length < 10) e.message = 'Descreva o que você precisa em pelo menos uma frase.';
  return e;
}

const fieldOrder: Field[] = ['name', 'phone', 'email', 'projectType', 'city', 'message'];

interface ContactFormProps {
  initialProjectType?: string;
  initialMessage?: string;
}

export function ContactForm({ initialProjectType = '', initialMessage = '' }: ContactFormProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [data, setData] = useState<QuoteRequest>({
    name: '',
    phone: '',
    email: '',
    projectType: projectTypeOptions.includes(initialProjectType) ? initialProjectType : '',
    city: '',
    message: initialMessage,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [sent, setSent] = useState<string | null>(null);

  const update = (field: Field, value: string) => {
    const next = { ...data, [field]: field === 'phone' ? maskPhone(value) : value };
    setData(next);
    if (touched[field]) setErrors(validate(next));
  };

  const blur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(data));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(data);
    setErrors(found);
    setTouched(Object.fromEntries(fieldOrder.map((f) => [f, true])));
    const first = fieldOrder.find((f) => found[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const link = whatsappLink(formatQuoteMessage(data));
    window.open(link, '_blank', 'noopener,noreferrer');
    setSent(link);
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start">
        <CheckCircle2 className="size-10 text-verde-700" aria-hidden="true" />
        <h2 className="mt-4 text-h3 text-marinho-900">Mensagem pronta no WhatsApp</h2>
        <p className="mt-3 max-w-md text-tinta-suave">
          Abrimos o WhatsApp com os dados do seu pedido. Confira a mensagem e toque em enviar para falar com a nossa
          equipe.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={sent} target="_blank" rel="noopener noreferrer" className={buttonClasses('primary')}>
            <WhatsAppIcon /> Abrir o WhatsApp novamente
          </a>
          <a
            href={mailtoLink('Solicitação de orçamento pelo site', formatQuoteMessage(data).replace(/\*/g, ''))}
            className={buttonClasses('outline')}
          >
            <Mail className="size-4" aria-hidden="true" /> Enviar por e-mail
          </a>
        </div>
        <button
          type="button"
          onClick={() => setSent(null)}
          className="mt-6 min-h-11 font-semibold text-verde-700 underline underline-offset-4 hover:text-marinho-900"
        >
          Editar meus dados
        </button>
      </div>
    );
  }

  const id = (f: Field) => `${uid}-${f}`;
  const fieldProps = (f: Field) => ({
    id: id(f),
    name: f,
    value: data[f],
    onBlur: () => blur(f),
    'aria-invalid': !!(touched[f] && errors[f]),
    'aria-describedby': touched[f] && errors[f] ? `${id(f)}-erro` : undefined,
  });
  const inputCls = (f: Field) =>
    `mt-2 block h-12 w-full rounded-md border bg-gesso/50 px-4 text-[0.9375rem] text-tinta placeholder:text-tinta-suave/70 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white focus:outline-none focus:ring-3 focus:ring-verde-500/25 ${
      touched[f] && errors[f] ? 'border-red-700' : 'border-borda hover:border-tinta-suave/50 focus:border-verde-500'
    }`;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
      <FieldWrap label="Nome completo" htmlFor={id('name')} required error={touched.name ? errors.name : undefined} errorId={`${id('name')}-erro`} className="sm:col-span-2">
        <input {...fieldProps('name')} type="text" autoComplete="name" className={inputCls('name')} onChange={(e) => update('name', e.target.value)} />
      </FieldWrap>

      <FieldWrap label="Telefone / WhatsApp" htmlFor={id('phone')} required error={touched.phone ? errors.phone : undefined} errorId={`${id('phone')}-erro`}>
        <input {...fieldProps('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="(41) 99999-9999" className={inputCls('phone')} onChange={(e) => update('phone', e.target.value)} />
      </FieldWrap>

      <FieldWrap label="E-mail" htmlFor={id('email')} hint="opcional" error={touched.email ? errors.email : undefined} errorId={`${id('email')}-erro`}>
        <input {...fieldProps('email')} type="email" inputMode="email" autoComplete="email" className={inputCls('email')} onChange={(e) => update('email', e.target.value)} />
      </FieldWrap>

      <FieldWrap label="Tipo de projeto" htmlFor={id('projectType')} required error={touched.projectType ? errors.projectType : undefined} errorId={`${id('projectType')}-erro`}>
        <div className="relative">
          <select {...fieldProps('projectType')} className={`${inputCls('projectType')} appearance-none pr-11`} onChange={(e) => update('projectType', e.target.value)}>
          <option value="">Selecione</option>
          {projectTypeOptions.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 mt-1 size-5 -translate-y-1/2 text-marinho-900" aria-hidden="true" />
        </div>
      </FieldWrap>

      <FieldWrap label="Cidade" htmlFor={id('city')} required error={touched.city ? errors.city : undefined} errorId={`${id('city')}-erro`}>
        <input {...fieldProps('city')} type="text" autoComplete="address-level2" placeholder="Ex.: Curitiba" className={inputCls('city')} onChange={(e) => update('city', e.target.value)} />
      </FieldWrap>

      <FieldWrap label="Descreva o que você precisa" htmlFor={id('message')} required error={touched.message ? errors.message : undefined} errorId={`${id('message')}-erro`} className="sm:col-span-2">
        <textarea {...fieldProps('message')} rows={5} placeholder="Tipo de ambiente, medidas aproximadas, prazo desejado…" className={`${inputCls('message')} h-auto resize-y py-3`} onChange={(e) => update('message', e.target.value)} />
      </FieldWrap>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-tinta-suave">
          <span className="text-red-700" aria-hidden="true">*</span> Campos obrigatórios. Ao enviar, abrimos o WhatsApp
          com a mensagem pronta.
        </p>
        <button type="submit" className={buttonClasses('primary', 'shrink-0')}>
          Enviar pelo WhatsApp <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

interface FieldWrapProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string;
  errorId: string;
  className?: string;
  children: ReactNode;
}

function FieldWrap({ label, htmlFor, required, hint, error, errorId, className = '', children }: FieldWrapProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-marinho-900">
        {label}
        {required && (
          <span className="text-red-700" aria-hidden="true">
            {' '}
            *
          </span>
        )}
        {required && <span className="sr-only"> (obrigatório)</span>}
        {hint && <span className="font-normal text-tinta-suave"> ({hint})</span>}
      </label>
      {children}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
