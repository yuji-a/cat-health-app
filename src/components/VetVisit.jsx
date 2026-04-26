import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'

export default function VetVisit() {
  const [records, setRecords] = useLocalStorage('vetVisit', [])
  const [form, setForm] = useState({ date: today(), clinic: '', reason: '', diagnosis: '', treatment: '', nextVisit: '', cost: '', memo: '' })
  const [showForm, setShowForm] = useState(false)

  function today() {
    return new Date().toISOString().split('T')[0]
  }

  function handleSubmit(e) {
    e.preventDefault()
    setRecords(prev => [{ ...form, id: Date.now() }, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
    setForm({ date: today(), clinic: '', reason: '', diagnosis: '', treatment: '', nextVisit: '', cost: '', memo: '' })
    setShowForm(false)
  }

  function handleDelete(id) {
    setRecords(prev => prev.filter(r => r.id !== id))
  }

  const upcoming = records
    .filter(r => r.nextVisit && r.nextVisit >= today())
    .sort((a, b) => a.nextVisit.localeCompare(b.nextVisit))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">通院記録</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-400 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {showForm ? 'キャンセル' : '+ 記録を追加'}
        </button>
      </div>

      {upcoming.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-blue-700 mb-2">次回受診予定</h3>
          {upcoming.map(r => (
            <div key={r.id} className="flex items-center gap-2 text-sm">
              <span className="text-blue-600 font-medium">{r.nextVisit}</span>
              <span className="text-gray-600">{r.clinic || '病院未記入'}</span>
              <span className="text-gray-500">({r.reason})</span>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">受診日</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">病院名</label>
              <input type="text" placeholder="〇〇動物病院" value={form.clinic}
                onChange={e => setForm({ ...form, clinic: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">受診理由</label>
              <input type="text" placeholder="例: ワクチン、下痢" value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">診断結果</label>
              <input type="text" placeholder="例: 胃腸炎" value={form.diagnosis}
                onChange={e => setForm({ ...form, diagnosis: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">処置・処方</label>
              <input type="text" placeholder="例: 整腸剤処方" value={form.treatment}
                onChange={e => setForm({ ...form, treatment: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">費用 (円)</label>
              <input type="number" min="0" placeholder="例: 5000" value={form.cost}
                onChange={e => setForm({ ...form, cost: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">次回受診予定日</label>
            <input type="date" value={form.nextVisit} onChange={e => setForm({ ...form, nextVisit: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
            <textarea value={form.memo} onChange={e => setForm({ ...form, memo: e.target.value })}
              placeholder="先生からのアドバイスなど..."
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
          </div>
          <button type="submit" className="w-full bg-blue-400 hover:bg-blue-500 text-white py-2 rounded-lg text-sm font-medium transition-colors">
            保存
          </button>
        </form>
      )}

      <div className="space-y-2">
        {records.length === 0 && (
          <p className="text-center text-gray-400 py-8 text-sm">記録がありません</p>
        )}
        {records.map(r => (
          <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-800">{r.date}</span>
                  {r.clinic && <span className="text-sm text-blue-600">{r.clinic}</span>}
                  {r.reason && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{r.reason}</span>}
                  {r.cost && <span className="text-xs text-gray-500">¥{parseInt(r.cost).toLocaleString()}</span>}
                </div>
                {r.diagnosis && <p className="text-xs text-gray-600">診断: {r.diagnosis}</p>}
                {r.treatment && <p className="text-xs text-gray-600">処置: {r.treatment}</p>}
                {r.nextVisit && <p className="text-xs text-blue-500">次回: {r.nextVisit}</p>}
                {r.memo && <p className="text-xs text-gray-500">{r.memo}</p>}
              </div>
              <button onClick={() => handleDelete(r.id)} className="text-gray-300 hover:text-red-400 text-lg leading-none transition-colors ml-2">×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
