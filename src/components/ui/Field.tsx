import { useId, useState } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

const CONTROL =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none aria-[invalid=true]:border-flame-500 aria-[invalid=true]:ring-flame-100'

interface FieldWrapperProps {
  label: string
  error?: string
  hint?: string
  required?: boolean
  children: (props: { id: string; describedBy?: string; invalid: boolean }) => ReactNode
}

function FieldWrapper({ label, error, hint, required, children }: FieldWrapperProps) {
  const id = useId()
  const hintId = hint || error ? `${id}-hint` : undefined
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-flame-500">
            *
          </span>
        )}
      </label>
      {children({ id, describedBy: hintId, invalid: Boolean(error) })}
      {(error || hint) && (
        <p id={hintId} className={`text-xs ${error ? 'font-medium text-flame-600' : 'text-slate-500'}`} role={error ? 'alert' : undefined}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

type InputProps = { label: string; error?: string; hint?: string } & Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'className'>

/**
 * Password fields get a reveal toggle. Typing a password blind is the main
 * cause of "wrong password" errors, and being able to check it matters most
 * when changing one — so every password input gets this, not just some.
 */
export function Input({ label, error, hint, required, type, ...rest }: InputProps) {
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'
  const resolvedType = isPassword && revealed ? 'text' : type

  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      {({ id, describedBy, invalid }) =>
        isPassword ? (
          <div className="relative">
            <input
              id={id}
              type={resolvedType}
              className={`${CONTROL} pr-11`}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              required={required}
              {...rest}
            />
            <button
              type="button"
              onClick={() => setRevealed((v) => !v)}
              aria-label={revealed ? 'Hide password' : 'Show password'}
              aria-pressed={revealed}
              title={revealed ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-slate-400 transition-colors hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {revealed ? <EyeOff className="size-4.5" aria-hidden="true" /> : <Eye className="size-4.5" aria-hidden="true" />}
            </button>
          </div>
        ) : (
          <input
            id={id}
            type={type}
            className={CONTROL}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            required={required}
            {...rest}
          />
        )
      }
    </FieldWrapper>
  )
}

type TextareaProps = { label: string; error?: string; hint?: string } & Omit<ComponentPropsWithoutRef<'textarea'>, 'id' | 'className'>

export function Textarea({ label, error, hint, required, ...rest }: TextareaProps) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      {({ id, describedBy, invalid }) => (
        <textarea id={id} className={`${CONTROL} min-h-28 resize-y`} aria-invalid={invalid} aria-describedby={describedBy} required={required} {...rest} />
      )}
    </FieldWrapper>
  )
}

type SelectProps = {
  label: string
  error?: string
  hint?: string
  options: readonly string[] | { value: string; label: string }[]
  placeholder?: string
} & Omit<ComponentPropsWithoutRef<'select'>, 'id' | 'className'>

export function Select({ label, error, hint, required, options, placeholder, ...rest }: SelectProps) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required}>
      {({ id, describedBy, invalid }) => (
        <select id={id} className={CONTROL} aria-invalid={invalid} aria-describedby={describedBy} required={required} {...rest}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) =>
            typeof o === 'string' ? (
              <option key={o} value={o}>
                {o}
              </option>
            ) : (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ),
          )}
        </select>
      )}
    </FieldWrapper>
  )
}
