import { useState, useEffect, useCallback } from 'react'
import { Bell, Settings, TrendingUp, TrendingDown, BarChart3, DollarSign, Globe, Plus, X, Search } from 'lucide-react'
import { TradingViewChart } from './Chart'
import { dataStore, type PriceData } from './services/dataStore'
import './App.css'

type ViewType = 'markets' | 'stocks' | 'crypto' | 'news' | 'terminal'

const STOCKS = ['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'AMZN', 'NVDA', 'META']
const CRYPTOS = ['BTC', 'ETH', 'SOL']
const ALL_SYMBOLS = [...STOCKS, ...CRYPTOS]

function App() {
  const [activeView, setActiveView] = useState<ViewType>('markets')
  const [activeSymbol, setActiveSymbol] = useState('AAPL')
  const [watchlist, setWatchlist] = useState<PriceData[]>([])
  const [filteredSymbols, setFilteredSymbols] = useState<string[]>(STOCKS)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [customSymbols, setCustomSymbols] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const activeItem = watchlist.find(w => w.symbol === activeSymbol)

  // Initialize data store
  useEffect(() => {
    dataStore.init().then(() => setIsLoading(false))
    const unsubscribe = dataStore.subscribe(setWatchlist)
    return () => { unsubscribe(); dataStore.stop() }
  }, [])

  // Filter symbols based on view
  useEffect(() => {
    if (activeView === 'crypto') {
      setFilteredSymbols(CRYPTOS)
    } else if (activeView === 'stocks') {
      setFilteredSymbols(STOCKS)
    } else {
      setFilteredSymbols([...STOCKS, ...CRYPTOS, ...customSymbols])
    }
  }, [activeView, customSymbols])

  // Add custom symbol
  const addSymbol = useCallback(async (symbol: string) => {
    const upper = symbol.toUpperCase()
    if (ALL_SYMBOLS.includes(upper) || customSymbols.includes(upper)) return
    setCustomSymbols(prev => [...prev, upper])
    setSearchQuery('')
    setIsSearchOpen(false)
  }, [customSymbols])

  // Visible watchlist based on filter
  const visibleWatchlist = watchlist.filter(w => filteredSymbols.includes(w.symbol))

  return (
    <div className="app">
      {/* Top Ticker - Clickable */}
      <div style={{height: '36px', background: '#0a0a0a', borderBottom: '1px solid #2a2a2a', display: 'flex', alignItems: 'center', padding: '0 16px', overflowX: 'auto'}}>
        <div style={{display: 'flex', gap: '24px', minWidth: 'max-content'}}>
          {watchlist.map(item => (
            <div 
              key={item.symbol} 
              onClick={() => setActiveSymbol(item.symbol)}
              style={{display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', background: activeSymbol === item.symbol ? 'rgba(255,102,0,0.2)' : 'transparent'}}
            >
              <span style={{fontWeight: 'bold', color: activeSymbol === item.symbol ? '#ff6600' : '#e0e0e0'}}>{item.symbol}</span>
              <span style={{fontFamily: 'monospace', color: item.change >= 0 ? '#00d084' : '#ff4757', fontSize: '13px'}}>
                {item.price.toFixed(2)}
              </span>
              <span style={{color: item.change >= 0 ? '#00d084' : '#ff4757', fontSize: '11px', fontWeight: 'bold'}}>
                {item.change >= 0 ? '+' : ''}{item.changePct.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Header with Search */}
      <header style={{height: '64px', background: '#111', borderBottom: '1px solid #2a2a2a', display: 'flex', alignItems: 'center', padding: '0 16px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
          <div style={{width: '40px', height: '40px', background: '#ff6600', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white', fontSize: '22px'}}>O</div>
          <div>
            <div style={{color: '#ff6600', fontWeight: 'bold', fontSize: '15px'}}>OpenBB</div>
            <div style={{fontSize: '10px', color: '#666'}}>TERMINAL PRO</div>
          </div>
        </div>
        
        {/* Search Bar */}
        <div style={{marginLeft: '24px', position: 'relative'}}>
          {isSearchOpen ? (
            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
              <input 
                type="text" 
                placeholder="Symbol..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value.toUpperCase())}
                onKeyPress={e => e.key === 'Enter' && addSymbol(searchQuery)}
                autoFocus
                style={{padding: '8px 12px', background: '#1a1a1a', border: '1px solid #ff6600', borderRadius: '4px', color: '#e0e0e0', fontSize: '14px', width: '120px'}}
              />
              <button onClick={() => addSymbol(searchQuery)} style={{padding: '8px', background: '#ff6600', border: 'none', borderRadius: '4px', color: 'white', cursor: 'pointer'}}><Plus size={18}/></button>
              <button onClick={() => setIsSearchOpen(false)} style={{padding: '8px', background: '#2a2a2a', border: 'none', borderRadius: '4px', color: '#fff', cursor: 'pointer'}}><X size={18}/></button>
            </div>
          ) : (
            <button onClick={() => setIsSearchOpen(true)} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: '#1a1a1a', border: '1px solid #333', borderRadius: '4px', color: '#666', cursor: 'pointer'}}>
              <Search size={16}/>
              <span>Add</span>
            </button>
          )}
        </div>
        
        {/* Active Symbol Header */}
        {activeItem && (
          <div style={{display: 'flex', alignItems: 'center', marginLeft: 'auto', gap: '20px'}}>
            <span style={{fontFamily: 'JetBrains Mono, monospace', fontSize: '28px', fontWeight: 'bold', color: activeItem.change >= 0 ? '#00d084' : '#ff4757'}}>
              {activeItem.price.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </span>
            <span style={{color: activeItem.change >= 0 ? '#00d084' : '#ff4757', fontSize: '14px', fontWeight: 'bold'}}>
              {activeItem.change >= 0 ? '▲' : '▼'} {Math.abs(activeItem.change).toFixed(2)} ({activeItem.change >= 0 ? '+' : ''}{activeItem.changePct.toFixed(2)}%)
            </span>
            <span style={{color: '#666', fontSize: '11px'}}>O:{activeItem.open.toFixed(2)} H:{activeItem.high.toFixed(2)} L:{activeItem.low.toFixed(2)}</span>
          </div>
        )}
        
        <div style={{display: 'flex', marginLeft: 'auto', gap: '8px'}}>
          <button style={{padding: '10px', background: 'transparent', border: 'none', color: '#666', cursor: 'pointer'}}><Bell size={22}/></button>
          <button style={{padding: '10px', background: 'transparent', border: 'none', color: '#666', cursor: 'pointer'}}><Settings size={22}/></button>
        </div>
      </header>

      {/* Main */}
      <div style={{display: 'flex', flex: 1, overflow: 'hidden'}}>
        {/* Sidebar - Working Navigation */}
        <div style={{width: '60px', background: '#111', borderRight: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column', paddingTop: '8px'}}>
          {[
            {icon: BarChart3, label: 'Markets', id: 'markets' as const},
            {icon: DollarSign, label: 'Stocks', id: 'stocks' as const},
            {icon: Globe, label: 'Crypto', id: 'crypto' as const}
          ].map(item => (
            <div 
              key={item.label} 
              onClick={() => setActiveView(item.id)}
              style={{
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                padding: '14px 4px', 
                color: activeView === item.id ? '#ff6600' : '#666', 
                fontSize: '10px', 
                cursor: 'pointer',
                background: activeView === item.id ? 'rgba(255,102,0,0.1)' : 'transparent'
              }}
            >
              <item.icon size={22}/>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{flex: 1, display: 'grid', gridTemplateColumns: '240px 1fr 300px', gridTemplateRows: '1fr 280px', gap: '4px', padding: '4px', background: '#0a0a0a'}}>
          
          {/* Watchlist with Filtering */}
          <div style={{gridRow: '1 / -1', background: '#111', border: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column'}}>
            <div style={{padding: '12px 16px', background: '#1a1a1a', borderBottom: '1px solid #2a2a2a', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{color: '#ff6600', fontWeight: 'bold', fontSize: '13px'}}>
                {activeView === 'crypto' ? 'CRYPTO' : activeView === 'stocks' ? 'STOCKS' : 'WATCHLIST'}
              </span>
              <span style={{color: '#666', fontSize: '11px'}}>{visibleWatchlist.length}</span>
            </div>
            <div style={{overflow: 'auto', flex: 1}}>
              {isLoading ? (
                <div style={{padding: '20px', color: '#666', textAlign: 'center'}}>Loading...</div>
              ) : (
                visibleWatchlist.map(item => (
                  <div 
                    key={item.symbol} 
                    onClick={() => setActiveSymbol(item.symbol)}
                    style={{
                      padding: '14px 16px',
                      borderBottom: '1px solid #1a1a1a',
                      background: activeSymbol === item.symbol ? 'rgba(255,102,0,0.12)' : 'transparent',
                      cursor: 'pointer',
                      borderLeft: activeSymbol === item.symbol ? '3px solid #ff6600' : '3px solid transparent'
                    }}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '6px'}}>
                      <span style={{fontWeight: 'bold', color: '#e0e0e0', fontSize: '15px'}}>{item.symbol}</span>
                      <span style={{fontFamily: 'monospace', color: '#e0e0e0', fontSize: '15px'}}>
                        {item.symbol === 'BTC' ? item.price.toLocaleString() : item.price.toFixed(2)}
                      </span>
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span style={{fontSize: '12px', color: item.change >= 0 ? '#00d084' : '#ff4757', fontWeight: 'bold'}}>
                        {item.change >= 0 ? <TrendingUp size={14} style={{display: 'inline'}}/> : <TrendingDown size={14} style={{display: 'inline'}}/>}
                        {' '}{item.change >= 0 ? '+' : ''}{item.changePct.toFixed(2)}%
                      </span>
                      <span style={{fontSize: '10px', color: '#666'}}>H:{item.high.toFixed(0)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chart with Timeframe Buttons */}
          <div style={{gridRow: '1 / -1', background: '#111', border: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column'}}>
            {activeItem && (
              <TradingViewChart 
                symbol={activeSymbol}
                baseData={activeItem}
                timeframe={['1M', '5M', '15M', '1H', '1D', '1W']}
              />
            )}
          </div>

          {/* News Panel */}
          <div style={{background: '#111', border: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column'}}>
            <div style={{padding: '12px 16px', background: '#1a1a1a', borderBottom: '1px solid #2a2a2a'}}>
              <span style={{color: '#ff6600', fontWeight: 'bold', fontSize: '13px'}}>MARKET NEWS</span>
            </div>
            <div style={{padding: '12px', overflow: 'auto'}}>
              {[
                {title: 'Fed signals rate cuts in 2025', source: 'Reuters', time: '2m'},
                {title: 'Tech stocks surge on AI boom', source: 'Bloomberg', time: '15m'},
                {title: 'Crypto markets volatile', source: 'CoinDesk', time: '32m'},
                {title: 'Oil prices stabilize', source: 'CNBC', time: '1h'},
              ].map((news, i) => (
                <div key={i} style={{marginBottom: '12px', paddingBottom: '12px', borderBottom: i < 3 ? '1px solid #1a1a1a' : 'none', cursor: 'pointer'}}>
                  <div style={{fontSize: '13px', color: '#e0e0e0', lineHeight: '1.4', marginBottom: '4px'}}>{news.title}</div>
                  <div style={{fontSize: '10px', color: '#ff6600'}}>{news.source} • {news.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Terminal */}
          <div style={{gridRow: '2', gridColumn: '3', background: '#111', border: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column'}}>
            <div style={{padding: '12px 16px', background: '#1a1a1a', borderBottom: '1px solid #2a2a2a'}}>
              <span style={{color: '#ff6600', fontWeight: 'bold', fontSize: '13px'}}>TERMINAL</span>
            </div>
            <div style={{padding: '12px', fontFamily: 'monospace', fontSize: '13px', flex: 1}}>
              <div style={{color: '#00d084'}}>$ OpenBB Terminal v4.6</div>
              <div style={{color: '#666'}}>API: localhost:8080</div>
              {activeItem && (
                <>
                  <div style={{color: '#ff6600', marginTop: '12px'}}>$ {activeSymbol}</div>
                  <div style={{color: '#e0e0e0'}}>Price: ${activeItem.price.toFixed(2)}</div>
                  <div style={{color: activeItem.change >= 0 ? '#00d084' : '#ff4757'}}>
                    Change: {activeItem.change >= 0 ? '+' : ''}{activeItem.change.toFixed(2)}
                  </div>
                </>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Status Bar */}
      <div style={{height: '26px', background: '#ff6600', display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: '12px', color: 'white'}}>
        <strong style={{marginRight: '20px'}}>OPENBB TERMINAL PRO</strong>
        <span style={{marginRight: '20px'}}>● LIVE</span>
        <span>View: {activeView.toUpperCase()}</span>
        <span style={{marginLeft: 'auto'}}>{watchlist.length} symbols active</span>
      </div>
    </div>
  )
}

export default App
