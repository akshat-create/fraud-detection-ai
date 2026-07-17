import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('fraud-sentinel-token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (error) {
    console.error(error)
  }
  return config
})

export async function login(email: string, password: string) {
  const { data } = await api.post('/login', { email, password })
  return data
}

export async function getDashboard() {
  const { data } = await api.get('/dashboard')
  return data
}

export async function getAnalytics() {
  const { data } = await api.get('/analytics')
  return data
}

export async function getFraudHistory() {
  const { data } = await api.get('/fraud-history')
  return data
}

export async function predictTransaction(payload: Record<string, unknown>) {
  const { data } = await api.post('/predict', payload)
  return data
}

export async function uploadTransactions(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
  return data
}

export async function chat(question: string, transaction_id?: string) {
  const { data } = await api.post('/chat', { question, transaction_id })
  return data
}

export async function generateReport(transaction_id: string) {
  const { data } = await api.post('/generate-report', { transaction_id, include_sar: true, include_email: true, include_internal_report: true })
  return data
}

export async function generateEmail(transaction_id: string) {
  const { data } = await api.post('/generate-email', { transaction_id })
  return data
}

export default api
