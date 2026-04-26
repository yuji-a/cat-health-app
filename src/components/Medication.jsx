import { useState } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'

export default function Medication() {
  const [meds, setMeds] = useLocalStorage('medications', [])
  const [logs, setLogs] = useLocalStorage('medLogs', [])
  const [form, setForm] = useState({ name: '', dose: '', unit: 'mg', frequency: 'daily', startDate: today(), endDate: '', memo: '' })
  const [showForm, setShowForm] = useState(false)

  function today() {
    return new Date().toISOString().split('T')[0]
  }

  function handleAddMed(e) {
    e.preventDefault()
    setMeds(prev => [...prev, { ...form, id: Date.now(), active: true }])
    setForm({ name: '', dose: '', unit: 'mg', frequency: 'daily', startDate: today(), endDate: '', memo: '' })
    setShowForm(false)
  }

  function handleGive(medId) {
    const now = new Date()
    setLogs(prev => [...prev, { medId, datetime: now.toISOString(), id: Date.now() }])
  }

  function handleToggle(id) {
    setMeds(prev => prev.map(m => m.id === id ? { ...m, active: !m.active } : m))
  }

  function handleDeleteMed(id) {
    setMeds(prev => prev.filter(m => m.id !== id))
    setLogs(prev => prev.filter(l => l.medId !== id))
  }

  function getLastGiven(medId) {
    const last = logs.filter(l => l.medId === medId).sort((a, b) => b.datetime.localeCompare(a.datetime))[0]
    if (!last) return null
    const d = new Date(last.datetime)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  function getTodayCount(medId) {
    const todayStr = today()
    return logs.filter(l => l.medId === medId && l.datetime.startsWith(todayStr)).length
  }

  function getFrequencyLabel(f) {
    return { daily: '1日1回', twice: '1日2回', weekly: '週1回', asneeded: '必要時' }[f] || f
  }

  const activeMeds = meds.filter(m => m.active)
  const inactiveMeds = meds.filter(m => !m.active)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">投薬リマインダー</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-400 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {showForm ? 'キャンセル' : '+ 薬を追加'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddMed} className="bg-purple-50 border border-purple-200 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">薬の名前</label>
              <input type="text" placeholder="例: アモキシシリン" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">用量</label>
              <div className="flex gap-1">
                <input type="number" min="0" step="0.1" placeholder="量" value={form.dose}
                  onChange={e => setForm({ ...form, dose: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" />
                <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}
                  className="border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300">
                  <option>mg</option>
                  <option>ml</option>
                  <option>錠</option>
                  <option>包</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">頻度</label>
              <select value={form.frequency} onChange={e => setForm({ ...form, frequency: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300">
                <option value="daily">1日1回</option>
                <option value="twice">1日2回</option>
                <option value="weekly">週1回</option>
                <option value="asneeded">必要時</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">開始日</label>
              <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">終了日</label>
              <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">メモ</label>
            <input type="text" placeholder="食後に与えるなど..." value={form.memo}
              onChange={e => setForm({ ...form, memo: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-300" />
          </div>
          <button type="submit" className="w-full bg-purple-400 hover:bg-purple-500 text-white py-2 rounded-lg text-sm font-medium transition-colors">
            追加
          </button>
        </form>
      )}

      {activeMeds.length === 0 && !showForm && (
        <p className="text-center text-gray-400 py-8 text-sm">投薬中の薬はありません</p>
      )}

      <div className="space-y-3">
        {activeMeds.map(med => {
          const lastGiven = getLastGiven(med.id)
          const todayCount = getTodayCount(med.id)
          const targetCount = med.frequency === 'twice' ? 2 : 1
          const doneForiday = med.frequency !== 'asneeded' && todayCount >= targetCount

          return (
            <div key={med.id} className={`border rounded-xl p-4 ${doneForiday ? 'bg-purple-50 border-purple-200' : 'bg-white border-gray-200'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-800">{med.name}</span>
                    {med.dose && <span className="text-sm text-gray-600">{med.dose}{med.unit}</span>}
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">{getFrequencyLabel(med.frequency)}</span>
                    {doneForiday && <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">今日完了</span>}
                  </div>
                  <div className="flex gap-3 text-xs text-gray-500 flex-wrap">
                    {lastGiven && <span>最終投与: {lastGiven}</span>}
                    <span>今日: {todayCount}回</span>
                    {med.endDate && <span>終了予定: {med.endDate}</span>}
                  </div>
                  {med.memo && <p className="text-xs text-gray-500">{med.memo}</p>}
                </div>
                <div className="flex flex-col gap-1 items-end">
                  <button onClick={() => handleGive(med.id)}
                    className="bg-purple-400 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap">
                    投与した
                  </button>
                  <div className="flex gap-1">
                    <button onClick={() => handleToggle(med.id)} className="text-xs text-gray-400 hover:text-gray-600 px-1">停止</button>
                    <button onClick={() => handleDeleteMed(med.id)} className="text-xs text-gray-400 hover:text-red-400 px-1">削除</button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {inactiveMeds.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-2">停止中</h3>
          <div className="space-y-2">
            {inactiveMeds.map(med => (
              <div key={med.id} className="border border-gray-100 rounded-xl p-3 bg-gray-50 flex items-center justify-between">
                <span className="text-sm text-gray-400 line-through">{med.name}</span>
                <div className="flex gap-1">
                  <button onClick={() => handleToggle(med.id)} className="text-xs text-purple-400 hover:text-purple-600 px-2">再開</button>
                  <button onClick={() => handleDeleteMed(med.id)} className="text-xs text-gray-400 hover:text-red-400 px-1">削除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
