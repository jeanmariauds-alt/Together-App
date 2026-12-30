/**
 * Iconos y colores de las apps, sitios y objetos de los misterios.
 *
 * Vive aquí y no dentro de una pantalla porque hay dos renderizadores de casos
 * y, cuando cada uno tenía su copia, añadir un icono rompía el otro.
 */
import {
  Banknote, CalendarDays, Camera, CloudDownload, FileText, Ghost, Images,
  Lock, Mail, MapPin, MessageSquare, Phone,
  Radio, BookOpen, Zap, KeyRound, Coffee, Ship, ScrollText, Wrench, Drama, SlidersHorizontal,
  Shirt, Video, Ticket, Gem, Sprout, Thermometer, CookingPot, Pill, Car, Clock, DoorOpen, Users,
} from 'lucide-react'
import type { AppIcon } from '../content/case-format'

export const ICONO: Record<AppIcon, typeof Phone> = {
  mensajes: MessageSquare, fotos: Images, llamadas: Phone, banca: Banknote, notas: FileText,
  correo: Mail, calendario: CalendarDays, mapa: MapPin, album: Lock, facturas: CloudDownload,
  insta: Camera, snap: Ghost, musica: FileText, salud: Lock,
  radio: Radio, libro: BookOpen, panel: Zap, llaves: KeyRound, barra: Coffee, barco: Ship,
  registro: ScrollText, herramientas: Wrench, escenario: Drama, consola: SlidersHorizontal,
  camerino: Shirt, camaras: Video, taquilla: Ticket, joya: Gem,
  planta: Sprout, termostato: Thermometer, cocina: CookingPot, botiquin: Pill,
  camino: Car, reloj: Clock, puerta: DoorOpen, gente: Users,
}
export const TONO: Record<AppIcon, string> = {
  mensajes: 'from-[#39d353] to-[#1a9c3a]', fotos: 'from-[#ffd36e] to-[#ff9d2e]',
  llamadas: 'from-[#4ad17a] to-[#1f9e52]', banca: 'from-[#6fe3c4] to-[#1f9e82]',
  notas: 'from-[#ffe08a] to-[#e8b63c]', correo: 'from-[#7fb4ff] to-[#2f6fd0]',
  calendario: 'from-[#ff9fb6] to-[#e0406a]', mapa: 'from-[#8fe0ff] to-[#2f9ed0]',
  album: 'from-[#c6a8ff] to-[#7b4bc4]', facturas: 'from-[#b9c4d8] to-[#6b7689]',
  insta: 'from-[#f9a03f] via-[#e4405f] to-[#9b35b5]', snap: 'from-[#fff34d] to-[#e8c800]',
  musica: 'from-[#9fe8c0] to-[#2f9e6b]', salud: 'from-[#ffb0b0] to-[#d04545]',
  radio: 'from-[#9fd4ff] to-[#3f7fc0]', libro: 'from-[#e8d6a8] to-[#b08d4a]',
  panel: 'from-[#ffe08a] to-[#d99a2b]', llaves: 'from-[#d8d8e0] to-[#8c8c9c]',
  barra: 'from-[#f0c69a] to-[#b2763c]', barco: 'from-[#a8d8e8] to-[#3b7f99]',
  registro: 'from-[#cfd8e8] to-[#73819b]', herramientas: 'from-[#c8ccd4] to-[#6d7482]',
  escenario: 'from-[#ffb0c8] to-[#b03a62]', consola: 'from-[#b9c4d8] to-[#5a6478]',
  camerino: 'from-[#f6c6e0] to-[#b04f8c]', camaras: 'from-[#b0c4d8] to-[#4a6480]',
  taquilla: 'from-[#ffd9a0] to-[#c98a30]', joya: 'from-[#9ff0d8] to-[#2f9e82]',
  planta: 'from-[#b6e8a8] to-[#3f8f46]', termostato: 'from-[#ffc0a8] to-[#c95f3a]',
  cocina: 'from-[#ffd9b0] to-[#c98a50]', botiquin: 'from-[#ffb8b8] to-[#c74545]',
  camino: 'from-[#c4ccd8] to-[#6b7584]', reloj: 'from-[#d8c8f0] to-[#7b5bc4]',
  puerta: 'from-[#d4c0a8] to-[#8c6b48]', gente: 'from-[#cfc4e8] to-[#6b5c94]',
}
