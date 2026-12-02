export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '../../../lib/supabase-admin';

function isSafeHttpsUrl(raw?: string | null): raw is string {
  if (!raw) return false;
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: tag, error } = await supabase
    .from('tags')
    .select('slug, review_url, is_active, scan_count')
    .eq('slug', slug)
    .single();

  if (error || !tag) {
    return NextResponse.redirect(new URL('/activar?error=no-encontrado', req.url), 302);
  }

  if (!tag.is_active || !isSafeHttpsUrl(tag.review_url)) {
    return NextResponse.redirect(
      new URL(`/activar?slug=${encodeURIComponent(tag.slug)}`, req.url),
      302
    );
  }

  await supabase
    .from('tags')
    .update({ scan_count: (tag.scan_count ?? 0) + 1, updated_at: new Date().toISOString() })
    .eq('slug', tag.slug);

  return NextResponse.redirect(tag.review_url, 302);
}
