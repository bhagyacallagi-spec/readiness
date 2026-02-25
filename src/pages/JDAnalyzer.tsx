import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card'
import { extractSkills } from '../utils/skillExtractor'
import { generateChecklist, generatePlan, generateQuestions } from '../utils/analysisEngine'
import { calculateBaseScore, initializeSkillConfidenceMap, calculateFinalScore } from '../utils/readinessCalculator'
import { generateCompanyIntel, generateRoundMapping } from '../utils/companyIntel'
import { saveAnalysis } from '../services/storageService'
import type { AnalysisResult } from '../types/analysis'
import { Briefcase, Building2, FileText, Sparkles, AlertCircle } from 'lucide-react'

export function JDAnalyzer() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleAnalyze = () => {
    // Validation: JD is required
    if (!jdText.trim()) {
      setValidationError('Please enter a job description to analyze.')
      return
    }

    setValidationError(null)
    setIsAnalyzing(true)

    // Simulate brief processing
    setTimeout(() => {
      const extractedSkills = extractSkills(jdText)
      const baseScore = calculateBaseScore(extractedSkills, company, role, jdText)
      const checklist = generateChecklist(extractedSkills)
      const plan7Days = generatePlan(extractedSkills)
      const questions = generateQuestions(extractedSkills)

      // Initialize skill confidence map with all skills set to 'practice'
      const skillConfidenceMap = initializeSkillConfidenceMap(extractedSkills)

      // Calculate initial final score (same as base score initially)
      const finalScore = calculateFinalScore(baseScore, skillConfidenceMap)

      // Generate company intel and round mapping
      const companyIntel = generateCompanyIntel(company || 'Unknown Company')
      const roundMapping = generateRoundMapping(companyIntel, extractedSkills)

      const now = new Date().toISOString()

      const result: AnalysisResult = {
        // Core identifiers
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,

        // Input fields
        company: company || '',
        role: role || '',
        jdText,

        // Skills
        extractedSkills,

        // Company intel
        companyIntel,

        // Round mapping
        roundMapping,

        // Preparation checklist
        checklist,

        // 7-day plan
        plan7Days,

        // Interview questions
        questions,

        // Scoring
        baseScore,
        skillConfidenceMap,
        finalScore,
      }

      saveAnalysis(result)
      navigate('/results', { state: { result } })
      setIsAnalyzing(false)
    }, 500)
  }

  const sampleJD = `We are looking for a Software Engineer with strong skills in Java, React, and SQL. 
The ideal candidate should have experience with REST APIs, Docker, and AWS. 
Knowledge of DSA, OOP principles, and testing frameworks like JUnit is required.
Experience with Kubernetes and CI/CD pipelines is a plus.`

  const loadSample = () => {
    setCompany('TechCorp Inc.')
    setRole('Software Engineer')
    setJdText(sampleJD)
    setValidationError(null)
  }

  // Check if JD is too short
  const isJDTooShort = jdText.length > 0 && jdText.length < 200

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">JD Analyzer</h1>
        <p className="text-gray-600">
          Paste a job description to get personalized preparation recommendations
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Analyze Job Description
            </CardTitle>
            <button
              onClick={loadSample}
              className="text-sm text-primary hover:text-primary-700 font-medium"
            >
              Load Sample JD
            </button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Company & Role */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building2 className="w-4 h-4 inline mr-1" />
                Company Name
                <span className="text-gray-400 font-normal ml-1">(optional)</span>
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Google"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Briefcase className="w-4 h-4 inline mr-1" />
                Job Role
                <span className="text-gray-400 font-normal ml-1">(optional)</span>
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Software Engineer"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>
          </div>

          {/* JD Text */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 inline mr-1" />
              Job Description
              <span className="text-red-500">*</span>
            </label>
            <textarea
              value={jdText}
              onChange={(e) => {
                setJdText(e.target.value)
                if (validationError) setValidationError(null)
              }}
              placeholder="Paste the full job description here..."
              rows={10}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-none ${
                validationError || isJDTooShort ? 'border-amber-400' : 'border-gray-300'
              }`}
            />
            
            {/* Character count and warnings */}
            <div className="mt-2 space-y-2">
              <p className="text-xs text-gray-500">
                {jdText.length} characters
                {jdText.length >= 800 && (
                  <span className="text-green-600 ml-1">✓ Detailed JD (+10 readiness points)</span>
                )}
              </p>
              
              {/* JD too short warning */}
              {isJDTooShort && (
                <div className="flex items-start gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    This JD is too short to analyze deeply. Paste full JD for better output.
                  </span>
                </div>
              )}
              
              {/* Validation error */}
              {validationError && (
                <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{validationError}</span>
                </div>
              )}
            </div>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!jdText.trim() || isAnalyzing}
            className="w-full bg-primary hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Analyze JD
              </>
            )}
          </button>
        </CardContent>
      </Card>
    </div>
  )
}

export default JDAnalyzer
