// Skill confidence type
export type SkillConfidence = 'know' | 'practice'

// Skill confidence map
export interface SkillConfidenceMap {
  [skill: string]: SkillConfidence
}

// Standardized extracted skills with 'other' category
export interface ExtractedSkills {
  coreCS: string[]
  languages: string[]
  web: string[]
  data: string[]
  cloud: string[]
  testing: string[]
  other: string[]
}

// Company size type
export type CompanySize = 'startup' | 'midsize' | 'enterprise'

// Company intel
export interface CompanyIntel {
  name: string
  industry: string
  size: CompanySize
  sizeLabel: string
  hiringFocus: string[]
}

// Standardized round mapping
export interface RoundMapping {
  round: number
  roundTitle: string
  focusAreas: string[]
  whyItMatters: string
}

// Standardized checklist item
export interface ChecklistItem {
  id: string
  text: string
}

// Standardized checklist
export interface Checklist {
  round: number
  roundTitle: string
  items: ChecklistItem[]
}

// Standardized day plan
export interface DayPlan {
  day: number
  focus: string
  tasks: string[]
}

// Standardized analysis result schema
export interface AnalysisResult {
  // Core identifiers
  id: string
  createdAt: string
  updatedAt: string

  // Input fields
  company: string
  role: string
  jdText: string

  // Skills
  extractedSkills: ExtractedSkills

  // Company intel
  companyIntel: CompanyIntel

  // Round mapping
  roundMapping: RoundMapping[]

  // Preparation checklist
  checklist: Checklist[]

  // 7-day plan
  plan7Days: DayPlan[]

  // Interview questions
  questions: string[]

  // Scoring
  baseScore: number
  skillConfidenceMap: SkillConfidenceMap
  finalScore: number
}

// Default empty extracted skills
export const defaultExtractedSkills = (): ExtractedSkills => ({
  coreCS: [],
  languages: [],
  web: [],
  data: [],
  cloud: [],
  testing: [],
  other: [],
})

// Default fallback skills when no skills detected
export const defaultFallbackSkills = (): ExtractedSkills => ({
  coreCS: [],
  languages: [],
  web: [],
  data: [],
  cloud: [],
  testing: [],
  other: ['Communication', 'Problem solving', 'Basic coding', 'Projects'],
})

// Validate analysis result structure
export function isValidAnalysisResult(obj: unknown): obj is AnalysisResult {
  if (!obj || typeof obj !== 'object') return false

  const analysis = obj as Partial<AnalysisResult>

  // Check required fields exist
  if (!analysis.id || typeof analysis.id !== 'string') return false
  if (!analysis.createdAt || typeof analysis.createdAt !== 'string') return false
  if (!analysis.updatedAt || typeof analysis.updatedAt !== 'string') return false
  if (typeof analysis.company !== 'string') return false
  if (typeof analysis.role !== 'string') return false
  if (typeof analysis.jdText !== 'string') return false
  if (typeof analysis.baseScore !== 'number') return false
  if (typeof analysis.finalScore !== 'number') return false

  // Check extracted skills structure
  if (!analysis.extractedSkills || typeof analysis.extractedSkills !== 'object') return false
  const skills = analysis.extractedSkills as Partial<ExtractedSkills>
  if (!Array.isArray(skills.coreCS)) return false
  if (!Array.isArray(skills.languages)) return false
  if (!Array.isArray(skills.web)) return false
  if (!Array.isArray(skills.data)) return false
  if (!Array.isArray(skills.cloud)) return false
  if (!Array.isArray(skills.testing)) return false
  if (!Array.isArray(skills.other)) return false

  // Check arrays
  if (!Array.isArray(analysis.roundMapping)) return false
  if (!Array.isArray(analysis.checklist)) return false
  if (!Array.isArray(analysis.plan7Days)) return false
  if (!Array.isArray(analysis.questions)) return false

  // Check skill confidence map
  if (!analysis.skillConfidenceMap || typeof analysis.skillConfidenceMap !== 'object') return false

  // Check company intel
  if (!analysis.companyIntel || typeof analysis.companyIntel !== 'object') return false

  return true
}
