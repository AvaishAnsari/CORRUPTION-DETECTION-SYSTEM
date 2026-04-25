import { useState, useEffect } from 'react'
import { Activity, AlertTriangle, CheckCircle, Search, ShieldAlert, BarChart3, Clock, DollarSign, Target } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts'

const API_BASE_URL = 'http://localhost:8000/api'

function App() {
  const [transactions, setTransactions] = useState([])
  const [stats, setStats] = useState({ total_transactions: 0, fraud_rate: 0, total_flagged: 0 })
  const [loading, setLoading] = useState(true)

  // Simulation Form State
  const [simAmount, setSimAmount] = useState(1500)
  const [simMerchantType, setSimMerchantType] = useState(3)
  const [simLocationDist, setSimLocationDist] = useState(600)
  const [simRecentTx, setSimRecentTx] = useState(12)
  const [simResult, setSimResult] = useState(null)
  const [simLoading, setSimLoading] = useState(false)

  useEffect(() => {
    fetchData()
    // Poll every 10 seconds
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      const statsRes = await fetch(`${API_BASE_URL}/stats`)
      if (statsRes.ok) {
        setStats(await statsRes.json())
      }
      
      const txRes = await fetch(`${API_BASE_URL}/transactions?limit=20`)
      if (txRes.ok) {
        const data = await txRes.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error("Error fetching data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSimulate = async (e) => {
    e.preventDefault()
    setSimLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(simAmount),
          merchant_type: Number(simMerchantType),
          location_distance: Number(simLocationDist),
          recent_tx_count: Number(simRecentTx)
        })
      })
      if (res.ok) {
        setSimResult(await res.json())
      }
    } catch (error) {
      console.error("Simulation error:", error)
    } finally {
      setSimLoading(false)
    }
  }

  const getRiskColor = (is_fraud, score) => {
    if (is_fraud === 1 || score > 75) return 'text-red-400 bg-red-400/10 border-red-400/20'
    if (score > 40) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
    return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
  }

  // Data for charts
  const riskData = [
    { name: 'Low Risk', value: stats.total_transactions - stats.total_flagged, color: '#10b981' },
    { name: 'High Risk', value: stats.total_flagged, color: '#ef4444' },
  ]
  
  // Group transactions by hour for volume chart (mock logic based on last N txs)
  const volumeData = transactions.slice(0, 15).reverse().map((tx, i) => ({
    time: `T-${15 - i}`,
    amount: tx.amount
  }))

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-200 font-sans overflow-hidden">
      
      {/* Sidebar */}
      <div className="w-64 glass border-r border-slate-700/50 flex flex-col z-10 hidden md:flex">
        <div className="p-6 flex items-center gap-3 border-b border-slate-700/50">
          <ShieldAlert className="text-blue-500 w-8 h-8" />
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">NexusGuard</h1>
        </div>
        
        <div className="p-4 flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 mt-4">Menu</p>
          <nav className="space-y-2">
            <a href="#" className="flex items-center gap-3 px-4 py-3 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20 transition-all">
              <Activity className="w-5 h-5" /> Dashboard
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg transition-all">
              <AlertTriangle className="w-5 h-5" /> Flagged Entities
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg transition-all">
              <Target className="w-5 h-5" /> Risk Models
            </a>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto">
        {/* Header */}
        <header className="h-20 glass border-b border-slate-700/50 flex items-center justify-between px-8 z-10 sticky top-0">
          <h2 className="text-2xl font-bold">Live Monitoring</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search transactions..." 
                className="bg-slate-800/50 border border-slate-700 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 w-64 transition-colors"
              />
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center font-bold shadow-lg shadow-blue-500/20 border border-slate-600">
              A
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 space-y-8">
          
          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass p-6 rounded-2xl border border-slate-700/50 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Activity className="w-16 h-16 text-blue-500" />
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="text-slate-400 font-medium">Total Monitored</h3>
              </div>
              <p className="text-4xl font-bold">{stats.total_transactions.toLocaleString()}</p>
              <p className="text-sm text-emerald-400 mt-2 flex items-center gap-1"><CheckCircle className="w-4 h-4"/> System Active</p>
            </div>

            <div className="glass p-6 rounded-2xl border border-slate-700/50 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <AlertTriangle className="w-16 h-16 text-red-500" />
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-red-500/20 text-red-400 rounded-xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-slate-400 font-medium">High Risk Flags</h3>
              </div>
              <p className="text-4xl font-bold">{stats.total_flagged.toLocaleString()}</p>
              <p className="text-sm text-red-400 mt-2 flex items-center gap-1">+12 in last hour</p>
            </div>

            <div className="glass p-6 rounded-2xl border border-slate-700/50 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BarChart3 className="w-16 h-16 text-purple-500" />
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="text-slate-400 font-medium">Detection Rate</h3>
              </div>
              <p className="text-4xl font-bold">{stats.fraud_rate}%</p>
              <p className="text-sm text-slate-400 mt-2">Historical Average</p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 glass p-6 rounded-2xl border border-slate-700/50">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-400" /> Recent Transaction Volume
              </h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={volumeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="time" stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
                    <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem' }}
                      itemStyle={{ color: '#e2e8f0' }}
                    />
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6'}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="glass p-6 rounded-2xl border border-slate-700/50">
              <h3 className="text-lg font-bold mb-6">Risk Distribution</h3>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {riskData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '0.5rem' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bottom Row: Data Table & Simulator */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Table */}
            <div className="lg:col-span-2 glass p-0 rounded-2xl border border-slate-700/50 overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/30">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" /> Recent Transactions
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-800/50 text-slate-400 text-sm">
                    <tr>
                      <th className="px-6 py-4 font-medium">Time</th>
                      <th className="px-6 py-4 font-medium">Amount</th>
                      <th className="px-6 py-4 font-medium">Merchant</th>
                      <th className="px-6 py-4 font-medium">Distance</th>
                      <th className="px-6 py-4 font-medium text-right">Risk Assessment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50 text-sm">
                    {loading ? (
                      <tr><td colSpan="5" className="text-center py-8 text-slate-500">Loading data...</td></tr>
                    ) : transactions.map((tx, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4 text-slate-400">
                          {new Date(tx.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-4 font-medium">${tx.amount.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          {['Retail', 'Online', 'Travel', 'Crypto', 'Transfer'][tx.merchant_type]}
                        </td>
                        <td className="px-6 py-4">{tx.location_distance.toFixed(1)} mi</td>
                        <td className="px-6 py-4 text-right">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRiskColor(tx.is_fraud, tx.is_fraud ? 90 : 10)}`}>
                            {tx.is_fraud === 1 ? 'HIGH RISK' : 'LOW RISK'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* AI Simulator */}
            <div className="glass p-6 rounded-2xl border border-slate-700/50">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-400" /> AI Fraud Simulator
              </h3>
              <form onSubmit={handleSimulate} className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Amount ($)</label>
                  <input type="number" value={simAmount} onChange={e=>setSimAmount(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Merchant Type</label>
                  <select value={simMerchantType} onChange={e=>setSimMerchantType(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none">
                    <option value={0}>Retail</option>
                    <option value={1}>Online</option>
                    <option value={2}>Travel</option>
                    <option value={3}>Crypto</option>
                    <option value={4}>Transfer</option>
                  </select>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-1">Distance (mi)</label>
                    <input type="number" value={simLocationDist} onChange={e=>setSimLocationDist(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-1">Recent Txs</label>
                    <input type="number" value={simRecentTx} onChange={e=>setSimRecentTx(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none" />
                  </div>
                </div>
                
                <button type="submit" disabled={simLoading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-medium py-2 rounded-lg transition-all shadow-lg shadow-purple-500/25 mt-4">
                  {simLoading ? 'Analyzing...' : 'Run AI Analysis'}
                </button>
              </form>

              {simResult && (
                <div className={`mt-6 p-4 rounded-xl border ${simResult.is_flagged ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-slate-300">Risk Score</span>
                    <span className={`text-xl font-bold ${simResult.is_flagged ? 'text-red-400' : 'text-emerald-400'}`}>{simResult.risk_score}/100</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 mb-4">
                    <div className={`h-2 rounded-full ${simResult.is_flagged ? 'bg-red-500' : 'bg-emerald-500'}`} style={{width: `${simResult.risk_score}%`}}></div>
                  </div>
                  
                  {simResult.explanation.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs text-slate-400 mb-1 font-semibold uppercase">AI Insights:</p>
                      <ul className="text-xs space-y-1 text-slate-300">
                        {simResult.explanation.map((exp, i) => (
                          <li key={i} className="flex items-start gap-1">
                            <span className="text-red-400 mt-0.5">•</span> {exp}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default App
