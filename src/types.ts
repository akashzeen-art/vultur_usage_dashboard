export interface VultrAccount {
  name: string
  email: string
  balance: number
  pending_charges: number
  last_payment_date: string
  last_payment_amount: number
}

export interface VultrInstance {
  id: string
  label: string
  hostname: string
  os: string
  ram: number
  disk: number
  main_ip: string
  vcpu_count: number
  region: string
  plan: string
  date_created: string
  status: string
  power_status: string
  server_status: string
  allowed_bandwidth: number
  pending_charges?: number
  tags?: string[]
}

export interface PendingCharge {
  description: string
  product: string
  start_date: string
  end_date: string
  units: number
  unit_type: string
  unit_price: number
  total: number
}

export interface BandwidthPeriod {
  timestamp_start: string
  timestamp_end: string
  gb_in: number
  gb_out: number
  total_instance_hours: number
  total_instance_count: number
  instance_bandwidth_credits: number
  free_bandwidth_credits: number
  purchased_bandwidth_credits: number
  overage: number
  overage_unit_cost: number
  overage_cost: number
}

export interface AccountBandwidth {
  previous_month: BandwidthPeriod
  current_month_to_date: BandwidthPeriod
  current_month_projected: BandwidthPeriod
}

export interface DailyInstanceUsage {
  id: string
  label: string
  gbIn: number
  gbOut: number
  gbTotal: number
}

export interface DailyUsage {
  date: string
  gbIn: number
  gbOut: number
  gbTotal: number
  estimatedCost: number
  instances: DailyInstanceUsage[]
}

export type DateFilterMode = 'today' | '7d' | '30d' | 'month' | 'custom'

export interface DashboardOverview {
  account: VultrAccount
  instances: VultrInstance[]
  pendingCharges: PendingCharge[]
  bandwidth: AccountBandwidth
  daily: DailyUsage[]
  dailyCostEstimate: number
  range: { start: string; end: string; days: number }
}
