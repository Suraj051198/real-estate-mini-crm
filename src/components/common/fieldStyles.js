// Shared look for Input, Select and textarea so every field matches.
export const labelClass = 'mb-1 block text-sm font-medium text-slate-700'

export const fieldClass = (hasError) =>
  `block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-800 shadow-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
  }`

export const errorClass = 'mt-1 text-xs text-rose-600'
export const hintClass = 'mt-1 text-xs text-slate-500'
