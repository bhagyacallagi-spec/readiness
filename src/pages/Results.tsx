import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card'
import { getAnalysisById, updateAnalysis } from '../services/storageService'
import type { AnalysisResult, ExtractedSkills, SkillConfidence } from '../types/analysis'
import { calculateFinalScore } from '../utils/readinessCalculator'
import { getAllSkills } from '../utils/skillExtractor'
import {
  Target,
  CheckCircle,
  Calendar,
  HelpCircle,
  ArrowLeft,
  Code,
  Globe,
  Database,
  Cloud,
  Beaker,
  Cpu,
  CheckSquare,
  Copy,
  Download,
  Check,
  ArrowRight,
  AlertCircle,
  Building2,
  Briefcase,
  Users,
  Lightbulb,
  Layers,
  Clock,
} from 'lucide-react'

export function Results() {
  const location = useLocation()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [liveScore, setLiveScore] = useState<number>(0)
  const [copiedSection, setCopiedSection] = useState<string | null>(null)

  // Load analysis data
  useEffect(() => {
    const result: AnalysisResult | undefined = location.state?.result
    const params = new URLSearchParams(location.search)
    const historyId = params.get('id')
    const historyResult = historyId ? getAnalysisById(historyId) : null

    const loadedAnalysis = result || historyResult
    if (loadedAnalysis) {
      setAnalysis(loadedAnalysis)
      setLiveScore(loadedAnalysis.finalScore)
    }
  }, [location])

  // Toggle skill confidence
  const toggleSkillConfidence = (skill: string) => {
    if (!analysis) return

    const currentConfidence = analysis.skillConfidenceMap[skill] || 'practice'
    const newConfidence: SkillConfidence = currentConfidence === 'know' ? 'practice' : 'know'

    const updatedConfidenceMap = {
      ...analysis.skillConfidenceMap,
      [skill]: newConfidence,
    }

    // Calculate new final score based on base score
    const newFinalScore = calculateFinalScore(analysis.baseScore, updatedConfidenceMap)

    const updatedAnalysis: AnalysisResult = {
      ...analysis,
      skillConfidenceMap: updatedConfidenceMap,
      finalScore: newFinalScore,
      updatedAt: new Date().toISOString(),
    }

    setAnalysis(updatedAnalysis)
    setLiveScore(newFinalScore)

    // Persist to localStorage
    updateAnalysis(analysis.id, {
      skillConfidenceMap: updatedConfidenceMap,
      finalScore: newFinalScore,
    })
  }

  // Copy text to clipboard
  const copyToClipboard = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedSection(section)
      setTimeout(() => setCopiedSection(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Format plan for copying
  const formatPlanForCopy = (plan7Days: AnalysisResult['plan7Days']): string => {
    return plan7Days
      .map(
        (day) =>
          `Day ${day.day}: ${day.focus}\n${day.tasks.map((task) => `  • ${task}`).join('\n')}`
      )
      .join('\n\n')
  }

  // Format checklist for copying
  const formatChecklistForCopy = (checklist: AnalysisResult['checklist']): string => {
    return checklist
      .map(
        (round) =>
          `Round ${round.round}: ${round.roundTitle}\n${round.items.map((item) => `  • ${item.text}`).join('\n')}`
      )
      .join('\n\n')
  }

  // Format questions for copying
  const formatQuestionsForCopy = (questions: string[]): string => {
    return questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
  }

  // Generate full TXT content
  const generateTXTContent = (analysis: AnalysisResult): string => {
    const { company, role, createdAt, extractedSkills, baseScore, finalScore, checklist, plan7Days, questions } = analysis

    const allSkills = getAllSkills(extractedSkills)
    const weakSkills = allSkills.filter((skill) => analysis.skillConfidenceMap[skill] === 'practice')
    const strongSkills = allSkills.filter((skill) => analysis.skillConfidenceMap[skill] === 'know')

    return `PLACEMENT READINESS ANALYSIS
=============================

Company: ${company || 'Not specified'}
Role: ${role || 'Not specified'}
Analyzed: ${new Date(createdAt).toLocaleDateString()}
Readiness Score: ${finalScore}/100 (Base: ${baseScore})

SKILLS ASSESSMENT
-----------------
Strong Skills (${strongSkills.length}):
${strongSkills.map((s) => `  ✓ ${s}`).join('\n') || '  None marked yet'}

Skills Needing Practice (${weakSkills.length}):
${weakSkills.map((s) => `  ○ ${s}`).join('\n') || '  None marked yet'}

ROUND-WISE PREPARATION CHECKLIST
--------------------------------
${formatChecklistForCopy(checklist)}

7-DAY PREPARATION PLAN
----------------------
${formatPlanForCopy(plan7Days)}

LIKELY INTERVIEW QUESTIONS
--------------------------
${formatQuestionsForCopy(questions)}

NEXT ACTION
-----------
Focus on: ${weakSkills.slice(0, 3).join(', ') || 'Review all skills'}
Recommendation: Start Day 1 of your preparation plan now.

Generated by Placement Readiness Platform
`
  }

  // Download as TXT
  const downloadTXT = () => {
    if (!analysis) return

    const content = generateTXTContent(analysis)
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(analysis.company || 'Unknown').replace(/\s+/g, '_')}_${(analysis.role || 'Role').replace(/\s+/g, '_')}_Analysis.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Get weak skills for Action Next box
  const getWeakSkills = (): string[] => {
    if (!analysis) return []
    const allSkills = getAllSkills(analysis.extractedSkills)
    return allSkills.filter((skill) => analysis.skillConfidenceMap[skill] === 'practice')
  }

  const getCategoryIcon = (category: keyof ExtractedSkills) => {
    switch (category) {
      case 'coreCS':
        return <Cpu className="w-4 h-4" />
      case 'languages':
        return <Code className="w-4 h-4" />
      case 'web':
        return <Globe className="w-4 h-4" />
      case 'data':
        return <Database className="w-4 h-4" />
      case 'cloud':
        return <Cloud className="w-4 h-4" />
      case 'testing':
        return <Beaker className="w-4 h-4" />
      case 'other':
        return <Lightbulb className="w-4 h-4" />
      default:
        return <Code className="w-4 h-4" />
    }
  }

  const getCategoryLabel = (category: keyof ExtractedSkills) => {
    const labels: Record<string, string> = {
      coreCS: 'Core CS',
      languages: 'Languages',
      web: 'Web',
      data: 'Data',
      cloud: 'Cloud/DevOps',
      testing: 'Testing',
      other: 'Other Skills',
    }
    return labels[category] || category
  }

  if (!analysis) {
    return (
      <div className="p-6 lg:p-8">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Analysis Found</h1>
          <p className="text-gray-600 mb-6">Please analyze a job description first.</p>
          <button
            onClick={() => navigate('/analyzer')}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-600"
          >
            Go to Analyzer
          </button>
        </div>
      </div>
    )
  }

  const { extractedSkills, checklist, plan7Days, questions, company, role, createdAt, skillConfidenceMap, companyIntel, roundMapping, baseScore } = analysis
  const weakSkills = getWeakSkills()

  // Get size badge color
  const getSizeBadgeColor = (size: string) => {
    switch (size) {
      case 'enterprise':
        return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'midsize':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      default:
        return 'bg-green-100 text-green-700 border-green-200'
    }
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Demo Mode Notice */}
      <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center gap-2 text-sm text-amber-800">
        <AlertCircle className="w-4 h-4 flex-shrink-0" />
        <span>Demo Mode: Company intel generated heuristically based on company name and detected skills.</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>
            <p className="text-gray-600 mt-1">
              {company || 'Unknown Company'} • {role || 'Unknown Role'}
            </p>
            <p className="text-sm text-gray-500">
              Analyzed on {new Date(createdAt).toLocaleDateString()}
              {analysis.updatedAt !== analysis.createdAt && (
                <span className="ml-2 text-primary">(Updated)</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 bg-primary-50 px-6 py-3 rounded-xl">
            <Target className="w-8 h-8 text-primary" />
            <div>
              <p className="text-sm text-gray-600">Readiness Score</p>
              <p className="text-2xl font-bold text-primary">{liveScore}/100</p>
              <p className="text-xs text-gray-500">Base: {baseScore}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Company Intel Card */}
        <Card className="bg-gradient-to-br from-gray-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Company Intel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Company Name */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Company</p>
                  <p className="font-semibold text-gray-900">{companyIntel.name}</p>
                </div>
              </div>

              {/* Industry */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Layers className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Industry</p>
                  <p className="font-semibold text-gray-900">{companyIntel.industry}</p>
                </div>
              </div>

              {/* Company Size */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Size</p>
                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium border ${getSizeBadgeColor(companyIntel.size)}`}>
                    {companyIntel.sizeLabel}
                  </span>
                </div>
              </div>

              {/* Hiring Focus */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Typical Hiring Focus</p>
                  <p className="text-sm text-gray-700 line-clamp-2">
                    {companyIntel.hiringFocus[0]}
                  </p>
                </div>
              </div>
            </div>

            {/* Hiring Focus Details */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h4 className="text-sm font-medium text-gray-700 mb-3">What they typically look for:</h4>
              <div className="flex flex-wrap gap-2">
                {companyIntel.hiringFocus.map((focus, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    {focus}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Round Mapping Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Interview Round Mapping
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({roundMapping.length} rounds typical)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gray-200"></div>
              
              <div className="space-y-8">
                {roundMapping.map((round) => (
                  <div key={round.round} className="relative flex gap-4">
                    {/* Timeline dot */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg shadow-md">
                        {round.round}
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 bg-gray-50 rounded-xl p-5">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-3">
                        <h3 className="font-semibold text-gray-900 text-lg">{round.roundTitle}</h3>
                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border">
                          Round {round.round} of {roundMapping.length}
                        </span>
                      </div>
                      
                      {/* Focus Areas */}
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Focus Areas:</p>
                        <div className="flex flex-wrap gap-2">
                          {round.focusAreas.map((area, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-primary-50 text-primary-700 rounded text-xs font-medium"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {/* Why it matters */}
                      <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                        <p className="text-sm">
                          <span className="font-medium text-amber-800">Why this matters: </span>
                          <span className="text-amber-700">{round.whyItMatters}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Extracted Skills with Toggles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5 text-primary" />
              Key Skills Extracted
              <span className="text-sm font-normal text-gray-500 ml-2">
                (Toggle your confidence level)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(Object.keys(extractedSkills) as Array<keyof ExtractedSkills>).map((category) => {
                const skills = extractedSkills[category]
                if (skills.length === 0) return null
                return (
                  <div key={category} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-700 font-medium mb-2">
                      {getCategoryIcon(category)}
                      {getCategoryLabel(category)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill) => {
                        const confidence = skillConfidenceMap[skill] || 'practice'
                        const isKnown = confidence === 'know'
                        return (
                          <button
                            key={skill}
                            onClick={() => toggleSkillConfidence(skill)}
                            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                              isKnown
                                ? 'bg-green-100 text-green-700 border border-green-300 hover:bg-green-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                            }`}
                            title={isKnown ? 'Click to mark as "Need practice"' : 'Click to mark as "I know this"'}
                          >
                            {isKnown ? (
                              <CheckCircle className="w-3.5 h-3.5" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5" />
                            )}
                            {skill}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-gray-500 mt-4 flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
              Green = I know this (+2 points)
              <span className="inline-block w-2 h-2 rounded-full bg-amber-500 ml-3"></span>
              Amber = Need practice (-2 points)
            </p>
          </CardContent>
        </Card>

        {/* Export Tools */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => copyToClipboard(formatPlanForCopy(plan7Days), 'plan')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            {copiedSection === 'plan' ? (
              <>
                <Check className="w-4 h-4 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy 7-day plan
              </>
            )}
          </button>
          <button
            onClick={() => copyToClipboard(formatChecklistForCopy(checklist), 'checklist')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            {copiedSection === 'checklist' ? (
              <>
                <Check className="w-4 h-4 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy round checklist
              </>
            )}
          </button>
          <button
            onClick={() => copyToClipboard(formatQuestionsForCopy(questions), 'questions')}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            {copiedSection === 'questions' ? (
              <>
                <Check className="w-4 h-4 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy 10 questions
              </>
            )}
          </button>
          <button
            onClick={downloadTXT}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors ml-auto"
          >
            <Download className="w-4 h-4" />
            Download as TXT
          </button>
        </div>

        {/* Round-wise Checklist */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-primary" />
              Round-wise Preparation Checklist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {checklist.map((round) => (
                <div key={round.round} className="border-l-4 border-primary pl-4">
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Round {round.round}: {round.roundTitle}
                  </h3>
                  <ul className="space-y-2">
                    {round.items.map((item) => (
                      <li key={item.id} className="flex items-start gap-2 text-gray-600">
                        <CheckCircle className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" />
                        <span className="text-sm">{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 7-Day Plan */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              7-Day Preparation Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {plan7Days.map((day) => (
                <div key={day.day} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-medium">
                      {day.day}
                    </span>
                    <span className="font-medium text-gray-900">{day.focus}</span>
                  </div>
                  <ul className="space-y-1">
                    {day.tasks.map((task, idx) => (
                      <li key={idx} className="text-xs text-gray-600 flex items-start gap-1">
                        <span className="text-primary mt-0.5">•</span>
                        {task}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Interview Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              Likely Interview Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {questions.map((question, idx) => (
                <li key={idx} className="flex gap-3 text-gray-700">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary rounded-full flex items-center justify-center text-sm font-medium">
                    {idx + 1}
                  </span>
                  <span>{question}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Action Next Box */}
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Action Next
                </h3>
                {weakSkills.length > 0 ? (
                  <>
                    <p className="text-gray-600 mb-2">
                      <span className="font-medium">Top skills to focus on:</span>{' '}
                      <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                        {weakSkills.slice(0, 3).join(', ')}
                      </span>
                      {weakSkills.length > 3 && (
                        <span className="text-gray-500 text-sm"> +{weakSkills.length - 3} more</span>
                      )}
                    </p>
                    <p className="text-gray-600">
                      Start your Day 1 preparation plan now to build confidence in these areas.
                    </p>
                  </>
                ) : (
                  <p className="text-gray-600">
                    Great job! You've marked all skills as known. Review your checklist and practice with the interview questions.
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  const planSection = document.querySelector('[data-section="plan"]')
                  planSection?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-600 transition-colors whitespace-nowrap"
              >
                Start Day 1 Plan
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Results
