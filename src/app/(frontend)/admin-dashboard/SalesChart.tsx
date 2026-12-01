'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type SalesData = {
  date: string
  sales: number
}

export default function SalesChart({ data }: { data: SalesData[] }) {
  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-xl font-semibold text-slate-950">Sales analytics</h2>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />

            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} />

            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />

            <Tooltip />

            <Line type="monotone" dataKey="sales" stroke="#145a50" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
