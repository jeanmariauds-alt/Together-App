import { store } from './lib/util'

export type Theme = 'noche' | 'ciruela' | 'marea' | 'brasa'
export type Mode = 'dark' | 'light' | 'auto'
export const THEMES: { v: Theme; t: string; dot: string }[] = [
  { v: 'noche', t: 'Noche', dot: '#96a6ff' },
  { v: 'ciruela', t: 'Ciruela', dot: '#f0b6e4' },
  { v: 'marea', t: 'Marea', dot: '#a4d8f5' },
  { v: 'brasa', t: 'Brasa', dot: '#ffc0a8' },
]

const dark = () => !window.matchMedia?.('(prefers-color-scheme: light)').matches

export function applyTheme(theme: Theme, mode: Mode) {
  const el = document.documentElement
  if (theme === 'noche') el.removeAttribute('data-theme'); else el.setAttribute('data-theme', theme)
  const isDark = mode === 'auto' ? dark() : mode === 'dark'
  el.setAttribute('data-mode', isDark ? 'dark' : 'light')
  el.style.colorScheme = isDark ? 'dark' : 'light'
  store.set('theme', theme); store.set('mode', mode)
  const meta = document.querySelector('meta[name=theme-color]')
  if (meta) meta.setAttribute('content', getComputedStyle(el).getPropertyValue('--bg').trim() || '#0d1030')
}

export const savedTheme = () => store.get<Theme>('theme', 'noche')
export const savedMode = () => store.get<Mode>('mode', 'dark')
