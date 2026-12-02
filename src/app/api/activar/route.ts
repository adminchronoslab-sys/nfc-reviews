export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';

export async function POST(req: NextRequest) {
  try {
    const {
      slug,
      pin,
      businessName,
      reviewUrl,
      contactName,
      contactEmail,
      contactPhone,
      marketingOptIn,
    } = await req.json();

    const s = String(slug || '').trim().toLowerCase();
    const p = String(pin || '').trim();
    const name = String(businessName || '').trim();
    const url = String(reviewUrl || '').trim();
    const cName = String(contactName || '').trim() || null;
    const cEmail = String(contactEmail || '').trim() || null;
    const cPhone = String(contactPhone || '').trim() || null;
    const optIn = Boolean(marketingOptIn);

    if (!s || !p || !name || !url.startsWith('https://')) {
      return NextResponse.json(
        { error: 'Datos inválidos o enlace sin https://' },
        { status: 400 }
      );
    }

    const db = getSupabaseAdmin();
    const { data: tag } = await db
      .from('tags')
      .select('id, slug, pin_code, failed_attempts')
      .eq('slug', s)
      .single();

    if (!tag) {
      return NextResponse.json({ error: 'Código no encontrado' }, { status: 404 });
    }
    if ((tag.failed_attempts ?? 0) >= 5) {
      return NextResponse.json({ error: 'Tarjeta bloqueada' }, { status: 423 });
    }
    if (tag.pin_code !== p) {
      await db
        .from('tags')
        .update({ failed_attempts: (tag.failed_attempts ?? 0) + 1 })
        .eq('slug', s);
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }

    const now = new Date().toISOString();

    await db
      .from('tags')
      .update({
        business_name: name,
        review_url: url,
        is_active: true,
        activated_at: now,
        failed_attempts: 0,
        updated_at: now,
      })
      .eq('slug', s);

    await db.from('tag_activations').insert({
      tag_id: tag.id,
      slug: tag.slug,
      business_name: name,
      review_url: url,
      contact_name: cName,
      contact_email: cEmail,
      contact_phone: cPhone,
      marketing_opt_in: optIn,
    });

    const webhookUrl = process.env.N8N_ACTIVATION_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: tag.slug,
          business_name: name,
          review_url: url,
          contact_name: cName,
          contact_email: cEmail,
          contact_phone: cPhone,
          marketing_opt_in: optIn,
          activated_at: now,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true, slug: s });
  } catch {
    return NextResponse.json({ error: 'Error en la solicitud' }, { status: 400 });
  }
}

