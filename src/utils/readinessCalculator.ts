import type { ExtractedSkills, SkillConfidenceMap } from '../types/analysis'
import { getAllSkills } from './skillExtractor'

// Calculate base readiness score (computed only once during analysis)
export function calculateBaseScore(
  skills: ExtractedSkills,
  company: string,
  role: string,
  jdText: string
): number {
  let score = 35 // Base score

  // Category detection bonus (max 30)
  const categories = getDetectedCategories(skills)
  const categoryBonus = Math.min(categories.length * 5, 30)
  score += categoryBonus

  // Input completeness bonus
  if (company.trim().length > 0) score += 10
  if (role.trim().length > 0) score += 10
  if (jdText.length > 800) score += 10

  return Math.min(score, 100)
}

// Calculate final score based on base score and skill confidence
export function calculateFinalScore(
  baseScore: number,
  skillConfidenceMap: SkillConfidenceMap
): number {
  let adjustment = 0

  Object.values(skillConfidenceMap).forEach((confidence) => {
    if (confidence === 'know') {
      adjustment += 2
    } else {
      adjustment -= 2
    }
  })

  return Math.max(0, Math.min(100, baseScore + adjustment))
}

// Get detected categories from skills
function getDetectedCategories(skills: ExtractedSkills): string[] {
  const categories: string[] = []

  if (skills.coreCS.length > 0) categories.push('coreCS')
  if (skills.languages.length > 0) categories.push('languages')
  if (skills.web.length > 0) categories.push('web')
  if (skills.data.length > 0) categories.push('data')
  if (skills.cloud.length > 0) categories.push('cloud')
  if (skills.testing.length > 0) categories.push('testing')

  return categories
}

// Initialize skill confidence map with all skills set to 'practice'
export function initializeSkillConfidenceMap(skills: ExtractedSkills): SkillConfidenceMap {
  const map: SkillConfidenceMap = {}
  const allSkills = getAllSkills(skills)

  allSkills.forEach((skill) => {
    map[skill] = 'practice'
  })

  return map
}

// Calculate score adjustment preview (for UI display)
export function getScoreAdjustment(skillConfidenceMap: SkillConfidenceMap): {
  known: number
  practice: number
  adjustment: number
} {
  let known = 0
  let practice = 0

  Object.values(skillConfidenceMap).forEach((confidence) => {
    if (confidence === 'know') {
      known++
    } else {
      practice++
    }
  })

  const adjustment = (known * 2) - (practice * 2)

  return { known, practice, adjustment }
}
