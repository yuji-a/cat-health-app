import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function WeightFood() {
  const [records, setRecords] = useLocalStorage('weightFood', [])
  const [form, setForm] = useState({ date: today(), weight: '', foodAmount: '', foodType: '', memo: '' })
  const [showForm, setShowForm] = useState(false)

  function today() {
    return new Date().toISOString().split('T')[0]
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newRecord = { ...form, id: Date.now() }
    setRecords(prev => [newRecord, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
    setForm({ date: today(), weight: '', foodAmount: '', foodType: '', memo: '' })
    setShowForm(false)
  }

  function handleDelete(id) {
    setRecords(prev => prev.filter(r => r.id !== id))
  }

  const chartData = [...records]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter(r => r.weight)
    .slice(-14)
    .map(r => ({ date: r.date.slice(5), weight: parseFloat(r.weight) }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">体重・食事記録</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-400 hover:bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {showForm ? 'キャンセル' : '+ 記録を追加'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">体重 (kg)</label>
              <input type="number" step="0.01" min="0" placeholder="例: 4.5" value={form.weight}
                onChange={e => setForm({ ...form, weight: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">食事量 (g)</label>
              <input type="number" min="0" placeholder="例: 80" value={form.foodAmount}
                onChange={e => setForm({ ...form, foodAmount: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">フードの種類</label>
              <select value={form.foodType} onChange={e => setForm({ ...form, foodType: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300">
                <option value="">選択...</option>
                <option value="ドライ">ドライ</option>
                <option value="ウェット">ウェット</option>
                <option value="混合">混合</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
            <input type="text" placeholder="気になることがあれば..." value={form.memo}
              onChange={e => setForm({ ...form, memo: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          </div>
          <button type="submit" className="w-full bg-orange-400 hover:bg-orange-500 text-white py-2 rounded-lg text-sm font-medium transition-colors">
            保存
          </button>
        </form>
      )}

      {chartData.length > 1 && (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-600 mb-3">体重推移（直近14日）</h3>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} unit="kg" />
              <Tooltip formatter={v => [`${v}kg`, '体重']} />
              <Line type="monotone" dataKey="weight" stroke="#fb923c" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="space-y-2">
        {records.length === 0 && (
          <p className="text-center text-gray-400 py-8 text-sm">記録がありません</p>
        )}
        {records.map(r => (
          <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-800">{r.date}</span>
                {r.weight && <span className="text-sm text-orange-600 font-medium">{r.weight} kg</span>}
                {r.foodAmount && <span className="text-sm text-gray-600">{r.foodAmount}g {r.foodType && `(${r.foodType})`}</span>}
              </div>
              {r.memo && <p className="text-xs text-gray-500">{r.memo}</p>}
            </div>
            <button onClick={() => handleDelete(r.id)} className="text-gray-300 hover:text-red-400 text-lg leading-none transition-colors">×</button>
          </div>
        ))}
      </div>
    </div>
  )
}
