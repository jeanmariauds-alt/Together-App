// Together 1.1.0 · Catálogos iniciales de Finanzas y Calendario.
// `icon` es el nombre del icono en lucide-react. `key` es lo que se guarda en la base: no cambiarlo.
// La sala puede cambiar etiqueta y color por categoría (suite_prefs.categories).

export interface Category {
  key: string
  label: string
  icon: string
  color: string
  use: 'expense' | 'income' | 'both'
}

export const FINANCE_CATEGORIES: readonly Category[] = [
  { key: 'casa', label: 'Casa', icon: 'House', color: '#8FA3BF', use: 'expense' },
  { key: 'servicios', label: 'Luz, agua e internet', icon: 'Zap', color: '#D9B65C', use: 'expense' },
  { key: 'mercado', label: 'Mercado', icon: 'ShoppingBasket', color: '#8DB580', use: 'expense' },
  { key: 'salidas', label: 'Comer fuera', icon: 'Utensils', color: '#D98E5F', use: 'expense' },
  { key: 'transporte', label: 'Transporte', icon: 'Bus', color: '#6FA8B8', use: 'expense' },
  { key: 'salud', label: 'Salud', icon: 'HeartPulse', color: '#C97B84', use: 'expense' },
  { key: 'ocio', label: 'Ocio', icon: 'Clapperboard', color: '#A58BC9', use: 'expense' },
  { key: 'suscripciones', label: 'Suscripciones', icon: 'Repeat', color: '#7F8CCB', use: 'expense' },
  { key: 'viajes', label: 'Viajes', icon: 'Plane', color: '#5FAFA3', use: 'expense' },
  { key: 'regalos', label: 'Regalos', icon: 'Gift', color: '#C98BB0', use: 'both' },
  { key: 'mascota', label: 'Mascota', icon: 'PawPrint', color: '#B59A7A', use: 'expense' },
  { key: 'deudas', label: 'Deudas y tarjetas', icon: 'CreditCard', color: '#B0706A', use: 'expense' },
  { key: 'sueldo', label: 'Sueldo', icon: 'Wallet', color: '#7DB59A', use: 'income' },
  { key: 'extra', label: 'Ingreso extra', icon: 'Coins', color: '#A9B665', use: 'income' },
  { key: 'otros', label: 'Otros', icon: 'Ellipsis', color: '#8C8C94', use: 'both' },
]

/** Solo la usa fin_settle; no se ofrece al crear un gasto. */
export const SETTLEMENT_CATEGORY = 'ajuste'

export const CALENDAR_CATEGORIES: readonly Omit<Category, 'use'>[] = [
  { key: 'trabajo', label: 'Trabajo', icon: 'Briefcase', color: '#7F8CCB' },
  { key: 'citas', label: 'Citas', icon: 'Wine', color: '#C97B84' },
  { key: 'salud', label: 'Salud', icon: 'HeartPulse', color: '#8DB580' },
  { key: 'pendientes', label: 'Pendientes', icon: 'ListChecks', color: '#D9B65C' },
  { key: 'finanzas', label: 'Finanzas', icon: 'Wallet', color: '#7DB59A' },
  { key: 'viajes', label: 'Viajes', icon: 'Plane', color: '#5FAFA3' },
]

export interface GoalTemplate {
  key: string
  title: string
  icon: string
  color: string
  hint: string
}

export const GOAL_TEMPLATES: readonly GoalTemplate[] = [
  { key: 'escapada', title: 'Escapada', icon: 'Plane', color: '#5FAFA3', hint: 'Transporte, alojamiento y algo de margen para improvisar.' },
  { key: 'mudanza', title: 'Mudanza', icon: 'Truck', color: '#8FA3BF', hint: 'Depósito, primer mes y lo que siempre falta al llegar.' },
  { key: 'emergencias', title: 'Fondo de emergencias', icon: 'Umbrella', color: '#D9B65C', hint: 'Empiecen por cubrir un mes de gastos comunes.' },
  { key: 'aniversario', title: 'Aniversario', icon: 'CalendarHeart', color: '#C97B84', hint: 'Pongan la fecha y repartan lo que falta hasta entonces.' },
  { key: 'mascota', title: 'Mascota', icon: 'PawPrint', color: '#B59A7A', hint: 'Llegada, vacunas y un colchón para el veterinario.' },
  { key: 'proyecto', title: 'Proyecto', icon: 'Hammer', color: '#A58BC9', hint: 'Algo que quieren hacer entre los dos, a su ritmo.' },
]

export type SplitRule = 'equal' | 'percent' | 'fixed' | 'full'

/** `value` es rule_value en la base; siempre se refiere al jugador 1. */
export const SPLIT_RULES: readonly { rule: SplitRule; label: string; hint: string; value: string }[] = [
  { rule: 'equal', label: 'A medias', hint: 'La mitad cada uno.', value: 'null' },
  { rule: 'percent', label: 'Según ingresos', hint: 'Acuerden un porcentaje. Los ingresos de cada uno no se muestran.', value: 'puntos básicos del jugador 1 (6000 = 60 %)' },
  { rule: 'fixed', label: 'Monto fijo', hint: 'Uno pone una cantidad concreta y el otro el resto.', value: 'centésimas que asume el jugador 1' },
  { rule: 'full', label: 'Todo de uno', hint: 'Lo asume entero una sola persona.', value: '1 o 2: quién lo asume' },
]

export const TEXTS = {
  personalPrivacy: 'Solo tú ves este apartado.',
  shareAction: 'Pasar a compartido',
  shareWarning: 'Se copiarán el título, el importe, la fecha y la categoría. La nota se queda contigo.',
  shareCalendar: 'Compartir en calendario',
  balanceZero: 'Están a mano.',
  balanceOwes: (debtor: string, creditor: string, amount: string) => `${debtor} le debe ${amount} a ${creditor}.`,
  settleAction: 'Liquidar',
  settleStale: 'El saldo cambió mientras mirabas. Revísalo y vuelve a intentarlo.',
  settled: 'Saldo liquidado.',
  editConflict: 'Se editó desde el otro teléfono. Esta es la versión nueva.',
  goalReached: 'Meta cumplida.',
  emptyShared: 'Todavía no hay gastos en común.',
  emptyPersonal: 'Aún no has anotado nada este mes.',
  emptyCalendar: 'Nada para estos días.',
  monthClosed: 'Mes cerrado. Si corrigen algo, pueden volver a cerrarlo.',
  appFailed: 'Esta sección no cargó. El resto de Together sigue funcionando.',
} as const
