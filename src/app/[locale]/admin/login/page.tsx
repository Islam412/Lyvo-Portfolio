import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { LoginForm } from '@/components/admin/login-form';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const { next } = await searchParams;

  const user = await getCurrentUser();
  if (user) {
    redirect(`/${locale}/admin`);
  }

  return <LoginForm nextPath={next} />;
}
