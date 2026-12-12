'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { contactSchema, type ContactFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';

export function ContactForm() {
  const addToast = useUIStore((s) => s.addToast);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setSent(true);
    reset();
    addToast({
      title: 'Message received',
      description: `Thank you ${data.name}, our concierge will reply within 24 hours.`,
      variant: 'success',
    });
  };

  if (sent) {
    return (
      <div className="rounded-theme border border-success/40 bg-success/5 p-6 text-sm text-success">
        Thank you for reaching out! Our client care concierge will respond to
        your inquiry shortly.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Your Name"
          placeholder="Full name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Phone (Optional)"
          placeholder="Enter phone number"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <Input
          label="Subject"
          placeholder="Order help, sizing, or delivery"
          error={errors.subject?.message}
          {...register('subject')}
        />
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium uppercase tracking-wider text-foreground"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder="Tell us how we can assist..."
          {...register('message')}
          className="w-full rounded-btn border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {errors.message && (
          <p className="text-xs text-danger">{errors.message.message}</p>
        )}
      </div>
      <Button type="submit" variant="primary" isLoading={isSubmitting}>
        Send Message
      </Button>
    </form>
  );
}
