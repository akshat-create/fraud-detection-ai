import { useState } from 'react'
import { motion } from 'framer-motion'
import { generateEmail, generateReport } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { FileText, Mail, FileSearch } from 'lucide-react'

export function ReportsPage() {
  const [transactionId, setTransactionId] = useState('TXN1203')
  const [report, setReport] = useState<any>(null)
  const [email, setEmail] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleGenerate = async (type: 'report' | 'email') => {
    setLoading(true)
    try {
      if (type === 'report') setReport(await generateReport(transactionId))
      if (type === 'email') setEmail(await generateEmail(transactionId))
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-6"
    >
      <div>
        <div className="section-title">Reports</div>
        <h1 className="headline mt-3">Generate automated communications</h1>
        <p className="mt-2 text-muted-foreground max-w-2xl text-sm leading-relaxed">
          Use the GenAI engine to instantly draft Suspicious Activity Reports (SAR), internal analyst summaries, and customer-facing compliance emails based on the transaction's history and risk score.
        </p>
      </div>
      <Card className="solid-card p-6 border-none shadow-none mt-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1 max-w-md">
            <FileSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
            <Input 
              value={transactionId} 
              onChange={(e) => setTransactionId(e.target.value)} 
              className="pl-10 h-12 bg-background border-border text-foreground font-medium shadow-sm" 
              placeholder="Enter Transaction ID (e.g. TXN1203)" 
            />
          </div>
          <Button onClick={() => handleGenerate('report')} disabled={loading} className="h-12 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <FileText className="mr-2 h-4 w-4" />
            Internal Report
          </Button>
          <Button variant="secondary" onClick={() => handleGenerate('email')} disabled={loading} className="h-12 bg-muted/40 hover:bg-muted/60 text-foreground border border-border shadow-sm">
            <Mail className="mr-2 h-4 w-4" />
            Customer Email
          </Button>
        </div>
      </Card>
      
      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 mb-4">
            <FileText className="h-4 w-4 text-primary" />
            Investigation report
          </div>
          {report?.internal_report?.content ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground p-5 bg-muted/20 rounded-xl border border-border/50">
              {report.internal_report.content}
            </p>
          ) : (
             <div className="text-sm text-muted-foreground p-8 text-center border-2 border-dashed border-border/50 rounded-xl bg-muted/10">
              No report generated yet. Enter a TXN ID and click generate.
            </div>
          )}
        </Card>
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 mb-4">
            <Mail className="h-4 w-4 text-primary" />
            Customer email
          </div>
          {email?.content ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground p-5 bg-muted/20 rounded-xl border border-border/50">
              {email.content}
            </p>
          ) : (
            <div className="text-sm text-muted-foreground p-8 text-center border-2 border-dashed border-border/50 rounded-xl bg-muted/10">
              No email draft generated yet. Enter a TXN ID and click generate.
            </div>
          )}
        </Card>
      </section>
    </motion.div>
  )
}
