import type { ServiceSlug } from './types'

/**
 * Photography registry — every image is a real asset from clearcomfortnc.com,
 * re-encoded to WebP in public/images/. Alt text is written for screen readers,
 * never keyword-stuffed.
 */
export interface SiteImage {
  src: string
  alt: string
}

const img = (file: string, alt: string): SiteImage => ({ src: `/images/${file}.webp`, alt })

export const SERVICE_IMAGES: Record<ServiceSlug, { banner: SiteImage; detail: SiteImage }> = {
  hvac: {
    banner: img('hvac-repair-banner', 'A technician testing the electrical connections on an outdoor HVAC unit.'),
    detail: img('hvac-detail', 'Refrigerant gauges connected to an air conditioning system during service.'),
  },
  'hvac-repair': {
    banner: img('hvac-repair-banner', 'A technician diagnosing an outdoor air conditioning unit with a multimeter.'),
    detail: img('hvac-repair-detail', 'Close-up of an HVAC technician servicing an air conditioner’s internal components.'),
  },
  plumbing: {
    banner: img('plumbing-banner', 'A plumber tightening a pipe fitting with a pipe wrench.'),
    detail: img('plumbing-detail', 'Plumbing tools and fittings laid out beside a copper pipe.'),
  },
  'plumbing-repair': {
    banner: img('plumbing-repair-banner', 'A plumber repairing the supply line beneath a bathroom sink.'),
    detail: img('plumbing-repair-detail', 'A plumber in work gloves tightening a fitting during a repair.'),
  },
  'water-heater-repair': {
    banner: img('water-heater-banner', 'A residential water heater installed in a utility space.'),
    detail: img('water-heater-detail', 'A technician checking the controls on a water heater tank.'),
  },
  'water-filtration-services': {
    banner: img('filtration-banner', 'A multi-stage whole-house water filtration system mounted on a wall.'),
    detail: img('filtration-detail', 'A technician replacing cartridges in an under-sink water filter.'),
  },
  'backflow-services': {
    banner: img('plumbing-banner', 'Backflow prevention valves and piping on a commercial property.'),
    detail: img('plumbing-detail', 'Close-up of valves and pipework used in backflow prevention.'),
  },
  'crawl-space-services': {
    banner: img('crawl-banner', 'An encapsulated crawl space with insulated floor joists and ductwork.'),
    detail: img('crawl-detail', 'A white vapor barrier lining the floor and walls of a crawl space.'),
  },
}

export const PAGE_IMAGES = {
  home: img('home-hero', 'Two residential air conditioning units beside a home.'),
  about: img('about-banner', 'Air conditioning units installed alongside a house.'),
  aboutDetail: img('about-detail', 'Refrigerant gauges being used to service an HVAC system.'),
  faq: img('faq-banner', 'HVAC service gauges and hand tools arranged on a work surface.'),
  blog: img('blog-banner', 'A technician’s tools resting beside heating and cooling equipment.'),
  contact: img('contact-banner', 'A technician kneeling beside an outdoor heat pump unit.'),
  testimonials: img('testimonials-banner', 'Residential air conditioning units outside a brick home.'),
  crawl2: img('crawl-2', 'A sealed crawl space with a clean vapor barrier.'),
  crawl3: img('crawl-3', 'Insulated ductwork running through a crawl space.'),
} as const

export const CITY_IMAGES: Record<string, SiteImage> = {
  'holly-springs-nc': img('city-holly-springs', 'Air conditioning units outside a home in Holly Springs, North Carolina.'),
  'apex-nc': img('city-apex', 'A residential neighborhood of the kind we serve across Apex, North Carolina.'),
  'fuquay-varina-nc': img('city-fuquay-varina', 'A home in Fuquay-Varina, North Carolina.'),
}

/** Work gallery — a mixed set used by the homepage carousel. */
export const GALLERY: SiteImage[] = [
  SERVICE_IMAGES['hvac-repair'].banner,
  SERVICE_IMAGES.plumbing.banner,
  SERVICE_IMAGES['crawl-space-services'].banner,
  SERVICE_IMAGES['water-filtration-services'].banner,
  SERVICE_IMAGES['water-heater-repair'].banner,
  SERVICE_IMAGES['plumbing-repair'].banner,
  PAGE_IMAGES.crawl2,
  SERVICE_IMAGES.hvac.detail,
]
