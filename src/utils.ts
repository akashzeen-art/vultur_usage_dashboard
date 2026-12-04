const REGION_NAMES: Record<string, string> = {
  ams: 'Amsterdam',
  atl: 'Atlanta',
  blr: 'Bangalore',
  bom: 'Mumbai',
  cdg: 'Paris',
  del: 'Delhi NCR',
  dfw: 'Dallas',
  ewr: 'New York / NJ',
  fra: 'Frankfurt',
  hnl: 'Honolulu',
  icn: 'Seoul',
  itm: 'Osaka',
  jnb: 'Johannesburg',
  lax: 'Los Angeles',
  lhr: 'London',
  mad: 'Madrid',
  man: 'Manchester',
  mel: 'Melbourne',
  mex: 'Mexico City',
  mia: 'Miami',
  nrt: 'Tokyo',
  ord: 'Chicago',
  sao: 'São Paulo',
  scl: 'Santiago',
  sea: 'Seattle',
  sgp: 'Singapore',
  sjc: 'Silicon Valley',
  sto: 'Stockholm',
  syd: 'Sydney',
  tlv: 'Tel Aviv',
  waw: 'Warsaw',
  yto: 'Toronto',
}

export function regionLabel(code: string): string {
  return REGION_NAMES[code] || code.toUpperCase()
}

export function formatMoney(value: number | undefined | null): string {
  const amount = Number(value ?? 0)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(value: string): string {
  if (!value) return '—'
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatGb(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(2)} TB`
  return `${value.toFixed(2)} GB`
}

export function ramLabel(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(mb % 1024 === 0 ? 0 : 1)} GB`
  return `${mb} MB`
}
