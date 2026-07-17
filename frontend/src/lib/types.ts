export interface AuthUser {
  id: string
  email: string
  full_name: string
  role: string
}

export interface TokenResponse extends AuthUser {
  access_token: string
  token_type: string
}

export interface Transaction {
  id?: string
  transaction_id: string
  account_id: string
  amount: number
  currency: string
  merchant: string
  merchant_category: string
  city?: string | null
  country?: string | null
  device_id?: string | null
  channel: string
  ip_address?: string | null
  transaction_time: string
  is_international: boolean
  is_high_value: boolean
  metadata_json?: Record<string, unknown>
}

export interface Prediction {
  transaction_id: string
  is_fraud: boolean
  probability: number
  risk_score: number
  fraud_type: string
  explanation: string
  model_version: string
  feature_snapshot: Record<string, unknown>
}

export interface DashboardResponse {
  total_transactions: number
  fraud_transactions: number
  fraud_rate: number
  high_risk_accounts: number
  recent_alerts: Array<Record<string, unknown>>
  risk_score_distribution: Array<Record<string, unknown>>
  top_fraud_locations: Array<Record<string, unknown>>
  fraud_timeline: Array<Record<string, unknown>>
  fraud_by_merchant: Array<Record<string, unknown>>
  fraud_by_country: Array<Record<string, unknown>>
  hourly_fraud_activity: Array<Record<string, unknown>>
  generated_at: string
}
