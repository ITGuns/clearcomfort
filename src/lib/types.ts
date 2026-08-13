// ---------- Site content types ----------

export type ServiceCategory = 'HVAC' | 'Plumbing' | 'Home Environment'

export type ServiceSlug =
  | 'hvac'
  | 'hvac-repair'
  | 'plumbing'
  | 'plumbing-repair'
  | 'water-heater-repair'
  | 'water-filtration-services'
  | 'backflow-services'
  | 'crawl-space-services'

export interface ContentSection {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
  numbered?: { title: string; description: string }[]
}

export interface ServiceContent {
  slug: ServiceSlug
  name: string
  navLabel: string
  category: ServiceCategory
  shortDescription: string
  heroTitle: string
  heroSubtitle: string
  intro: string[]
  problems?: { title: string; lead?: string; items: string[] }
  sections: ContentSection[]
  process?: { title: string; description: string }[]
  faqIds: string[]
  ctaLabel: string
  metaTitle: string
  metaDescription: string
}

export type FaqCategory =
  | 'HVAC'
  | 'Plumbing'
  | 'Water Heater'
  | 'Water Filtration'
  | 'Crawl Space'
  | 'General'

export interface Faq {
  id: string
  category: FaqCategory
  question: string
  answer: string
}

export interface Testimonial {
  id: string
  quote: string
  author: string
  source: 'Facebook' | 'Housecall Pro'
}

export type PostCategory =
  | 'HVAC Tips'
  | 'Plumbing Tips'
  | 'Home Comfort'
  | 'Maintenance'
  | 'Seasonal Advice'
  | 'Indoor Air Quality'
  | 'Water Quality'

export interface BlogPost {
  slug: string
  title: string
  category: PostCategory
  excerpt: string
  readingTime: number
  metaDescription: string
  sections: ContentSection[]
}

export interface CityContent {
  slug: string
  name: string
  heroTitle: string
  intro: string[]
  sections: ContentSection[]
  metaTitle: string
  metaDescription: string
}

// ---------- Lead management types ----------

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'appointment_requested'
  | 'appointment_confirmed'
  | 'in_progress'
  | 'completed'
  | 'review_requested'
  | 'won'
  | 'lost'

export type LeadSource =
  | 'website_form'
  | 'phone_call'
  | 'missed_call_textback'
  | 'chat_assistant'
  | 'referral'
  | 'google'
  | 'facebook'

export type PropertyType = 'residential' | 'commercial'

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  service: string
  propertyType: PropertyType | null
  description: string
  preferredTime: string
  source: LeadSource
  status: LeadStatus
  assignedTo: string | null
  tags: string[]
  notes: { at: string; text: string }[]
  activity: { at: string; text: string }[]
  createdAt: string
  updatedAt: string
  demo?: boolean
}

export type OpportunityStage =
  | 'new'
  | 'estimate_sent'
  | 'negotiating'
  | 'scheduled'
  | 'won'
  | 'lost'

export interface Opportunity {
  id: string
  leadId: string
  service: string
  stage: OpportunityStage
  value: number
  probability: number
  notes: string
  nextAction: string
  demo?: boolean
}

export type Channel = 'chat' | 'sms' | 'email' | 'phone'

export interface ConversationMessage {
  at: string
  from: 'customer' | 'business' | 'assistant' | 'system'
  text: string
}

export interface Conversation {
  id: string
  leadId: string | null
  channel: Channel
  subject: string
  messages: ConversationMessage[]
  status: 'open' | 'closed'
  createdAt: string
  demo?: boolean
}

export type ReviewStatus = 'not_requested' | 'sent' | 'opened' | 'completed' | 'reminder_needed'

export interface ReviewRequest {
  id: string
  leadId: string
  customerName: string
  platform: 'google' | 'facebook'
  status: ReviewStatus
  sentAt: string | null
  completedAt: string | null
  demo?: boolean
}

export type AppointmentStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled'

export interface Appointment {
  id: string
  leadId: string
  customerName: string
  service: string
  requestedDate: string
  requestedTime: string
  status: AppointmentStatus
  demo?: boolean
}

export type ContentStatus = 'draft' | 'published' | 'scheduled' | 'archived'

export interface ContentItem {
  id: string
  title: string
  slug: string
  type: 'blog' | 'faq' | 'service' | 'testimonial' | 'promo'
  status: ContentStatus
  seoTitle: string
  metaDescription: string
  publishedAt: string | null
  demo?: boolean
}

export interface AutomationRule {
  id: string
  name: string
  trigger: string
  channel: Channel
  delay: string
  template: string
  enabled: boolean
  /** True until a real SMS/email provider is connected in Settings. */
  requiresIntegration: boolean
}

export interface MissedCallConfig {
  enabled: boolean
  replyTemplate: string
  delaySeconds: number
  businessHoursOnly: boolean
}

export interface AnalyticsEvent {
  at: string
  name: string
  meta?: Record<string, string>
}
