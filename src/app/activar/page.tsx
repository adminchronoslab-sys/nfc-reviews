'use client';

import { Suspense, useEffect, useState, FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';

function ActivarForm() {
  const searchParams = useSearchParams();
  const slugFromQuery = searchParams.get('slug') ?? '';

  const [slug, setSlug] = useState('');
  const [pin, setPin] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [reviewUrl, setReviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (slugFromQuery) {
      setSlug(slugFromQuery.trim().toLowerCase());
    }
  }, [slugFromQuery]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setIsError(false);

    try {
      const res = await fetch('/api/activar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: slug.trim().toLowerCase(),
          pin: pin.trim(),
          businessName: businessName.trim(),
          reviewUrl: reviewUrl.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setIsError(true);
        setMessage(data.error || 'Error al activar la tarjeta.');
      } else {
        setIsError(false);
        setMessage(
          `¡Tarjeta ${data.slug} activada! Al acercar el NFC ahora abrirá las reseñas de ${businessName}.`
        );
      }
    } catch {
      setIsError(true);
      setMessage('Error de conexión. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-xl">
      <p className="text-xs uppercase tracking-widest text-neutral-400">
        Configuración de tarjeta NFC
      </p>
      <h1 className="mt-1 text-2xl font-semibold text-white">
        Activar tarjeta de reseñas
      </h1>
      <p className="mt-2 text-sm text-neutral-400">
        Ingresa los datos de tu tarjeta y el enlace directo de reseñas de Google de tu local.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-300">
            Código de tarjeta
          </label>
          <input
            type="text"
            required
            maxLength={12}
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            placeholder="Ej. a7f9c2"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-neutral-100 outline-none focus:border-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-300">
            PIN de seguridad (6 dígitos)
          </label>
          <input
            type="text"
            inputMode="numeric"
            required
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="123456"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-neutral-100 outline-none focus:border-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-300">
            Nombre del restaurante
          </label>
          <input
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Ej. La Casa del Parrillero"
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-100 outline-none focus:border-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-300">
            Enlace de reseñas de Google
          </label>
          <input
            type="url"
            required
            value={reviewUrl}
            onChange={(e) => setReviewUrl(e.target.value)}
            placeholder="https://g.page/r/... o https://search.google.com/local/writereview?placeid=..."
            className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-neutral-100 outline-none focus:border-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-50"
        >
          {loading ? 'Guardando...' : 'Activar tarjeta'}
        </button>
      </form>

      {message && (
        <div
          className={`mt-4 rounded-lg border p-3 text-sm ${
            isError
              ? 'border-red-800 bg-red-950/60 text-red-300'
              : 'border-emerald-800 bg-emerald-950/60 text-emerald-300'
          }`}
        >
          {message}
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
