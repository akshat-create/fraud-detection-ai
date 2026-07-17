import { useQuery } from '@tanstack/react-query'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { motion } from 'framer-motion'
import { getDashboard } from '@/lib/api'

import { ChartCard } from '@/components/ChartCard'
import { StatRibbon } from '@/components/StatRibbon'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

export function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard })
  const dashboard = data || {
    total_transactions: 0,
    fraud_transactions: 0,
    fraud_rate: 0,
    high_risk_accounts: 0,
    recent_alerts: [],
    risk_score_distribution: [],
    top_fraud_locations: [],
    fraud_timeline: [],
    fraud_by_merchant: [],
    fraud_by_country: [],
    hourly_fraud_activity: [],
  }

  // Use CSS variables for Recharts so they adapt to Light/Dark mode
  const gridStroke = 'hsl(var(--border))'
  const textStroke = 'hsl(var(--muted-foreground))'

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-6"
    >
      <section className="solid-card p-6 lg:p-8">
        <div className="section-title">Investigation overview</div>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="headline">Fraud Sentinel command center</h1>
            <p className="subtle-text mt-3 max-w-3xl leading-relaxed">
              Track suspicious transactions, monitor risk concentration, and accelerate case handling with GenAI explanations and grounded policy answers.
            </p>
          </div>
          <Badge tone="success" className="w-fit">{isLoading ? 'Refreshing' : 'Live data connected'}</Badge>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatRibbon title="Open Cases" value={String(dashboard.fraud_transactions)} caption="Transactions flagged as suspicious" />
          <StatRibbon title="Fraud Rate" value={`${dashboard.fraud_rate.toFixed(2)}%`} caption="Share of all reviewed transactions" />
          <StatRibbon title="High Risk Accounts" value={String(dashboard.high_risk_accounts)} caption="Accounts with repeated alerts" />
          <StatRibbon title="Recent Alerts" value={String(dashboard.recent_alerts.length)} caption="Latest prioritized fraud events" />
        </div>
      </section>

      {!isLoading && dashboard.total_transactions === 0 && (
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="solid-card bg-primary text-primary-foreground p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-float border-none"
        >
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Your ledger is empty</h2>
            <p className="mt-2 text-primary-foreground/80 max-w-xl text-base leading-relaxed">
              Upload a CSV of historical transactions to train the models and populate this dashboard, or manually score a transaction to test the GenAI engine.
            </p>
          </div>
          <a href="/transactions" className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-8 text-sm font-bold text-primary shadow-lg transition-transform hover:scale-105 active:scale-95 whitespace-nowrap">
            Upload Transactions
          </a>
        </motion.section>
      )}

      <section className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Risk score distribution" subtitle="Fraud risk buckets">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={dashboard.risk_score_distribution} dataKey="count" nameKey="bucket" innerRadius={72} outerRadius={110} paddingAngle={4}>
                {dashboard.risk_score_distribution.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={['#34d399', '#2dd4bf', '#f59e0b', '#f97316', '#ef4444'][index % 5]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Fraud timeline" subtitle="Daily suspicious activity">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dashboard.fraud_timeline}>
              <defs>
                <linearGradient id="fraudTimeline" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" stroke={textStroke} />
              <YAxis stroke={textStroke} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
              <Area type="monotone" dataKey="count" stroke="#34d399" fill="url(#fraudTimeline)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <ChartCard title="Fraud by location" subtitle="Top countries">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dashboard.top_fraud_locations}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="country" stroke={textStroke} />
              <YAxis stroke={textStroke} />
              <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
              <Bar dataKey="count" fill="#38bdf8" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Recent alerts</div>
          <div className="mt-5 space-y-4">
            {dashboard.recent_alerts.slice(0, 6).map((alert: any) => (
              <div key={alert.transaction_id} className="rounded-2xl border border-border/50 bg-background/50 p-4 transition-all hover:bg-background hover:shadow-md hover:-translate-y-1">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-foreground">{alert.merchant || alert.transaction_id}</div>
                    <div className="mt-1 text-sm text-muted-foreground">{alert.transaction_id} &bull; {alert.fraud_type || 'risk event'}</div>
                  </div>
                  <Badge tone="warning" className="shadow-sm">Risk {alert.risk_score}</Badge>
                </div>
              </div>
            ))}
            {dashboard.recent_alerts.length === 0 ? <div className="text-sm text-muted-foreground mt-4">No alerts yet. Upload a CSV or run a prediction to populate the dashboard.</div> : null}
          </div>
        </Card>
      </section>

      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <ChartCard title="Hourly activity" subtitle="Fraud by hour">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dashboard.hourly_fraud_activity}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="hour" stroke={textStroke} />
              <YAxis stroke={textStroke} />
              <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
              <Bar dataKey="count" fill="#f59e0b" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        
        <ChartCard title="Merchant concentration" subtitle="Top suspicious merchants">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={dashboard.fraud_by_merchant}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis type="number" stroke={textStroke} />
              <YAxis type="category" dataKey="merchant" width={100} stroke={textStroke} tick={{ fontSize: 12 }} />
              <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
              <Bar dataKey="count" fill="#a78bfa" radius={[0, 10, 10, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        
        <div className="md:col-span-2 xl:col-span-1">
          <ChartCard title="Country concentration" subtitle="Fraud by country">
            <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dashboard.fraud_by_country}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="country" stroke={textStroke} />
              <YAxis stroke={textStroke} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }} />
              <Area type="monotone" dataKey="count" stroke="#f97316" fill="rgba(249,115,22,0.24)" />
            </AreaChart>
          </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>
    </motion.div>
  )
}
