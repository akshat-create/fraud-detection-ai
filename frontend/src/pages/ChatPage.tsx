import { useState } from 'react'
import { motion } from 'framer-motion'
import { chat } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Sparkles, MessageSquare, ArrowRight, ShieldQuestion, FileSearch } from 'lucide-react'

export function ChatPage() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState<Array<Record<string, unknown>>>([])
  const [isLoading, setIsLoading] = useState(false)

  const submit = async (q?: string) => {
    const promptToSubmit = q || question
    if (!promptToSubmit) return
    
    setIsLoading(true)
    setQuestion(promptToSubmit)
    try {
      const response = await chat(promptToSubmit)
      setAnswer(response.answer)
      setSources(response.sources || [])
    } finally {
      setIsLoading(false)
    }
  }

  const quickPrompts = [
    { title: 'Explain recent trends', icon: Sparkles, prompt: 'What are the most common fraud types detected this week?' },
    { title: 'Analyze policies', icon: ShieldQuestion, prompt: 'What are the RBI guidelines for reporting suspected cyber fraud?' },
    { title: 'Case review', icon: FileSearch, prompt: 'Summarize the evidence against TXN1203.' },
  ]

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-6"
    >
      <div>
        <div className="section-title">AI Fraud Investigation Assistant</div>
        <h1 className="headline mt-3">Ask questions in plain English</h1>
      </div>
      
      {!answer && (
        <div className="grid gap-4 md:grid-cols-3 mt-8">
          {quickPrompts.map((p, i) => {
            const Icon = p.icon
            return (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                onClick={() => submit(p.prompt)}
                className="flex flex-col text-left solid-card p-5 border-none shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="font-semibold text-foreground">{p.title}</div>
                <div className="text-sm text-muted-foreground mt-1 line-clamp-2">"{p.prompt}"</div>
              </motion.button>
            )
          })}
        </div>
      )}

      <Card className="solid-card p-6 border-none shadow-none mt-6">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
            <Input 
              value={question} 
              onChange={(e) => setQuestion(e.target.value)} 
              className="pl-10 h-12 bg-background border-border text-foreground text-base shadow-sm" 
              placeholder="Ask about a transaction, rule, or recommended action..." 
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </div>
          <Button onClick={() => submit()} disabled={isLoading} className="h-12 px-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            {isLoading ? 'Searching...' : 'Ask Assistant'} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
      
      {answer && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          <Card className="solid-card p-6 border-primary/20 shadow-md">
            <div className="text-sm font-semibold uppercase tracking-widest text-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Response
            </div>
            <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-foreground p-5 bg-background rounded-xl border border-border/50 shadow-inner">
              {answer}
            </p>
          </Card>
          
          <Card className="solid-card p-6 border-none shadow-none bg-muted/20">
            <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Sources & Citations</div>
            <div className="mt-4 space-y-3">
              {sources.map((source, index) => (
                <div key={index} className="rounded-xl border border-border/50 bg-background p-4 flex items-center justify-between">
                  <div className="font-medium text-foreground flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold">
                      {index + 1}
                    </div>
                    {String(source.source || `Document ${index + 1}`)}
                  </div>
                  {source.score !== undefined && (
                    <div className="text-xs font-semibold px-2 py-1 bg-muted rounded-md text-muted-foreground">
                      Relevance Score: {String(source.score)}
                    </div>
                  )}
                </div>
              ))}
              {sources.length === 0 ? <div className="text-sm text-muted-foreground">No specific sources cited for this response.</div> : null}
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  )
}
