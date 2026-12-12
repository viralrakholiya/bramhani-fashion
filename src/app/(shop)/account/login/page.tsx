'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { loginSchema, type LoginFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';

export default function LoginPage() {
  const siteConfig = useSiteConfig();
  const router = useRouter();
  const addToast = useUIStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    addToast({
      title: 'Signed in',
      description: `Welcome back, ${data.email}`,
      variant: 'success',
    });
    router.push('/account/orders');
  };

  return (
    <Container size="narrow" className="pb-16">
      <Breadcrumb items={[{ label: 'Account', href: '/account/orders' }, { label: 'Sign In' }]} />

      <div className="mx-auto mt-6 max-w-md rounded-theme border border-border bg-surface p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            Welcome Back
          </p>
          <h1 className="font-heading text-3xl text-foreground">Sign In</h1>
          <p className="text-sm text-muted-foreground">
            Access your orders, saved addresses, and wishlist.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isSubmitting}
          >
            Sign In
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          New to {siteConfig.brand.name}?{' '}
          <Link
            href="/account/register"
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </Container>
  );
}
