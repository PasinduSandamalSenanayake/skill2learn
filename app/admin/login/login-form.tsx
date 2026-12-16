'use client'

import { useActionState } from 'react'
import { logIn } from '../actions'
import { Field, inputClass, primaryButton } from '../ui'

export default function LoginForm() {
  const [state, action, pending] = useActionState(logIn, undefined)

  return (
    <form action={action} className="space-y-5">
      <Field id="username" label="Username">
        <input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          defaultValue={state?.username}
          required
          className={inputClass}
        />
      </Field>
      <Field id="password" label="Password">
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      {state && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${primaryButton} w-full py-2.5`}>
        {pending ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  )
}
