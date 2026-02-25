import type { AnalysisResult, SkillConfidenceMap } from '../types/analysis'
import { isValidAnalysisResult } from '../types/analysis'
import { calculateFinalScore } from '../utils/readinessCalculator'

const STORAGE_KEY = 'placement_readiness_history_v2'

export interface HistoryLoadResult {
  entries: AnalysisResult[]
  corruptedCount: number
  error?: string
}

// Save analysis result
export function saveAnalysis(result: AnalysisResult): void {
  try {
    const history = getHistoryInternal()
    // Check if entry already exists (update case)
    const existingIndex = history.findIndex((item) => item.id === result.id)
    if (existingIndex >= 0) {
      history[existingIndex] = result
    } else {
      history.unshift(result)
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  } catch (error) {
    console.error('Failed to save analysis:', error)
    throw new Error('Failed to save analysis to storage')
  }
}

// Update analysis with partial data
export function updateAnalysis(
  id: string, 
  updates: Partial<AnalysisResult> & { skillConfidenceMap?: SkillConfidenceMap }
): AnalysisResult | null {
  try {
    const history = getHistoryInternal()
    const index = history.findIndex((item) => item.id === id)
    if (index === -1) return null

    // If skill confidence changed, recalculate final score
    if (updates.skillConfidenceMap && history[index].baseScore !== undefined) {
      updates.finalScore = calculateFinalScore(history[index].baseScore, updates.skillConfidenceMap)
    }

    // Always update updatedAt
    updates.updatedAt = new Date().toISOString()

    history[index] = { ...history[index], ...updates }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    return history[index]
  } catch (error) {
    console.error('Failed to update analysis:', error)
    return null
  }
}

// Get history with validation and corruption handling
export function getHistory(): HistoryLoadResult {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return { entries: [], corruptedCount: 0 }
    }

    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return { entries: [], corruptedCount: 0, error: 'Invalid storage format' }
    }

    const validEntries: AnalysisResult[] = []
    let corruptedCount = 0

    for (const item of parsed) {
      if (isValidAnalysisResult(item)) {
        validEntries.push(item)
      } else {
        corruptedCount++
        console.warn('Corrupted history entry skipped:', item)
      }
    }

    return { entries: validEntries, corruptedCount }
  } catch (error) {
    console.error('Failed to load history:', error)
    return { entries: [], corruptedCount: 0, error: 'Failed to load history' }
  }
}

// Internal function to get history without validation (for updates)
function getHistoryInternal(): AnalysisResult[] {
  const result = getHistory()
  return result.entries
}

// Get simplified history entries for list view
export function getHistoryEntries(): { id: string; company: string; role: string; finalScore: number; createdAt: string }[] {
  const { entries } = getHistory()
  return entries.map((item) => ({
    id: item.id,
    company: item.company || 'Unknown Company',
    role: item.role || 'Unknown Role',
    finalScore: item.finalScore,
    createdAt: item.createdAt,
  }))
}

// Get single analysis by ID
export function getAnalysisById(id: string): AnalysisResult | null {
  const { entries } = getHistory()
  return entries.find((item) => item.id === id) || null
}

// Delete analysis by ID
export function deleteAnalysis(id: string): boolean {
  try {
    const history = getHistoryInternal()
    const filtered = history.filter((item) => item.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    return true
  } catch (error) {
    console.error('Failed to delete analysis:', error)
    return false
  }
}

// Clear all history
export function clearHistory(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch (error) {
    console.error('Failed to clear history:', error)
    return false
  }
}

// Migrate old storage format to new (if needed)
export function migrateStorage(): boolean {
  const oldKey = 'placement_readiness_history'
  const oldData = localStorage.getItem(oldKey)
  
  if (oldData && !localStorage.getItem(STORAGE_KEY)) {
    try {
      // Try to parse and validate old data
      const parsed = JSON.parse(oldData)
      if (Array.isArray(parsed)) {
        // Mark as migrated by saving to new key
        localStorage.setItem(STORAGE_KEY, oldData)
        return true
      }
    } catch {
      // Invalid old data, ignore
    }
  }
  return false
}
