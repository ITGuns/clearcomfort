import { useState } from 'react'
import {
  Archive,
  ArchiveRestore,
  CalendarClock,
  CheckCircle2,
  FilePlus2,
  FileText,
  Info,
  Pencil,
  Upload,
} from 'lucide-react'
import type { ContentItem, ContentStatus } from '@/lib/types'
import { db, newId, useCollection } from '@/lib/store/db'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { Card, DemoBadge, EmptyState, KpiCard, PageHeader, Table } from '../components'

type ContentType = ContentItem['type']
type BadgeTone = 'brand' | 'sky' | 'flame' | 'green' | 'amber' | 'slate'

const TYPE_FILTERS: { value: 'all' | ContentType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'blog', label: 'Blog' },
  { value: 'faq', label: 'FAQ' },
  { value: 'service', label: 'Service' },
  { value: 'testimonial', label: 'Testimonial' },
  { value: 'promo', label: 'Promo' },
]

const TYPE_BADGES: Record<ContentType, { label: string; tone: BadgeTone }> = {
  blog: { label: 'Blog', tone: 'brand' },
  faq: { label: 'FAQ', tone: 'sky' },
  service: { label: 'Service', tone: 'green' },
  testimonial: { label: 'Testimonial', tone: 'amber' },
  promo: { label: 'Promo', tone: 'flame' },
}

const STATUS_BADGES: Record<ContentStatus, { label: string; tone: BadgeTone }> = {
  published: { label: 'Published', tone: 'green' },
  draft: { label: 'Draft', tone: 'slate' },
  scheduled: { label: 'Scheduled', tone: 'amber' },
  archived: { label: 'Archived', tone: 'slate' },
}

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'archived', label: 'Archived' },
]

const STATUS_EDIT_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'archived', label: 'Archived' },
]

const TYPE_OPTIONS = [
  { value: 'blog', label: 'Blog post' },
  { value: 'faq', label: 'FAQ' },
  { value: 'service', label: 'Service page' },
  { value: 'testimonial', label: 'Testimonial' },
  { value: 'promo', label: 'Promo' },
]

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ContentAdmin() {
  const items = useCollection<ContentItem>('content')
  const toast = useToast()

  const [typeFilter, setTypeFilter] = useState<'all' | ContentType>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | ContentStatus>('all')

  // Edit drawer holds a working copy of the item being edited.
  const [edit, setEdit] = useState<ContentItem | null>(null)

  // "New content" modal state.
  const [createOpen, setCreateOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newType, setNewType] = useState<ContentType>('blog')
  const [newSlug, setNewSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

  const counts = {
    published: items.filter((i) => i.status === 'published').length,
    draft: items.filter((i) => i.status === 'draft').length,
    scheduled: items.filter((i) => i.status === 'scheduled').length,
    archived: items.filter((i) => i.status === 'archived').length,
  }

  const filtered = items.filter(
    (i) => (typeFilter === 'all' || i.type === typeFilter) && (statusFilter === 'all' || i.status === statusFilter),
  )

  // "Clear all data" keeps this registry (it is configuration, not CRM data), so an empty
  // registry only happens once every entry is deleted — a different story from filters matching nothing.
  const registryEmpty = items.length === 0

  function setStatus(item: ContentItem, status: ContentStatus) {
    db.upsert<ContentItem>('content', {
      ...item,
      status,
      publishedAt: status === 'published' ? new Date().toISOString() : item.publishedAt,
    })
    if (status === 'published') {
      toast(
        `“${item.title}” is marked published in this registry. Live pages still render from the site's content modules until a CMS is connected.`,
        'info',
      )
    } else if (status === 'archived') {
      toast('Archived in the local content registry.')
    } else {
      toast('Restored to draft in the local content registry.')
    }
  }

  function saveEdit() {
    if (!edit) return
    db.upsert<ContentItem>('content', {
      ...edit,
      title: edit.title.trim(),
      slug: slugify(edit.slug) || slugify(edit.title),
      seoTitle: edit.seoTitle.trim(),
      metaDescription: edit.metaDescription.trim(),
      publishedAt: edit.status === 'published' && !edit.publishedAt ? new Date().toISOString() : edit.publishedAt,
    })
    setEdit(null)
    toast('Saved to the local content registry — connect a CMS to push changes to the live site.', 'info')
  }

  function createItem() {
    const title = newTitle.trim()
    if (!title) return
    db.upsert<ContentItem>('content', {
      id: newId('content'),
      title,
      slug: slugify(newSlug) || slugify(title),
      type: newType,
      status: 'draft',
      seoTitle: title,
      metaDescription: '',
      publishedAt: null,
    })
    setCreateOpen(false)
    setNewTitle('')
    setNewType('blog')
    setNewSlug('')
    setSlugTouched(false)
    toast('Draft created in the local content registry — open Edit to fill in SEO metadata.')
  }

  const metaLen = edit ? edit.metaDescription.length : 0

  return (
    <>
      <PageHeader
        title="Content"
        description="Workflow status and SEO metadata for blog posts, FAQs, service pages, testimonials, and promos."
        actions={
          <Button variant="secondary" size="sm" onClick={() => setCreateOpen(true)}>
            <FilePlus2 className="size-4" aria-hidden="true" />
            New content
          </Button>
        }
      />

      {/* KPI row — hidden while the registry is empty so a row of zeros can't read as "the site has no articles". */}
      {!registryEmpty && (
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <KpiCard label="Published" value={counts.published} icon={CheckCircle2} tone="green" />
          <KpiCard label="Drafts" value={counts.draft} icon={FileText} tone="brand" />
          <KpiCard label="Scheduled" value={counts.scheduled} icon={CalendarClock} tone="sky" />
          <KpiCard label="Archived" value={counts.archived} icon={Archive} tone="flame" />
        </div>
      )}

      {/* Filters — nothing to narrow down until the registry has entries. */}
      {!registryEmpty && (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by content type">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTypeFilter(t.value)}
                aria-pressed={typeFilter === t.value}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  typeFilter === t.value
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-brand-50 hover:text-brand-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="w-44">
            <Select
              label="Status"
              options={STATUS_FILTER_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ContentStatus)}
            />
          </div>
        </div>
      )}

      {/* Table */}
      {registryEmpty ? (
        <EmptyState
          title="No content entries tracked yet"
          hint="This registry tracks workflow status and SEO metadata for the site's articles, FAQs, service pages, testimonials, and promos — the live article copy itself lives in src/lib/content/posts.ts and is unaffected. Use “New content” above to add a tracked entry."
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No content matches these filters" hint="Try a different type or status, or create new content." />
      ) : (
        <Table head={['Title', 'Type', 'Status', 'Slug', 'Published', 'Actions']}>
          {filtered.map((item) => (
            <tr key={item.id} className="transition-colors hover:bg-slate-50/60">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="max-w-xs truncate font-semibold text-slate-800" title={item.title}>
                    {item.title}
                  </span>
                  <DemoBadge show={item.demo} />
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge tone={TYPE_BADGES[item.type].tone}>{TYPE_BADGES[item.type].label}</Badge>
              </td>
              <td className="px-4 py-3">
                <Badge tone={STATUS_BADGES[item.status].tone}>{STATUS_BADGES[item.status].label}</Badge>
              </td>
              <td className="px-4 py-3">
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">{item.slug}</code>
              </td>
              <td className="px-4 py-3 text-slate-500">{formatDate(item.publishedAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setEdit({ ...item })}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit
                  </Button>
                  {(item.status === 'draft' || item.status === 'scheduled') && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(item, 'published')}>
                      <Upload className="size-4" aria-hidden="true" />
                      Publish
                    </Button>
                  )}
                  {item.status === 'published' && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(item, 'archived')}>
                      <Archive className="size-4" aria-hidden="true" />
                      Archive
                    </Button>
                  )}
                  {item.status === 'archived' && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(item, 'draft')}>
                      <ArchiveRestore className="size-4" aria-hidden="true" />
                      Restore
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      {/* Integration note */}
      <Card className="mt-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Info className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-brand-950">How publishing works here</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              Live blog articles render from the site's content modules (
              <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">src/lib/content/posts.ts</code>). This registry
              tracks workflow status and SEO metadata; connect a headless CMS or database as the integration point to
              make edits flow to the live pages.
            </p>
          </div>
        </div>
      </Card>

      {/* Edit drawer */}
      <Modal open={edit !== null} onClose={() => setEdit(null)} title="Edit content" placement="right">
        {edit && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              saveEdit()
            }}
          >
            <div className="flex items-center gap-2">
              <Badge tone={TYPE_BADGES[edit.type].tone}>{TYPE_BADGES[edit.type].label}</Badge>
              <DemoBadge show={edit.demo} />
            </div>
            <Input
              label="Title"
              required
              value={edit.title}
              onChange={(e) => setEdit({ ...edit, title: e.target.value })}
            />
            <Input
              label="Slug"
              required
              hint="Lowercase, hyphenated — used in the page URL."
              value={edit.slug}
              onChange={(e) => setEdit({ ...edit, slug: e.target.value })}
            />
            <Input
              label="SEO title"
              value={edit.seoTitle}
              onChange={(e) => setEdit({ ...edit, seoTitle: e.target.value })}
            />
            <Textarea
              label="Meta description"
              value={edit.metaDescription}
              onChange={(e) => setEdit({ ...edit, metaDescription: e.target.value })}
              hint={`${metaLen}/160 characters — aim for 160 or fewer.`}
              error={metaLen > 160 ? `${metaLen}/160 characters — trim to 160 or fewer for search snippets.` : undefined}
            />
            <Select
              label="Status"
              options={STATUS_EDIT_OPTIONS}
              value={edit.status}
              onChange={(e) => setEdit({ ...edit, status: e.target.value as ContentStatus })}
              hint={
                edit.status === 'published' && !edit.publishedAt
                  ? 'Publish date will be set to today when you save.'
                  : undefined
              }
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setEdit(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" size="sm">
                Save changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* New content modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New content"
        placement="center"
      >
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            createItem()
          }}
        >
          <Input
            label="Title"
            required
            placeholder="e.g. Spring AC Tune-Up Checklist"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value)
              if (!slugTouched) setNewSlug(slugify(e.target.value))
            }}
          />
          <Select
            label="Type"
            options={TYPE_OPTIONS}
            value={newType}
            onChange={(e) => setNewType(e.target.value as ContentType)}
          />
          <Input
            label="Slug"
            required
            hint="Auto-suggested from the title — lowercase, hyphenated."
            value={newSlug}
            onChange={(e) => {
              setNewSlug(e.target.value)
              setSlugTouched(e.target.value !== '')
            }}
          />
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
            New items start as drafts in this local registry. Body copy lives in the site's content modules until a CMS
            is connected.
          </p>
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm">
              Create draft
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
