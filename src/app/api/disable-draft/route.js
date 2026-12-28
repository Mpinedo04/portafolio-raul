import { getSafeRedirectPath } from '@/lib/api';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

export async function GET(request) {
  (await draftMode()).disable();
  const { searchParams } = new URL(request.url);
  const redirectTo = searchParams.get('redirect') || '/';
  redirect(getSafeRedirectPath(redirectTo));
}
