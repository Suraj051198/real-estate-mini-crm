import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import Select from '../components/common/Select'
import { fieldClass, labelClass } from '../components/common/fieldStyles'
import StatusBadge from '../components/leads/StatusBadge'
import { LEAD_STATUSES } from '../constants'
import { useLeads } from '../context/LeadsContext'
import { useToast } from '../context/ToastContext'
import { formatBudget, formatDate, formatDateTime } from '../utils/format'

const NOTE_MAX_LENGTH = 500

export default function LeadDetail() {
  const { id } = useParams()
  const { leads, updateStatus, addNote } = useLeads()
  const showToast = useToast()
  const [noteText, setNoteText] = useState('')
  const [noteError, setNoteError] = useState('')

  const lead = leads.find((item) => item.id === id)

  if (!lead) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
        <EmptyState
          title="Lead not found"
          description="This lead doesn't exist. It may have been removed when the demo data was reset."
          action={
            <Link to="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
              ← Back to leads
            </Link>
          }
        />
      </div>
    )
  }

  // Newest first. Copy before sorting: never mutate state in place.
  const notes = [...lead.notes].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

  const handleStatusChange = (event) => {
    const status = event.target.value
    if (status === lead.status) return
    updateStatus(lead.id, status)
    showToast(`Status changed to ${status}`)
  }

  const handleAddNote = (event) => {
    event.preventDefault()
    const text = noteText.trim()
    if (!text) {
      setNoteError('Write something before adding a note')
      return
    }
    addNote(lead.id, text)
    setNoteText('')
    setNoteError('')
    showToast('Note added')
  }

  const details = [
    {
      label: 'Phone',
      value: (
        <a href={`tel:${lead.phone}`} className="text-indigo-600 tabular-nums hover:underline">
          {lead.phone}
        </a>
      ),
    },
    {
      label: 'Email',
      value: (
        <a href={`mailto:${lead.email}`} className="break-all text-indigo-600 hover:underline">
          {lead.email}
        </a>
      ),
    },
    { label: 'Project', value: lead.project },
    { label: 'Budget', value: formatBudget(lead.budget) },
    { label: 'Source', value: lead.source },
    { label: 'Created', value: formatDate(lead.date) },
  ]

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800">
        ← Back to leads
      </Link>

      <header className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{lead.name}</h1>
            <StatusBadge status={lead.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {lead.project} · {formatBudget(lead.budget)} · via {lead.source}
          </p>
        </div>
        <Select
          label="Update status"
          options={LEAD_STATUSES}
          value={lead.status}
          onChange={handleStatusChange}
          className="sm:w-52"
        />
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Contact &amp; details</h2>
          <dl className="mt-4 space-y-3">
            {details.map((item) => (
              <div key={item.label} className="grid grid-cols-3 gap-2 text-sm">
                <dt className="text-slate-500">{item.label}</dt>
                <dd className="col-span-2 font-medium text-slate-800">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            Notes <span className="font-normal text-slate-400">({notes.length})</span>
          </h2>

          <form onSubmit={handleAddNote} noValidate className="mt-4">
            <label htmlFor="new-note" className={labelClass}>
              Add a note
            </label>
            <textarea
              id="new-note"
              rows={3}
              maxLength={NOTE_MAX_LENGTH}
              placeholder="e.g. Called the client, site visit fixed for Saturday 11 AM"
              value={noteText}
              onChange={(event) => {
                setNoteText(event.target.value)
                if (noteError) setNoteError('')
              }}
              aria-invalid={Boolean(noteError)}
              aria-describedby={noteError ? 'new-note-error' : undefined}
              className={`${fieldClass(Boolean(noteError))} resize-y`}
            />
            <div className="mt-2 flex items-start justify-between gap-3">
              {noteError ? (
                <p id="new-note-error" className="text-xs text-rose-600">
                  {noteError}
                </p>
              ) : (
                <p className="text-xs text-slate-400 tabular-nums">
                  {noteText.length}/{NOTE_MAX_LENGTH}
                </p>
              )}
              <Button type="submit" size="sm">
                Add note
              </Button>
            </div>
          </form>

          {notes.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No notes yet. Log your first call or visit above.</p>
          ) : (
            <ol className="mt-6 space-y-4 border-l border-slate-200 pl-4">
              {notes.map((note) => (
                <li key={note.id} className="relative">
                  <span className="absolute top-1.5 -left-[21px] size-2.5 rounded-full border-2 border-white bg-indigo-500" aria-hidden="true" />
                  <time dateTime={note.createdAt} className="text-xs text-slate-400">
                    {formatDateTime(note.createdAt)}
                  </time>
                  <p className="mt-0.5 text-sm whitespace-pre-wrap text-slate-700">{note.text}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
