import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '../components/Card'
import { getHistory, deleteAnalysis, clearHistory } from '../services/storageService'
import type { AnalysisResult } from '../types/analysis'
import { History, Trash2, ExternalLink, Calendar, Target, AlertCircle } from 'lucide-react'

interface HistoryEntry {
  id: string
  company: string
  role: string
  finalScore: number
  createdAt: string
}

export function HistoryPage() {
  const navigate = useNavigate()
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [corruptedCount, setCorruptedCount] = useState(0)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    const { entries: validEntries, corruptedCount, error } = getHistory()
    
    if (error) {
      setLoadError(error)
    }
    
    if (corruptedCount > 0) {
      setCorruptedCount(corruptedCount)
    }

    // Map to history entry format
    const historyEntries: HistoryEntry[] = validEntries.map((entry: AnalysisResult) => ({
      id: entry.id,
      company: entry.company || 'Unknown Company',
      role: entry.role || 'Unknown Role',
      finalScore: entry.finalScore,
      createdAt: entry.createdAt,
    }))

    setEntries(historyEntries)
  }, [])

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    deleteAnalysis(id)
    
    // Refresh entries
    const { entries: validEntries } = getHistory()
    setEntries(validEntries.map((entry: AnalysisResult) => ({
      id: entry.id,
      company: entry.company || 'Unknown Company',
      role: entry.role || 'Unknown Role',
      finalScore: entry.finalScore,
      createdAt: entry.createdAt,
    })))
  }

  const handleClearAll = () => {
    clearHistory()
    setEntries([])
    setShowClearConfirm(false)
    setCorruptedCount(0)
  }

  const handleEntryClick = (id: string) => {
    navigate(`/results?id=${id}`)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Analysis History</h1>
        {entries.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="text-red-600 hover:text-red-700 flex items-center gap-2 text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      {/* Load Error */}
      {loadError && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">Failed to load history</p>
              <p className="text-red-600 text-sm">{loadError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Corrupted Entry Warning */}
      {corruptedCount > 0 && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-amber-800 font-medium">One saved entry couldn't be loaded.</p>
              <p className="text-amber-600 text-sm">Create a new analysis.</p>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation */}
      {showClearConfirm && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-800 font-medium">Are you sure?</p>
              <p className="text-red-600 text-sm">This will permanently delete all history entries.</p>
              <div className="flex gap-3 mt-3">
                <button
                  onClick={handleClearAll}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded text-sm"
                >
                  Yes, Clear All
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="text-gray-600 hover:text-gray-800 px-4 py-1.5 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No History Yet</h3>
            <p className="text-gray-600 mb-6">Analyze your first job description to see it here.</p>
            <button
              onClick={() => navigate('/analyzer')}
              className="bg-primary hover:bg-primary-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Analyze a JD
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => (
            <Card
              key={entry.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleEntryClick(entry.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {entry.company || 'Unknown Company'}
                      </h3>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-600">{entry.role || 'Unknown Role'}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Target className="w-3.5 h-3.5" />
                        Score: {entry.finalScore}/100
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${
                        entry.finalScore >= 70
                          ? 'bg-green-100 text-green-700'
                          : entry.finalScore >= 50
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {entry.finalScore}
                    </div>
                    <button
                      onClick={(e) => handleDelete(entry.id, e)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ExternalLink className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default HistoryPage
