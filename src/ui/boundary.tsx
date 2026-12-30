import { Component, type ReactNode } from 'react'

/** Si algo revienta, mejor una pantalla que explique y un botón que recargue
 *  que un fondo blanco sin nada. */
export class Boundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state: { err: Error | null } = { err: null }
  static getDerivedStateFromError(err: Error) { return { err } }
  componentDidCatch(err: Error) { console.error(err) }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="safe-t mx-auto grid max-w-sm gap-4 px-6 pt-24 text-center">
        <p className="font-display text-2xl font-bold">Algo se rompió</p>
        <p className="text-soft">No es culpa tuya. Recarga y sigue donde estabas; si vuelve a pasar, cuéntamelo con lo que estabas haciendo.</p>
        <button onClick={() => location.replace(location.pathname + '?v=' + Date.now() + location.hash)}
          className="mx-auto min-h-12 rounded-full bg-accent px-7 font-semibold text-on">Recargar</button>
        <p className="mt-2 break-words text-xs text-soft opacity-70">{String(this.state.err?.message ?? this.state.err)}</p>
      </div>
    )
  }
}
