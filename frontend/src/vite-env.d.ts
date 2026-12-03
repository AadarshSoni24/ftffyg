/// <reference types="vite/client" />
import type { DetailedHTMLProps, HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tg-eclipse': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        checked?: boolean
        fill?: string
      }
    }
  }
}
