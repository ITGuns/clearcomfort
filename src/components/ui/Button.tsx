import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'white'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-flame-500 text-white shadow-sm hover:bg-flame-600 active:bg-flame-700 focus-visible:outline-flame-600',
  secondary:
    'bg-brand-600 text-white shadow-sm hover:bg-brand-700 active:bg-brand-800 focus-visible:outline-brand-600',
  outline:
    'border border-brand-200 bg-white text-brand-700 hover:border-brand-300 hover:bg-brand-50 active:bg-brand-100',
  ghost: 'text-brand-700 hover:bg-brand-50 active:bg-brand-100',
  white: 'bg-white text-brand-800 shadow-sm hover:bg-brand-50 active:bg-brand-100',
}

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12.5 px-7 text-base gap-2',
}

const BASE =
  'btn-sheen inline-flex items-center justify-center rounded-full font-display font-bold tracking-tight transition-all duration-200 select-none disabled:pointer-events-none disabled:opacity-50 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]'

/** White/outline buttons need a tinted sheen to be visible against light fills. */
const LIGHT_VARIANTS = new Set<Variant>(['white', 'outline', 'ghost'])

interface ButtonOwnProps {
  variant?: Variant
  size?: Size
  children: ReactNode
  className?: string
}

type ButtonProps = ButtonOwnProps &
  (
    | ({ to: string } & Omit<ComponentPropsWithoutRef<typeof Link>, 'to' | 'className'>)
    | ({ href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className'>)
    | ({ to?: undefined; href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, 'className'>)
  )

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
  const cls = `${BASE} ${LIGHT_VARIANTS.has(variant) ? 'btn-sheen-dark' : ''} ${VARIANTS[variant]} ${SIZES[size]} ${className}`
  if ('to' in props && props.to !== undefined) {
    const { to, children, ...rest } = props
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    )
  }
  if ('href' in props && props.href !== undefined) {
    const { href, children, ...rest } = props
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    )
  }
  const { children, type, ...rest } = props as ButtonOwnProps & ComponentPropsWithoutRef<'button'>
  return (
    <button type={type ?? 'button'} className={cls} {...rest}>
      {children}
    </button>
  )
}
