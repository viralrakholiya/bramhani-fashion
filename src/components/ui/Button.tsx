'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'inverted'
  | 'ghost'
  | 'link'
  | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'btn-slide-fill bg-primary text-primary-foreground border border-primary hover:shadow-editorial [--btn-fill-color:var(--color-primary-hover)]',
  secondary:
    'btn-slide-fill bg-transparent text-foreground border border-foreground hover:text-primary-foreground hover:border-primary [--btn-fill-color:var(--color-primary)]',
  inverted:
    'btn-slide-fill bg-background text-foreground border border-background hover:text-accent-foreground hover:border-accent hover:shadow-editorial [--btn-fill-color:var(--color-accent)]',
  ghost:
    'bg-transparent text-foreground hover:bg-muted border border-transparent',
  link: 'bg-transparent text-primary hover:text-primary-hover underline-offset-4 hover:underline p-0 h-auto border-none',
  icon: 'bg-background text-foreground border border-border hover:border-primary hover:text-primary hover:shadow-card',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-xs tracking-wider uppercase',
  md: 'h-11 px-6 text-xs sm:text-sm tracking-wider uppercase',
  lg: 'h-12 px-8 text-sm tracking-wider uppercase',
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 p-0',
  md: 'h-10 w-10 p-0',
  lg: 'h-12 w-12 p-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const sizeStyles =
      variant === 'link'
        ? ''
        : variant === 'icon'
          ? ICON_SIZE_CLASSES[size]
          : SIZE_CLASSES[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium rounded-btn transition-all duration-200 select-none active:scale-[0.98] motion-reduce:active:scale-100 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          VARIANT_CLASSES[variant],
          sizeStyles,
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
