import { motion } from 'framer-motion'
import { Card } from '@/components/ui/card'
import { Lightbulb, Wrench } from 'lucide-react'

const features = [
  { title: 'Voice Chat Integration', description: 'Ready for speech-to-text integration for investigators on the move.' },
  { title: 'OCR Bank Statements', description: 'Hook a document ingestion service to extract statement data.' },
  { title: 'Multi-language Support', description: 'Extend prompt and notification templates for regional banks.' },
  { title: 'Real-time Notifications', description: 'Use WebSockets or SSE to stream alerts into the dashboard.' },
  { title: 'Streaming LLM Responses', description: 'Render partial answers while the LLM is generating.' },
]

export function SettingsPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-6"
    >
      <div>
        <div className="section-title">Settings & Roadmap</div>
        <h1 className="headline mt-3">Operational controls and future feature hooks</h1>
        <p className="mt-2 text-muted-foreground max-w-2xl text-sm leading-relaxed">
          This system is built with extensibility in mind. Below are the planned GenAI internship features that can be quickly bolted onto the existing architecture. Note: Theme toggling is now available in the sidebar navigation.
        </p>
      </div>
      
      <div className="text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2 mt-8 mb-4">
        <Wrench className="h-4 w-4 text-primary" />
        Extensibility Hooks
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
          >
            <Card className="solid-card p-6 border-none shadow-sm h-full hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <div className="text-base font-bold text-foreground">{feature.title}</div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
