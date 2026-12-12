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
import { registerSchema, type RegisterFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';

export default function RegisterPage() {
  const siteConfig = useSiteConfig();
  const router = useRouter();
  const addToast = useUIStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    addToast({
      title: 'Account created',
      description: `Welcome to ${siteConfig.brand.name}, ${data.fullName}!`,
      variant: 'success',
    });
    router.push('/account/orders');
  };

  return (
    <Container size="narrow" className="pb-16">
      <Breadcrumb items={[{ label: 'Account', href: '/account/orders' }, { label: 'Register' }]} />

      <div className="mx-auto mt-6 max-w-md rounded-theme border border-border bg-surface p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            {siteConfig.brand.shortName || siteConfig.brand.name} Account
          </p>
          <h1 className="font-heading text-3xl text-foreground">
            Create Account
          </h1>
          <p className="text-sm text-muted-foreground">
            Save your shipping details and track orders effortlessly.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Enter your full name"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Mobile Number"
            placeholder="Enter mobile number"
            maxLength={15}
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Minimum 6 characters"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={isSubmitting}
          >
            Create Account
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/account/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </Container>
  );
}
