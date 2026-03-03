// Real-time WebSocket service for live market data
export class RealtimeService {
  private ws: WebSocket | null = null
  private subscribers: Map<string, Set<(price: number) => void>> = new Map()
  private reconnectInterval: number = 5000
  

  // Connect to Alpha Vantage / Finnhub / Polygon (free WebSocket)
  connect(symbol: string) {
    
    
    // Using Finnhub.io free WebSocket (real-time US stocks)
    const token = 'c1234567890' // Free tier token (replace with env)
    const wsUrl = `wss://ws.finnhub.io?token=${token}`
    
    this.ws = new WebSocket(wsUrl)
    
    this.ws.onopen = () => {
      console.log('WebSocket connected')
      this.subscribe(symbol)
    }
    
    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'trade') {
          data.data.forEach((trade: any) => {
            const callbacks = this.subscribers.get(trade.s)
            if (callbacks) {
              callbacks.forEach(cb => cb(trade.p))
            }
          })
        }
      } catch (e) {
        console.error('WebSocket parse error:', e)
      }
    }
    
    this.ws.onclose = () => {
      console.log('WebSocket closed, reconnecting...')
      setTimeout(() => this.connect(symbol), this.reconnectInterval)
    }
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }
  
  subscribe(symbol: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'subscribe', symbol }))
    }
  }
  
  onPrice(symbol: string, callback: (price: number) => void): () => void {
    if (!this.subscribers.has(symbol)) {
      this.subscribers.set(symbol, new Set())
    }
    this.subscribers.get(symbol)!.add(callback)
    
    return () => {
      this.subscribers.get(symbol)?.delete(callback)
    }
  }
  
  disconnect() {
    this.ws?.close()
    this.ws = null
  }
}

// Simulation service for testing (realistic market maker behavior)
export class SimulationService {
  private interval: ReturnType<typeof setInterval> | null = null
  private subscribers: Set<(price: number) => void> = new Set()
  private basePrice: number
  private currentPrice: number
  private volatility: number
  
  
  constructor(symbol: string) {
    
    const prices: Record<string, number> = {
      'AAPL': 228.50,
      'MSFT': 425.80,
      'GOOGL': 168.35,
      'TSLA': 246.70,
      'AMZN': 195.40,
      'NVDA': 138.25,
      'META': 595.60,
      'BTC': 94800.00,
      'ETH': 3450.00,
    }
    this.basePrice = prices[symbol] || 100
    this.currentPrice = this.basePrice
    this.volatility = symbol === 'BTC' || symbol === 'ETH' ? 0.0015 : 0.0003
  }
  
  start() {
    // Simulate order book microstructure
    this.interval = setInterval(() => {
      // Random walk with mean reversion
      const drift = (this.basePrice - this.currentPrice) * 0.0001
      const noise = (Math.random() - 0.5) * this.volatility * this.currentPrice
      const jump = Math.random() > 0.995 ? (Math.random() - 0.5) * this.currentPrice * 0.005 : 0
      
      this.currentPrice += drift + noise + jump
      this.currentPrice = Math.max(this.currentPrice, this.basePrice * 0.5)
      
      this.subscribers.forEach(cb => cb(this.currentPrice))
    }, 100) // 10 updates per second (100ms)
  }
  
  onPrice(callback: (price: number) => void): () => void {
    this.subscribers.add(callback)
    return () => this.subscribers.delete(callback)
  }
  
  getPrice(): number {
    return this.currentPrice
  }
  
  stop() {
    if (this.interval) clearInterval(this.interval)
  }
}

export const realtimeService = new RealtimeService()
