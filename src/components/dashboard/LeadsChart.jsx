import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LEAD_SOURCES } from '../../constants'
import { getCountAxis } from '../../utils/chartAxis'

// One series, so one color (the app's indigo accent) and no legend: the title names it.
const BAR_COLOR = '#4f46e5'
const BAR_HOVER_COLOR = '#6366f1'
const GRID_COLOR = '#e2e8f0'
const AXIS_TEXT = '#64748b'
const LABEL_TEXT = '#334155'

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { source, count } = payload[0].payload
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="font-medium text-slate-900">{source}</p>
      <p className="text-slate-600 tabular-nums">
        {count} {count === 1 ? 'lead' : 'leads'}
      </p>
    </div>
  )
}

/**
 * Horizontal bars so long source names ("Google Ads") stay readable on phones.
 * Sorted by count so the biggest channel is on top. Uses all leads, like the
 * summary cards.
 */
export default function LeadsChart({ leads }) {
  const data = useMemo(() => {
    const counts = Object.fromEntries(LEAD_SOURCES.map((source) => [source, 0]))
    for (const lead of leads) {
      if (lead.source in counts) counts[lead.source] += 1
    }
    return LEAD_SOURCES.map((source) => ({ source, count: counts[source] })).sort(
      (a, b) => b.count - a.count,
    )
  }, [leads])

  // data is sorted, so the first bar is the longest.
  const axis = getCountAxis(data[0]?.count ?? 0)

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-base font-semibold text-slate-900">Leads by source</h2>
      <p className="text-sm text-slate-500">Which channels bring in enquiries (all {leads.length} leads)</p>

      <div className="mt-4 h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid horizontal={false} stroke={GRID_COLOR} />
            <XAxis
              type="number"
              domain={axis.domain}
              ticks={axis.ticks}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: AXIS_TEXT, fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="source"
              width={84}
              axisLine={false}
              tickLine={false}
              tick={{ fill: LABEL_TEXT, fontSize: 12 }}
            />
            <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip />} />
            <Bar
              dataKey="count"
              fill={BAR_COLOR}
              activeBar={{ fill: BAR_HOVER_COLOR }}
              radius={[0, 4, 4, 0]}
              maxBarSize={20}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Same numbers as a table for screen readers. */}
      <table className="sr-only">
        <caption>Leads by source</caption>
        <thead>
          <tr>
            <th scope="col">Source</th>
            <th scope="col">Leads</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.source}>
              <th scope="row">{row.source}</th>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
