import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { getFraudHistory, predictTransaction, uploadTransactions } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { UploadCloud, Zap, FileText, Mail } from 'lucide-react'

const initialTransaction = {
  transaction_id: 'TXN1203',
  account_id: 'ACC9001',
  amount: 12500,
  currency: 'USD',
  merchant: 'Global Gift Cards',
  merchant_category: 'gift cards',
  city: 'London',
  country: 'GB',
  device_id: 'device-9988',
  channel: 'card',
  ip_address: '94.21.8.10',
  transaction_time: new Date().toISOString(),
  is_international: true,
  is_high_value: true,
}

export function TransactionsPage() {
  const [transaction, setTransaction] = useState(initialTransaction)
  const [result, setResult] = useState<any>(null)
  const [uploadState, setUploadState] = useState<string>('')
  const { data: historyData } = useQuery({ queryKey: ['fraud-history'], queryFn: getFraudHistory })

  const handlePredict = async () => {
    const response = await predictTransaction(transaction)
    setResult(response)
  }

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setUploadState('Processing CSV... Please wait while the Random Forest model analyzes the batch.')
    try {
      const response = await uploadTransactions(file)
      setUploadState(`Success! Inserted ${response.inserted} transactions and flagged ${response.fraud_count} suspicious cases.`)
    } catch (error) {
      setUploadState('Upload failed. Ensure the CSV has the required columns.')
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
        <div className="section-title">Transactions</div>
        <h1 className="headline mt-3">Upload a batch or inspect a single payment</h1>
      </div>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-primary" />
            Bulk upload CSV
          </div>
          <p className="mt-2 text-sm text-muted-foreground/80 leading-relaxed">
            Upload historical transaction data. Our ML models will automatically score each transaction and flag anomalies for investigation.
          </p>
          <div className="mt-4 rounded-2xl border-2 border-dashed border-border/50 bg-muted/20 p-8 text-center text-sm text-muted-foreground hover:bg-muted/40 transition-colors">
            <div className="font-medium text-foreground mb-2">Drop your CSV here</div>
            Required columns: transaction_id, account_id, amount, merchant, transaction_time
            <div className="mt-6 flex justify-center">
              <Input type="file" accept=".csv" onChange={handleUpload} className="max-w-[250px] cursor-pointer" />
            </div>
          </div>
          {uploadState && (
            <div className={`mt-4 text-sm font-medium p-4 rounded-xl border ${uploadState.includes('failed') ? 'bg-danger/10 text-danger border-danger/20' : 'bg-primary/10 text-primary border-primary/20'}`}>
              {uploadState}
            </div>
          )}
        </Card>
        
        <Card className="solid-card p-6 border-none shadow-none">
          <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            Manual fraud scoring
          </div>
          <p className="mt-2 text-sm text-muted-foreground/80 leading-relaxed">
            Test the ML model directly. Modify the inputs below and generate a GenAI explanation instantly.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Input className="bg-background text-foreground border-border" value={transaction.transaction_id} onChange={(e) => setTransaction({ ...transaction, transaction_id: e.target.value })} placeholder="Transaction ID" />
            <Input className="bg-background text-foreground border-border" value={transaction.account_id} onChange={(e) => setTransaction({ ...transaction, account_id: e.target.value })} placeholder="Account ID" />
            <Input className="bg-background text-foreground border-border" type="number" value={transaction.amount} onChange={(e) => setTransaction({ ...transaction, amount: Number(e.target.value) })} placeholder="Amount" />
            <Input className="bg-background text-foreground border-border" value={transaction.currency} onChange={(e) => setTransaction({ ...transaction, currency: e.target.value })} placeholder="Currency" />
            <Input className="bg-background text-foreground border-border" value={transaction.merchant} onChange={(e) => setTransaction({ ...transaction, merchant: e.target.value })} placeholder="Merchant" />
            <Input className="bg-background text-foreground border-border" value={transaction.merchant_category} onChange={(e) => setTransaction({ ...transaction, merchant_category: e.target.value })} placeholder="Merchant category" />
            <Input className="bg-background text-foreground border-border" value={transaction.country} onChange={(e) => setTransaction({ ...transaction, country: e.target.value })} placeholder="Country" />
            <Input className="bg-background text-foreground border-border" value={transaction.device_id} onChange={(e) => setTransaction({ ...transaction, device_id: e.target.value })} placeholder="Device ID" />
          </div>
          <Textarea className="mt-4 bg-muted/30 border-border text-foreground text-xs font-mono" value={JSON.stringify(transaction, null, 2)} readOnly />
          <Button className="mt-5 w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md" onClick={handlePredict}>Predict & Explain Fraud</Button>
        </Card>
      </section>

      {result && (
        <motion.section 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]"
        >
          <Card className="solid-card p-6 border-primary/20 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none" />
            <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Prediction result</div>
            <div className="mt-4 flex items-center gap-4">
              <Badge tone={result.prediction.is_fraud ? 'danger' : 'success'} className="px-4 py-1.5 text-sm shadow-sm">
                {result.prediction.is_fraud ? '🚨 Fraud suspected' : '✅ Legitimate'}
              </Badge>
              <span className="text-sm font-bold text-foreground">Risk Score: <span className={result.prediction.is_fraud ? 'text-danger' : 'text-primary'}>{result.prediction.risk_score}</span></span>
            </div>
            <p className="mt-6 text-sm leading-7 text-foreground font-medium p-4 bg-muted/40 rounded-xl border border-border/50">
              {result.plain_english_explanation}
            </p>
            <div className="mt-4 rounded-xl border border-border/50 bg-background/50 p-4 text-sm text-muted-foreground">
              <div className="font-bold text-foreground uppercase tracking-widest text-xs mb-1">Detected Fraud Type</div>
              <div className="text-primary font-medium">{result.prediction.fraud_type}</div>
            </div>
          </Card>
          
          <Card className="solid-card p-6 border-none shadow-none">
            <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Generated outputs</div>
            <div className="mt-4 space-y-4 text-sm text-muted-foreground">
              <div className="rounded-xl border border-border/50 bg-muted/20 p-5">
                <div className="font-bold text-foreground mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Investigation Report
                </div>
                <p className="whitespace-pre-wrap leading-relaxed">{result.investigation_report?.content}</p>
              </div>
              <div className="rounded-xl border border-border/50 bg-muted/20 p-5">
                <div className="font-bold text-foreground mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Customer Email Draft
                </div>
                <p className="whitespace-pre-wrap leading-relaxed">{result.customer_email?.content}</p>
              </div>
            </div>
          </Card>
        </motion.section>
      )}

      <Card className="solid-card p-6 border-none shadow-none">
        <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Recent Fraud History</div>
        <div className="mt-5 space-y-3">
          {(historyData?.items || []).slice(0, 8).map((item: any) => (
            <div key={item.transaction_id} className="flex flex-col gap-2 rounded-xl border border-border/50 bg-background p-4 hover:shadow-sm transition-all md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-semibold text-foreground flex items-center gap-2">
                  {item.transaction_id} 
                  <span className="text-muted-foreground font-normal">&bull; {item.merchant}</span>
                </div>
                <div className="mt-1 text-sm text-muted-foreground font-medium">{item.country || 'Unknown'} &bull; {item.fraud_type}</div>
              </div>
              <Badge tone={item.is_fraud ? 'danger' : 'success'} className="shadow-sm">Risk {item.risk_score}</Badge>
            </div>
          ))}
          {(historyData?.items || []).length === 0 ? (
            <div className="text-sm text-muted-foreground p-8 text-center border-2 border-dashed border-border/50 rounded-xl bg-muted/10">
              <div className="font-medium text-foreground mb-1">No fraud history yet</div>
              Score a transaction manually or upload a CSV to start populating your ledger.
            </div>
          ) : null}
        </div>
      </Card>
    </motion.div>
  )
}
