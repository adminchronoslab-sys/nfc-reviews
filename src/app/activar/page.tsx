'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const SUPPORT_WHATSAPP = '573143970231';
const SUPPORT_NAME = 'Chronos Labs AI - Soporte';
const SUPPORT_EMAIL = 'adminchronoslab@gmail.com';

function buildVCard() {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${SUPPORT_NAME}`,
    'ORG:Chronos Labs AI',
    `TEL;TYPE=CELL:+${SUPPORT_WHATSAPP}`,
    `EMAIL:${SUPPORT_EMAIL}`,
    'URL:https://chronoslabsai.org',
    'END:VCARD',
  ].join('\n');
}

function ActivarForm() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get('slug') || '';

  const [slug, setSlug] = useState(initialSlug);
  const [pin, setPin] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [reviewUrl, setReviewUrl] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(true);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activatedData, setActivatedData] = useState<{
    slug: string;
    business_name: string;
    review_url: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/activar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          pin,
          businessName,
          reviewUrl,
          contactName,
          contactEmail,
          contactPhone,
          marketingOptIn,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo activar la tarjeta.');
        setLoading(false);
        return;
      }

      setActivatedData({
        slug: data.slug || slug,
        business_name: businessName,
        review_url: reviewUrl,
      });
    } catch {
      setErrorMsg('Error de conexión al activar la tarjeta.');
    } finally {
      setLoading(false);
    }
  }

  function handleDownloadContact() {
    const blob = new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chronos-labs-ai.vcf';
    link.click();
    URL.revokeObjectURL(url);
  }

  const waText = encodeURIComponent(
    activatedData
      ? `Hola, acabo de activar mi tarjeta (${activatedData.slug}) para ${activatedData.business_name} y tengo una consulta.`
      : `Hola, necesito ayuda con mi tarjeta NFC (${slug || 'sin código'}).`
  );
  const waHref = `https://wa.me/${SUPPORT_WHATSAPP}?text=${waText}`;

  if (activatedData) {
    return (
      <div className="w-full max-w-md rounded-2xl border border-emerald-800/70 bg-neutral-900 p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            Tarjeta activada
          </p>
          <h1 className="text-xl font-semibold text-white">
            {activatedData.business_name}
          </h1>
          <p className="text-sm text-neutral-400">
            Código: <span className="font-mono text-neutral-200">{activatedData.slug}</span>
          </p>
        </div>

        <a
          href={activatedData.review_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full rounded-lg bg-white py-2.5 text-center text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
        >
          Probar enlace de reseñas
        </a>

        <div className="border-t border-neutral-800 pt-4 space-y-2.5">
          <p className="text-xs text-neutral-400">
            ¿Tienes dudas o quieres conocer otras soluciones para tu negocio?
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-neutral-700"
            >
              Escribir por WhatsApp
            </a>
            <button
              type="button"
              onClick={handleDownloadContact}
              className="rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-neutral-700"
            >
              Guardar contacto (.vcf)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6">
      <h1 className="text-xl font-semibold text-white">Activar tarjeta</h1>
      <p className="mt-1 text-sm text-neutral-400">
        Configura el enlace de reseñas y tus datos de contacto.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-neutral-300 mb-1">Código</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="a1b2c3"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-300 mb-1">PIN</label>
            <input
              type="text"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="123456"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-neutral-300 mb-1">Nombre del negocio</label>
          <input
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Restaurante El Patio"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-neutral-300 mb-1">Enlace de reseñas (https://)</label>
          <input
            type="url"
            required
            value={reviewUrl}
            onChange={(e) => setReviewUrl(e.target.value)}
            placeholder="https://g.page/r/..."
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="border-t border-neutral-800 pt-3 space-y-3">
          <div>
            <label className="block text-xs text-neutral-300 mb-1">Tu nombre</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Ej. Carlos Gómez"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-neutral-300 mb-1">Correo electrónico</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="correo@negocio.com"
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-300 mb-1">Teléfono / WhatsApp</label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+57 300..."
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-neutral-400 cursor-pointer">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-0.5 rounded border-neutral-700 bg-neutral-950"
            />
            <span>
              Acepto recibir novedades, nuevos productos y soporte por correo o WhatsApp.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-50"
        >
          {loading ? 'Guardando...' : 'Activar tarjeta'}
        </button>
      </form>

      {errorMsg && (
        <div className="mt-4 rounded-lg border border-red-800 bg-red-950/60 p-3 text-sm text-red-300">
          {errorMsg}
        </div>
      )}
    </div>
  );
}

export default function ActivarPage() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
      <Suspense fallback={<div className="text-neutral-400 text-sm">Cargando formulario...</div>}>
        <ActivarForm />
      </Suspense>
    </main>
  );
}
    	
