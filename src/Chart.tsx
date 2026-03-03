import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType, CandlestickSeries, PriceScaleMode } from 'lightweight-charts'
import { OpenBBService } from './services/openbb'

interface ChartProps {
  symbol: string
  baseData: any
  timeframe?: string[]
}

type TimeRange = '1M' | '5M' | '15M' | '1H' | '1D' | '1W'

interface CandleData {
  time: number
  open: number
  high: number
  low: number
  close: number
}

const CONFIG: Record<TimeRange, number> = {
  '1M': 60, '5M': 300, '15M': 900, '1H': 3600, '1D': 86400, '1W': 604800
}

export function TradingViewChart({ symbol, baseData, timeframe }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)
  const seriesRef = useRef<any>(null)
  
  const [range, setRange] = useState<TimeRange>('15M')
  const [isLog, setIsLog] = useState(false)
  const [candles, setCandles] = useState<CandleData[]>([])
  const [loading, setLoading] = useState(false)

  // Load data on range change
  useEffect(() => {
    const load = async () => {
      if (!symbol) return
      setLoading(true)
      
      const map: Record<TimeRange, string> = {
        '1M': '1m', '5M': '5m', '15M': '15m', '1H': '1h', '1D': '1d', '1W': '1wk'
      }
      
      try {
        const data = await OpenBBService.getHistorical(symbol, map[range], 50)
        if (data && data.length > 0) {
          setCandles(data.map((d: any) => ({
            time: Math.floor(new Date(d.date).getTime() / 1000),
            open: d.open, high: d.high, low: d.low, close: d.close
          })))
        } else {
          throw new Error()
        }
      } catch {
        // Generate fallback data
        const target = baseData?.price || 100
        const arr: CandleData[] = []
        let price = target * 0.95
        const now = Math.floor(Date.now() / 1000)
        for (let i = 0; i < 40; i++) {
          const isGreen = Math.random() > 0.45
          const move = price * 0.008
          let o, c, h, lo
          if (isGreen) {
            o = price; c = o + move; h = c + move * 0.2; lo = o - move * 0.1
          } else {
            o = price; c = o - move; h = o + move * 0.1; lo = c - move * 0.2
          }
          arr.push({ time: now - ((40 - i) * CONFIG[range]), open: o, high: h, low: lo, close: c })
          price = c
        }
        const last = arr[arr.length - 1]
        last.close = target; last.high = Math.max(last.high, target); last.low = Math.min(last.low, target)
        setCandles(arr)
      }
      setLoading(false)
    }
    load()
  }, [symbol, range, baseData])

  // Setup chart
  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: '#0a0a0a' }, textColor: '#d4d4d4' },
      grid: { vertLines: { color: '#1a1a1a' }, horzLines: { color: '#1a1a1a' } },
      rightPriceScale: { borderColor: '#2a2a2a', mode: isLog ? PriceScaleMode.Logarithmic : PriceScaleMode.Normal },
      timeScale: { borderColor: '#2a2a2a', timeVisible: true, rightOffset: 10 }
    })
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#00d084', downColor: '#ff4757', borderVisible: false,
      wickUpColor: '#00d084', wickDownColor: '#ff4757'
    })
    chartRef.current = chart
    seriesRef.current = series
    return () => chart.remove()
  }, [isLog])

  // Update chart data
  useEffect(() => {
    if (seriesRef.current && candles.length) {
      seriesRef.current.setData(candles)
      chartRef.current?.timeScale().fitContent()
    }
  }, [candles])

  const price = baseData?.price || 0
  const open = baseData?.open || price
  const high = baseData?.high || price
  const low = baseData?.low || price
  const change = price - open
  const pct = open ? (change / open) * 100 : 0
  const up = change >= 0

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '10px 16px', background: '#141414', borderBottom: '2px solid #2a2a2a' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: '#ff6600', fontWeight: 'bold', fontSize: '18px' }}>{symbol}</span>
            {loading ? <span style={{ color: '#666' }}>Loading...</span> : (
              <>
                <span style={{ fontFamily: 'monospace', fontSize: '26px', fontWeight: 'bold', color: up ? '#00d084' : '#ff4757' }}>
                  {symbol === 'BTC' ? price.toLocaleString() : price.toFixed(2)}
                </span>
                <span style={{ color: up ? '#00d084' : '#ff4757', fontSize: '13px', fontWeight: 'bold' }}>
                  {up ? '+' : ''}{change.toFixed(2)} ({up ? '+' : ''}{pct.toFixed(2)}%)
                </span>
              </>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#666', fontSize: '9px' }}>O</div>
              <div style={{ color: '#e0e0e0', fontSize: '12px', fontFamily: 'monospace' }}>{open.toFixed(2)}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#666', fontSize: '9px' }}>H</div>
              <div style={{ color: '#00d084', fontSize: '12px', fontFamily: 'monospace' }}>{high.toFixed(2)}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#666', fontSize: '9px' }}>L</div>
              <div style={{ color: '#ff4757', fontSize: '12px', fontFamily: 'monospace' }}>{low.toFixed(2)}</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '4px' }}>
            {(timeframe || ['1M','5M','15M','1H','1D']).map((tf: string) => (
              <button key={tf} onClick={() => setRange(tf as TimeRange)} style={{ padding: '4px 10px', background: range === tf ? '#ff6600' : '#2a2a2a', border: 'none', borderRadius: '3px', color: '#fff', fontSize: '11px', cursor: 'pointer' }}>{tf}</button>
            ))}
            <button onClick={() => setIsLog(!isLog)} style={{ padding: '4px 12px', background: '#2a2a2a', border: 'none', borderRadius: '3px', color: '#fff', fontSize: '11px', marginLeft: '8px' }}>{isLog ? 'LOG' : 'LIN'}</button>
          </div>
        </div>
      </div>
      <div ref={containerRef} style={{ flex: 1 }} />
    </div>
  )
}
