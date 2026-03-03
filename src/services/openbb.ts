const API_BASE = 'http://localhost:8080'

export interface QuoteData {
  price: number
  open: number
  high: number
  low: number
  change: number
  changePercent: number
  volume: number
  timestamp: string
}

export interface HistoricalData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export const OpenBBService = {
  // Check if API is available
  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/api/status`)
      return response.ok
    } catch {
      return false
    }
  },

  // Get real-time quote
  async getQuote(symbol: string): Promise<QuoteData | null> {
    try {
      const endpoints = [
        `${API_BASE}/api/v1/equity/price/quote?symbol=${symbol}&provider=yfinance`,
        `${API_BASE}/api/v1/crypto/price/quote?symbol=${symbol}&provider=yfinance`,
        `${API_BASE}/api/v1/etf/price/quote?symbol=${symbol}&provider=yfinance`,
      ]
      
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint)
          if (response.ok) {
            const data = await response.json()
            const r = data.results || data
            if (r && (r.price || r.last_price || r.close)) {
              return {
                price: r.price || r.last_price || r.close,
                open: r.open || r.regularMarketOpen || r.price,
                high: r.high || r.regularMarketDayHigh || r.price,
                low: r.low || r.regularMarketDayLow || r.price,
                change: r.change || r.change_amount || 0,
                changePercent: r.change_percent || r.change_percentage || 0,
                volume: r.volume || r.regularMarketVolume || 0,
                timestamp: new Date().toISOString()
              }
            }
          }
        } catch {}
      }
      return null
    } catch (error) {
      console.error(`Failed to fetch quote for ${symbol}:`, error)
      return null
    }
  },

  // Get historical data
  async getHistorical(symbol: string, interval: string = '1d', limit: number = 100): Promise<HistoricalData[]> {
    try {
      const endpoints = [
        `${API_BASE}/api/v1/equity/price/historical?symbol=${symbol}&interval=${interval}&provider=yfinance&limit=${limit}`,
        `${API_BASE}/api/v1/crypto/price/historical?symbol=${symbol}&interval=${interval}&provider=yfinance&limit=${limit}`,
      ]
      
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint)
          if (response.ok) {
            const data = await response.json()
            if (data.results && Array.isArray(data.results)) {
              return data.results.map((r: any) => ({
                date: r.date,
                open: r.open,
                high: r.high,
                low: r.low,
                close: r.close,
                volume: r.volume
              }))
            }
          }
        } catch {}
      }
      return []
    } catch (error) {
      console.error(`Failed to fetch historical for ${symbol}:`, error)
      return []
    }
  },

  // Get all quotes at once
  async getBatchQuotes(symbols: string[]): Promise<Record<string, QuoteData>> {
    const result: Record<string, QuoteData> = {}
    for (const symbol of symbols) {
      const quote = await this.getQuote(symbol)
      if (quote) {
        result[symbol] = quote
      }
    }
    return result
  }
}
