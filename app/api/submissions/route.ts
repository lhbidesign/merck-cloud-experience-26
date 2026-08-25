import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isWordOption } from '@/lib/words';

export const dynamic = 'force-dynamic';

const RATE_LIMIT_WINDOW_MS = 10_000;  // 10 seconds
const RATE_LIMIT_MAX_REQUESTS = 100;   // max submissions per window per IP

type RateLimitEntry = {
  count: number;
  windowStart: number;
};

const rateLimitMap = new Map<string, RateLimitEntry>();

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get('x-forwarded-for');

  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }

  return 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    // Start a fresh window
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return false;
  }

  entry.count += 1;

  if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  return false;
}

function cleanupRateLimitMap() {
  const now = Date.now();

  for (const [ip, entry] of rateLimitMap.entries()) {
    if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
      rateLimitMap.delete(ip);
    }
  }
}

export async function GET() {
  try {
    const counts = await prisma.wordSubmission.groupBy({
      by: ['word'],
      _count: { word: true },
    });

    const weights: Record<string, number> = {};
    for (const item of counts) {
      weights[item.word] = item._count.word;
    }

    return NextResponse.json({ weights }, { status: 200 });
  } catch (error) {
    console.error('[STATS ERROR]', error);

    return NextResponse.json(
      { error: 'Failed to fetch word statistics' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const secFetchSite = request.headers.get('sec-fetch-site');
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');

    if (!secFetchSite && !origin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
      return NextResponse.json(
        { error: 'Forbidden: Cross-origin requests are not allowed' },
        { status: 403 }
      );
    }

    if (origin && host) {
      const originHost = new URL(origin).host;

      if (originHost !== host) {
        return NextResponse.json(
          { error: 'Forbidden: Origin mismatch' },
          { status: 403 }
        );
      }
    }

    const clientIp = getClientIp(request);

    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many submissions. Please slow down and try again shortly.' },
        { status: 429 }
      );
    }

    cleanupRateLimitMap();

    const body = await request.json();
    const { word } = body;

    if (!isWordOption(word)) {
      return NextResponse.json(
        { error: 'Invalid word selection. Must be an approved option.' },
        { status: 400 }
      );
    }

    const submission = await prisma.wordSubmission.create({
      data: {
        word,
        ip: clientIp === 'unknown' ? null : clientIp,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Submission successfully recorded',
      id: submission.id,
      word: submission.word,
      createdAt: submission.createdAt,
    });
  } catch (error) {
    console.error('[SUBMISSION ERROR]', error);

    return NextResponse.json(
      { error: 'Internal server error processing submission' },
      { status: 500 }
    );
  }
}