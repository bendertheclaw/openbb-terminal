import { OpenBBService } from './openbb'

export interface PriceData {
  symbol: string
  price: number
  open: number
  high: number
  low: number
  change: number
  changePct: number
  volume: number
  timestamp: number
  isReal: boolean
}

class DataStore {
  private data: Map<string, PriceData> = new Map()
  private subs: Set<(data: PriceData[]) => void> = new Set()
  private interval: any = null
  private symbols: string[] = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'BTC']
  private isInit = false

  private fallbacks: Record<string, any> = {
    'AAPL': { price: 228.50, open: 226.20, high: 230.15, low: 225.80, volume: 45000000 },
    'MSFT': { price: 425.80, open: 422.50, high: 428.20, low: 421.00, volume: 22000000 },
    'GOOGL': { price: 168.35, open: 166.80, high: 169.50, low: 166.20, volume: 18000000 },
    'TSLA': { price: 246.70, open: 242.00, high: 249.50, low: 241.50, volume: 98000000 },
    'BTC': { price: 68587.00, open: 67200.00, high: 69100.00, low: 66800.00, volume: 28000000000 }
  }

  async init() {
    if (this.isInit) return
    await this.fetchData()
    this.startPolling()
    this.isInit = true
  }

  private async fetchData() {
    for (const sym of this.symbols) {
      try {
        const quote = await OpenBBService.getQuote(sym)
        if (quote && quote.price > 0) {
          this.data.set(sym, {
            symbol: sym, price: quote.price, open: quote.open, high: quote.high,
            low: quote.low, change: quote.change, changePct: quote.changePercent,
            volume: quote.volume, timestamp: Date.now(), isReal: true
          })
        } else {
          this.setFallback(sym)
        }
      } catch {
        this.setFallback(sym)
      }
    }
    this.notify()
  }

  private setFallback(sym: string) {
    const f = this.fallbacks[sym]
    if (!f) return
    const price = f.price || 100
    const open = f.open || price
    this.data.set(sym, {
      symbol: sym, price, open, high: f.high || price, low: f.low || price,
      change: price - open, changePct: ((price - open) / open) * 100,
      volume: f.volume || 0, timestamp: Date.now(), isReal: false
    })
  }

  private startPolling() {
    this.interval = setInterval(async () => {
      for (const sym of this.symbols) {
        try {
          const quote = await OpenBBService.getQuote(sym)
          if (quote?.price) this.updatePrice(sym, quote.price)
        } catch {}
      }
    }, 5000)
  }

  subscribe(cb: (data: PriceData[]) => void) {
    this.subs.add(cb)
    if (this.data.size > 0) cb(this.getAll())
    return () => this.subs.delete(cb)
  }

  getAll(): PriceData[] { return Array.from(this.data.values()) }
  get(sym: string) { return this.data.get(sym) }

  updatePrice(sym: string, price: number) {
    const item = this.data.get(sym)
    if (!item) return
    this.data.set(sym, {
      ...item, price, high: Math.max(item.high, price), low: Math.min(item.low, price),
      change: price - item.open, changePct: ((price - item.open) / item.open) * 100,
      timestamp: Date.now()
    })
    this.notify()
  }

  addSymbol(sym: string, quote: any) {
    if (this.data.has(sym)) return
    this.symbols.push(sym)
    if (quote) {
      this.data.set(sym, {
        symbol: sym, price: quote.price, open: quote.open || quote.price,
        high: quote.high || quote.price, low: quote.low || quote.price,
        change: quote.change || 0, changePct: quote.changePercent || 0,
        volume: quote.volume || 0, timestamp: Date.now(), isReal: true
      })
    } else {
      const price = 100
      this.data.set(sym, {
        symbol: sym, price, open: price * 0.98, high: price * 1.02,
        low: price * 0.97, change: 0, changePct: 0, volume: 1000000,
        timestamp: Date.now(), isReal: false
      })
    }
    this.notify()
  }

  removeSymbol(sym: string) {
    this.data.delete(sym)
    this.symbols = this.symbols.filter(s => s !== sym)
    this.notify()
  }

  stop() { clearInterval(this.interval) }

  private notify() { this.subs.forEach(cb => cb(this.getAll())) }
}

export const dataStore = new DataStore()
