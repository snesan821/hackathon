import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display-xl', 'display-lg', 'display-md'] }],
    },
  },
})

/** Merge Tailwind classes; knows about the custom display sizes. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
