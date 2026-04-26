import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'

const ENERGY_LEVELS = [
  { value: 1, label: 'ぐったり', emoji: '😿' },
  { value: 2, label: 'やや元気ない', emoji: '😾' },
  { value: 3, label: 'ふつう', emoji: '😺' },
  { value: 4, label: 'まあ元気', emoji: '😸' },
  { value: 5, label: 'とても元気', emoji: '🐱' },
]

const APPETITE_LEVELS = [
  { value: 1, label: 'ほぼ食べない' },
  { value: 2, label: '少し食べた' },
  { value: 3, label: 'ふつう' },
  { value: 4, label: 'よく食べた' },
  { value: 5, label: 'がつがつ' },
]

export default function HealthMemo() {
  const [records, setRecords] = useLocalStorage('healthMemo', [])
  const [form, setForm] = useState({ date: today(), energy: 3, appetite: 3, stool: '', urine: '', vomit: false, memo: '' })
  const [showForm, setShowForm] = useState(false)

  function today() {
    return new Date().toISOString().split('T')[0]
  }

  function handleSubmit(e) {
    e.preventDefault()
    setRecords(prev => [{ ...form, id: Date.now() }, ...prev].sort((a, b) => b.date.localeCompare(a.date)))
    setForm({ date: today(), energy: 3, appetite: 3, stool: '', urine: '', vomit: false, memo: '' })
    setShowForm(false)
  }

  function handleDelete(id) {
    setRecords(prev => prev.filter(r => r.id !== id))
  }

  const energyEmoji = (v) => ENERGY_LEVELS.find(e => e.value === v)?.emoji || ''
  const energyLabel = (v) => ENERGY_LEVELS.find(e => e.value === v)?.label || ''
  const appetiteLabel = (v) => APPETITE_LEVELS.find(e => e.value === v)?.label || ''

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">体調メモ</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-green-400 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {showForm ? 'キャンセル' : '+ 記録を追加'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">日付</label>
            <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              元気度: <span className="text-lg">{energyEmoji(form.energy)}</span> {energyLabel(form.energy)}
            </label>
            <input type="range" min="1" max="5" value={form.energy}
              onChange={e => setForm({ ...form, energy: parseInt(e.target.value) })}
              className="w-full accent-green-400" />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>ぐったり</span><span>とても元気</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              食欲: {appetiteLabel(form.appetite)}
            </label>
            <input type="range" min="1" max="5" value={form.appetite}
              onChange={e => setForm({ ...form, appetite: parseInt(e.target.value) })}
              className="w-full accent-green-400" />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>食べない</span><span>がつがつ</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">うんちの状態</label>
              <select value={form.stool} onChange={e => setForm({ ...form, stool: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300">
                <option value="">選択...</option>
                <option value="正常">正常</option>
                <option value="軟便">軟便</option>
                <option value="下痢">下痢</option>
                <option value="便秘気味">便秘気味</option>
                <option value="なし">なし（確認できず）</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">おしっこの状態</label>
              <select value={form.urine} onChange={e => setForm({ ...form, urine: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300">
                <option value="">選択...</option>
                <option value="正常">正常</option>
                <option value="少ない">少ない</option>
                <option value="多い">多い</option>
                <option value="血尿">血尿</option>
                <option value="なし">なし（確認できず）</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="vomit" checked={form.vomit}
              onChange={e => setForm({ ...form, vomit: e.target.checked })}
              className="w-4 h-4 accent-green-400" />
            <label htmlFor="vomit" className="text-sm font-medium text-gray-700">嘔吐あり</label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
            <textarea value={form.memo} onChange={e => setForm({ ...form, memo: e.target.value })}
              placeholder="気になる症状や様子など..."
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300 resize-none" />
          </div>

          <button type="submit" className="w-full bg-green-400 hover:bg-green-500 text-white py-2 rounded-lg text-sm font-medium transition-colors">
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
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-semibold text-gray-800">{r.date}</span>
                  <span className="text-lg">{energyEmoji(r.energy)}</span>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">元気: {energyLabel(r.energy)}</span>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">食欲: {appetiteLabel(r.appetite)}</span>
                  {r.vomit && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">嘔吐あり</span>}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {r.stool && <span className="text-xs text-gray-500">うんち: {r.stool}</span>}
                  {r.urine && <span className="text-xs text-gray-500">おしっこ: {r.urine}</span>}
                </div>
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
