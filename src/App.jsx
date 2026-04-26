import { useState } from 'react'
import WeightFood from './components/WeightFood'
import HealthMemo from './components/HealthMemo'
import VetVisit from './components/VetVisit'
import Medication from './components/Medication'
import { useLocalStorage } from './hooks/useLocalStorage'

const TABS = [
  { id: 'weight', label: '体重・食事', icon: '⚖️', color: 'orange' },
  { id: 'health', label: '体調メモ', icon: '📋', color: 'green' },
  { id: 'vet', label: '通院記録', icon: '🏥', color: 'blue' },
  { id: 'med', label: '投薬', icon: '💊', color: 'purple' },
]

const TAB_ACTIVE = {
  orange: 'bg-orange-400 text-white',
  green: 'bg-green-400 text-white',
  blue: 'bg-blue-400 text-white',
  purple: 'bg-purple-400 text-white',
}

export default function App() {
  const [activeTab, setActiveTab] = useState('weight')
  const [catName, setCatName] = useLocalStorage('catName', '')
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState('')

  const activeColor = TABS.find(t => t.id === activeTab)?.color || 'orange'

  function handleNameSave(e) {
    e.preventDefault()
    if (nameInput.trim()) setCatName(nameInput.trim())
    setEditingName(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">🐱</span>
          <div className="flex-1">
            {editingName ? (
              <form onSubmit={handleNameSave} className="flex gap-2">
                <input autoFocus value={nameInput} onChange={e => setNameInput(e.target.value)}
                  placeholder="猫の名前を入力..."
                  className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 flex-1" />
                <button type="submit" className="text-xs bg-orange-400 text-white px-2 py-1 rounded-lg">保存</button>
                <button type="button" onClick={() => setEditingName(false)} className="text-xs text-gray-400 px-1">×</button>
              </form>
            ) : (
              <button onClick={() => { setNameInput(catName); setEditingName(true) }}
                className="text-left">
                <h1 className="font-bold text-gray-800 text-lg leading-tight">
                  {catName || '猫の名前を入力'}
                </h1>
                <p className="text-xs text-gray-400">体調管理アプリ</p>
              </button>
            )}
          </div>
        </div>

        <div className="max-w-lg mx-auto px-4 pb-3">
          <div className="flex gap-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 px-1 rounded-lg text-xs font-medium transition-colors flex flex-col items-center gap-0.5
                  ${activeTab === tab.id ? TAB_ACTIVE[tab.color] : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <span className="text-base leading-none">{tab.icon}</span>
                <span className="leading-tight">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {activeTab === 'weight' && <WeightFood />}
        {activeTab === 'health' && <HealthMemo />}
        {activeTab === 'vet' && <VetVisit />}
        {activeTab === 'med' && <Medication />}
      </main>
    </div>
  )
}
