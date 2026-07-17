import { useQuery } from '@tanstack/react-query'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar, CartesianGrid, AreaChart, Area } from 'recharts'
import { getAnalytics } from '@/lib/api'
import { ChartCard } from '@/components/ChartCard'
import { Card } from '@/components/ui/card'

export function AnalyticsPage() {
  const { data } = useQuery({ queryKey: ['analytics'], queryFn: getAnalytics })
  const analytics = data || { risk_score_distribution: [], fraud_timeline: [], top_fraud_locations: [], fraud_by_country: [], fraud_by_merchant: [], hourly_fraud_activity: [] }

  const gridStroke = 'hsl(var(--border))'
  const textStroke = 'hsl(var(--muted-foreground))'

  return (
    <div className="space-y-6">
      <div>
        <div className="section-title">Analytics</div>
        <h1 className="headline mt-3">Fraud analytics and detection patterns</h1>
      </div>
      <section className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Risk score distribution" subtitle="Bucketed case severity">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={analytics.risk_score_distribution} dataKey="count" nameKey="bucket" outerRadius={110} innerRadius={72}>
                {analytics.risk_score_distribution.map((_: any, index: number) => (
                  <Cell key={index} fill={['#22c55e', '#38bdf8', '#f59e0b', '#f97316', '#ef4444'][index % 5]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Fraud timeline" subtitle="Case frequency over time">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.fraud_timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" stroke={textStroke} />
              <YAxis stroke={textStroke} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
              <Area type="monotone" dataKey="count" stroke="#34d399" fill="rgba(52,211,153,0.2)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Top countries</div>
          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.top_fraud_locations}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="country" stroke={textStroke} />
                <YAxis stroke={textStroke} />
                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
                <Bar dataKey="count" fill="#38bdf8" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Merchant clusters</div>
          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={analytics.fraud_by_merchant}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis type="number" stroke={textStroke} />
                <YAxis type="category" dataKey="merchant" width={120} stroke={textStroke} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
                <Bar dataKey="count" fill="#a78bfa" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="solid-card p-6 md:col-span-2 xl:col-span-1 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Hourly fraud activity</div>
          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.hourly_fraud_activity}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="hour" stroke={textStroke} />
                <YAxis stroke={textStroke} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
                <Area type="monotone" dataKey="count" stroke="#f59e0b" fill="rgba(245,158,11,0.18)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>
    </div>
  )
}
