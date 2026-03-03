import { useEffect, useRef } from 'react'

interface TradingViewChartProps {
  symbol: string;
}

export function TradingViewChart({ symbol }: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return
    containerRef.current.innerHTML = ''

    const script = document.createElement('script')
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'
    script.async = true
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: symbol,
      interval: "D",
      timezone: "exchange",
      theme: "dark",
      style: "1",
      locale: "en",
      hide_top_toolbar: false,
      hide_legend: false,
      backgroundColor: "#111111",
      gridColor: "#1a1a1a"
    })

    const widget = document.createElement('div')
    widget.className = 'tradingview-widget-container'
    widget.style.height = '100%'
    widget.appendChild(script)
    
    containerRef.current.appendChild(widget)

    return () => {
      if (containerRef.current) containerRef.current.innerHTML = ''
    }
  }, [symbol])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}
