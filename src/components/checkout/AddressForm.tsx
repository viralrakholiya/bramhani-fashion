'use client';

import { useEffect } from 'react';
import type { FieldErrors, UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import type { AddressFormValues } from '@/lib/validators';

export interface AddressFormProps {
  register: UseFormRegister<AddressFormValues>;
  errors: FieldErrors<AddressFormValues>;
  watch: UseFormWatch<AddressFormValues>;
  setValue: UseFormSetValue<AddressFormValues>;
}

export function AddressForm({
  register,
  errors,
  watch,
  setValue,
}: AddressFormProps) {
  const pincode = watch('pincode');

  useEffect(() => {
    if (!pincode || !/^\d{6}$/.test(pincode)) return;
    let active = true;
    fetch(`/api/pincode?pincode=${pincode}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data.serviceable) return;
        if (data.city) setValue('city', data.city.split(' / ')[0], { shouldValidate: true });
        if (data.state) setValue('state', data.state, { shouldValidate: true });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pincode, setValue]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          placeholder="Enter your full name"
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <Input
          label="Mobile Number"
          placeholder="Enter mobile number"
          maxLength={15}
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Email Address"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Postal / Pincode"
          placeholder="Enter postal / pincode"
          maxLength={10}
          helperText="City & State auto-fill for supported postal codes"
          error={errors.pincode?.message}
          {...register('pincode')}
        />
      </div>

      <Input
        label="Address Line 1"
        placeholder="Flat / House No., Building, Street"
        error={errors.addressLine1?.message}
        {...register('addressLine1')}
      />

      <Input
        label="Address Line 2 (Optional)"
        placeholder="Locality, Sector, Area"
        error={errors.addressLine2?.message}
        {...register('addressLine2')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="City"
          placeholder="City"
          error={errors.city?.message}
          {...register('city')}
        />
        <Input
          label="State"
          placeholder="State"
          error={errors.state?.message}
          {...register('state')}
        />
        <Input
          label="Landmark (Optional)"
          placeholder="Near..."
          error={errors.landmark?.message}
          {...register('landmark')}
        />
      </div>
    </div>
  );
}
