import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { safeSecretEqual } from '@/lib/security';

const REVALIDATE_PROFILE = { expire: 0 };

const revalidateSchema = z.object({
  tag: z.string().trim().min(1).max(64).optional(),
  tags: z.array(z.string().trim().min(1).max(64)).max(20).optional(),
  path: z.string().trim().min(1).max(200).optional(),
  paths: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
});

export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim();
  const providedSecret = request.headers.get('x-revalidate-secret')?.trim();

  if (!safeSecretEqual(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { revalidated: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = revalidateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { revalidated: false, error: 'Invalid revalidation payload.' },
        { status: 400 }
      );
    }

    const tags = parsed.data.tags ?? (parsed.data.tag ? [parsed.data.tag] : []);
    const paths =
      parsed.data.paths ?? (parsed.data.path ? [parsed.data.path] : []);

    for (const tag of tags) {
      revalidateTag(tag, REVALIDATE_PROFILE);
    }

    for (const path of paths) {
      revalidatePath(path);
      if (path === '/') {
        revalidatePath('/', 'layout');
      }
    }

    if (
      paths.length === 0 &&
      (tags.includes('settings') || tags.includes('menus'))
    ) {
      revalidatePath('/', 'layout');
    }

    return NextResponse.json({
      revalidated: true,
      tags,
      paths,
    });
  } catch {
    return NextResponse.json({ revalidated: false }, { status: 500 });
  }
}
