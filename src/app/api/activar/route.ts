import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const { slug, pin, businessName, reviewUrl } = await req.json();
    const s = String(slug || '').trim().toLowerCase();
    const p = String(pin || '').trim();
    const name = String(businessName || '').trim();
    const url = String(reviewUrl || '').trim();

    if (!s || !p || !name || !url.startsWith('https://')) {
      return NextResponse.json({ error: 'Datos inválidos o enlace sin https://' }, { status: 400 });
    }

    const db = getSupabaseAdmin();
    const { data: tag } = await db.from('tags').select('slug, pin_code, failed_attempts').eq('slug', s).single();
    if (!tag) return NextResponse.json({ error: 'Código no encontrado' }, { status: 404 });
    if ((tag.failed_attempts ?? 0) >= 5) return NextResponse.json({ error: 'Tarjeta bloqueada' }, { status: 423 });

    if (tag.pin_code !== p) {
      await db.from('tags').update({ failed_attempts: (tag.failed_attempts ?? 0) + 1 }).eq('slug', s);
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }

    await db.from('tags').update({
      business_name: name,
      review_url: url,
      is_active: true,
      failed_attempts: 0,
      updated_at: new Date().toISOString(),
    }).eq('slug', s);

    return NextResponse.json({ ok: true, slug: s });
  } catch {
    return NextResponse.json({ error: 'Error en la solicitud' }, { status: 400 });
  }
}
