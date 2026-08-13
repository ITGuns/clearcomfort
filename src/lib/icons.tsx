import {
  AirVent,
  CircleHelp,
  Droplets,
  Fan,
  Flame,
  GlassWater,
  Heater,
  House,
  ShieldCheck,
  ShowerHead,
  Snowflake,
  ThermometerSun,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ServiceSlug } from './types'

const TOPIC_ICONS: Record<string, LucideIcon> = {
  'thermometer-sun': ThermometerSun,
  flame: Flame,
  droplets: Droplets,
  'shower-head': ShowerHead,
  heater: Heater,
  wrench: Wrench,
  'air-vent': AirVent,
  'glass-water': GlassWater,
  house: House,
  'shield-check': ShieldCheck,
  'circle-help': CircleHelp,
}

export function topicIcon(name: string): LucideIcon {
  return TOPIC_ICONS[name] ?? CircleHelp
}

export const SERVICE_ICONS: Record<ServiceSlug, LucideIcon> = {
  hvac: Fan,
  'hvac-repair': ThermometerSun,
  plumbing: Droplets,
  'plumbing-repair': Wrench,
  'water-heater-repair': Heater,
  'water-filtration-services': GlassWater,
  'backflow-services': ShieldCheck,
  'crawl-space-services': House,
}

export { Snowflake, Flame, Droplets }
