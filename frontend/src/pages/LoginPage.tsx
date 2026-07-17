import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { motion } from 'framer-motion'
import { login } from '@/lib/api'
import { setAuth } from '@/store/authSlice'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { BrainCircuit } from 'lucide-react'

export function LoginPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [email, setEmail] = useState('analyst@bank.com')
  const [password, setPassword] = useState('ChangeMe123!')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const response = await login(email, password)
      dispatch(setAuth({ token: response.access_token, user: response }))
      navigate('/')
    } catch (err) {
      setError('Unable to authenticate with the backend.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 py-12 bg-background transition-colors duration-300">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
        
        {/* Marketing / Info Section */}
        <motion.section 
          initial={{ opacity: 0, x: -30 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="solid-card bg-primary text-primary-foreground p-8 lg:p-14 relative overflow-hidden shadow-float"
        >
          <div className="absolute inset-0 bg-primary/20 pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-primary shadow-lg">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <div className="text-xl font-bold tracking-tight text-primary-foreground">Fraud Sentinel AI</div>
            </div>

            <div className="text-sm font-bold uppercase tracking-[0.2em] text-primary-foreground/80">Investigation Console</div>
            <h1 className="headline mt-4 max-w-2xl leading-tight text-primary-foreground">GenAI-powered fraud detection, explanation, and compliance reporting.</h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/90 font-medium">
              Review suspicious payments, ask grounded banking questions, generate customer-safe communications, and keep every investigation auditable—all from one secure platform.
            </p>
            
            <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                ['ML Risk Scoring', 'Random Forest + XGBoost + SMOTE'],
                ['RAG Assistant', 'RBI, AML, cybersecurity policy context'],
                ['Case Automation', 'Reports, emails, SAR drafts, logs'],
              ].map(([title, value], i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + (i * 0.1) }}
                  key={title} 
                  className="rounded-2xl bg-primary-foreground/10 p-5 shadow-sm"
                >
                  <div className="text-xs font-bold uppercase tracking-widest text-primary-foreground/80 mb-2">{title}</div>
                  <div className="text-sm text-primary-foreground font-medium">{value}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Login Form Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
        >
          <Card className="flex flex-col justify-center p-8 lg:p-12 solid-card border-none shadow-float relative overflow-hidden">
          <div className="absolute inset-0 bg-card pointer-events-none" />
          <div className="relative z-10">
            <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Analyst Sign In</div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Access the cockpit</h2>
            
            <form onSubmit={handleSubmit} className="mt-10 space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Email address</label>
                <Input 
                  value={email} 
                  onChange={(event) => setEmail(event.target.value)} 
                  placeholder="analyst@bank.com" 
                  type="email" 
                  className="bg-muted/50 border-transparent focus-visible:ring-primary h-12 text-foreground"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">Password</label>
                <Input 
                  value={password} 
                  onChange={(event) => setPassword(event.target.value)} 
                  placeholder="••••••••" 
                  type="password" 
                  className="bg-muted/50 border-transparent focus-visible:ring-primary h-12 text-foreground"
                />
              </div>
              
              {error && (
                <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger font-medium animate-in fade-in slide-in-from-top-2">
                  {error}
                </div>
              )}
              
              <Button type="submit" className="w-full h-12 text-base font-semibold shadow-md bg-primary hover:bg-primary/90 text-primary-foreground" disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign in securely'}
              </Button>
            </form>
            
            <div className="mt-8 rounded-2xl border border-border/50 bg-muted/20 p-4 text-sm text-muted-foreground leading-relaxed">
              Demo credentials are seeded on backend startup. Use the values from <strong className="text-foreground font-semibold">.env</strong> if you changed them.
            </div>
          </div>
        </Card>
        </motion.div>
      </div>
    </div>
  )
}
