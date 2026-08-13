export const BUSINESS = {
  name: 'Clear Comfort Plumbing, Heating & Cooling',
  shortName: 'Clear Comfort',
  tagline: 'The Clear Choice for Your Home’s Comfort',
  phone: '(919) 616-4625',
  phoneHref: 'tel:+19196164625',
  smsHref: 'sms:+19196164625',
  email: 'clearcomfortnc@gmail.com',
  emailHref: 'mailto:clearcomfortnc@gmail.com',
  mailingAddress: 'PO Box 373, Holly Springs, NC 27540',
  city: 'Holly Springs',
  state: 'NC',
  zip: '27540',
  facebook: 'https://www.facebook.com/ClearComfortPlumbingHVAC',
  /** Google review destination — configurable in admin Settings. */
  googleReviewUrl:
    'https://www.google.com/search?q=Clear+Comfort+Plumbing%2C+Heating+%26+Cooling#lrd=0x89ac91dc0e4cdc5b:0x4804fc127c653807,1,,,,',
} as const

export const PRIMARY_AREAS = ['Holly Springs, NC', 'Apex, NC', 'Fuquay-Varina, NC'] as const

export const EXTENDED_AREAS = ['Cary, NC', 'Morrisville, NC', 'Raleigh, NC', 'Durham, NC'] as const

export const ALL_AREAS = [...PRIMARY_AREAS, ...EXTENDED_AREAS]

export const CITY_LINKS = [
  { name: 'Holly Springs, NC', slug: 'holly-springs-nc' },
  { name: 'Apex, NC', slug: 'apex-nc' },
  { name: 'Fuquay-Varina, NC', slug: 'fuquay-varina-nc' },
] as const

/** Options for the "What can we help you with?" flow and lead forms. */
export const HELP_TOPICS = [
  { id: 'no-ac', label: 'My AC isn’t working', service: 'HVAC Repair', icon: 'thermometer-sun' },
  { id: 'no-heat', label: 'My heater isn’t working', service: 'HVAC Repair', icon: 'flame' },
  { id: 'leak', label: 'I have a plumbing leak', service: 'Plumbing Repair', icon: 'droplets' },
  { id: 'clog', label: 'My drain is clogged', service: 'Plumbing Repair', icon: 'shower-head' },
  { id: 'water-heater', label: 'My water heater needs attention', service: 'Water Heater Repair', icon: 'heater' },
  { id: 'maintenance', label: 'I need HVAC maintenance', service: 'HVAC Maintenance', icon: 'wrench' },
  { id: 'new-system', label: 'I need a new HVAC system', service: 'HVAC Installation', icon: 'air-vent' },
  { id: 'filtration', label: 'I want water filtration', service: 'Water Filtration', icon: 'glass-water' },
  { id: 'crawl-space', label: 'I need crawl space services', service: 'Crawl Space Services', icon: 'house' },
  { id: 'backflow', label: 'I need backflow services', service: 'Backflow Services', icon: 'shield-check' },
  { id: 'not-sure', label: 'I’m not sure', service: 'General Inquiry', icon: 'circle-help' },
] as const

export const SERVICE_OPTIONS = [
  'HVAC Repair',
  'HVAC Maintenance',
  'HVAC Installation',
  'Plumbing Repair',
  'Water Heater Repair',
  'Water Filtration',
  'Backflow Services',
  'Crawl Space Services',
  'General Inquiry',
] as const

export const TEAM = ['Unassigned', 'Russell', 'Spencer'] as const
