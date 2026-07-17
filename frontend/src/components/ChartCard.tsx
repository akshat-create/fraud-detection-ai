import { Card, CardDescription, CardTitle } from './ui/card'

export function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Card className="h-full">
      <CardDescription>{subtitle}</CardDescription>
      <CardTitle className="mt-1">{title}</CardTitle>
      <div className="mt-5 h-[320px]">{children}</div>
    </Card>
  )
}
