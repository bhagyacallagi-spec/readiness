import type { CompanyIntel, CompanySize, ExtractedSkills, RoundMapping } from '../types/analysis'
import { getAllSkills } from './skillExtractor'

// Known enterprise companies
const ENTERPRISE_COMPANIES = [
  'amazon', 'microsoft', 'google', 'apple', 'meta', 'facebook', 'netflix',
  'infosys', 'tcs', 'tata consultancy', 'wipro', 'accenture', 'ibm', 'oracle',
  'cisco', 'intel', 'qualcomm', 'nvidia', 'adobe', 'salesforce', 'sap',
  'deloitte', 'ey', 'kpmg', 'pwc', 'capgemini', 'cognizant', 'hcl',
  'tech mahindra', 'lti', 'mindtree', 'persistent', 'zoho', 'freshworks'
]

// Known mid-size companies
const MIDSIZE_COMPANIES = [
  'flipkart', 'swiggy', 'zomato', 'ola', 'uber india', 'paytm', 'phonepe',
  'razorpay', 'zerodha', ' CRED', 'groww', 'unacademy', 'byju', 'vedantu',
  'meesho', 'nykaa', 'policybazaar', 'makemytrip', 'bookmyshow', 'ola cabs'
]

// Industry keywords for inference
const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  'Finance & Banking': ['bank', 'finance', 'fintech', 'payment', 'trading', 'investment', 'insurance', 'loan', 'credit'],
  'E-commerce & Retail': ['e-commerce', 'ecommerce', 'retail', 'shopping', 'marketplace', 'delivery', 'logistics'],
  'Healthcare': ['health', 'medical', 'hospital', 'pharma', 'biotech', 'diagnostic'],
  'EdTech': ['education', 'learning', 'course', 'training', 'academy', 'university', 'school'],
  'SaaS & Enterprise': ['saas', 'enterprise', 'crm', 'erp', 'cloud', 'software'],
  'Gaming & Entertainment': ['game', 'gaming', 'entertainment', 'media', 'streaming', 'content'],
}

export function generateCompanyIntel(companyName: string): CompanyIntel {
  const normalizedName = companyName.toLowerCase().trim()
  
  // Determine company size
  let size: CompanySize = 'startup'
  let sizeLabel = 'Startup (<200)'
  
  if (ENTERPRISE_COMPANIES.some(name => normalizedName.includes(name))) {
    size = 'enterprise'
    sizeLabel = 'Enterprise (2000+)'
  } else if (MIDSIZE_COMPANIES.some(name => normalizedName.includes(name))) {
    size = 'midsize'
    sizeLabel = 'Mid-size (200–2000)'
  }
  
  // Infer industry
  let industry = 'Technology Services'
  for (const [industryName, keywords] of Object.entries(INDUSTRY_KEYWORDS)) {
    if (keywords.some(kw => normalizedName.includes(kw))) {
      industry = industryName
      break
    }
  }
  
  // Determine hiring focus based on size
  const hiringFocus = getHiringFocus(size)
  
  return {
    name: companyName,
    industry,
    size,
    sizeLabel,
    hiringFocus
  }
}

function getHiringFocus(size: CompanySize): string[] {
  switch (size) {
    case 'enterprise':
      return [
        'Structured DSA problem solving',
        'Core CS fundamentals (OS, DBMS, Networks)',
        'System design at scale',
        'Behavioral & leadership principles',
        'Standardized interview processes'
      ]
    case 'midsize':
      return [
        'Balanced DSA + practical coding',
        'Product sense & business understanding',
        'Cross-functional collaboration',
        'Growth mindset & adaptability',
        'End-to-end feature ownership'
      ]
    case 'startup':
    default:
      return [
        'Practical problem solving',
        'Deep stack knowledge',
        'Rapid prototyping ability',
        'Ownership & initiative',
        'Culture fit & team dynamics'
      ]
  }
}

export function generateRoundMapping(
  companyIntel: CompanyIntel,
  extractedSkills: ExtractedSkills
): RoundMapping[] {
  const { size } = companyIntel
  const allSkills = getAllSkills(extractedSkills)
  const hasDSA = allSkills.some(s => 
    ['Data Structures', 'Algorithms', 'DSA'].includes(s)
  )
  const hasWeb = allSkills.some(s =>
    ['React', 'Angular', 'Vue', 'Node.js', 'JavaScript', 'TypeScript'].includes(s)
  )
  const hasSystemDesign = allSkills.some(s =>
    ['System Design', 'Microservices', 'Distributed Systems'].includes(s)
  )
  
  if (size === 'enterprise') {
    return generateEnterpriseRounds(hasDSA, hasSystemDesign)
  } else if (size === 'midsize') {
    return generateMidSizeRounds(hasDSA, hasWeb)
  } else {
    return generateStartupRounds(hasWeb, hasSystemDesign)
  }
}

function generateEnterpriseRounds(hasDSA: boolean, hasSystemDesign: boolean): RoundMapping[] {
  const rounds: RoundMapping[] = [
    {
      round: 1,
      roundTitle: 'Online Assessment',
      focusAreas: hasDSA 
        ? ['DSA problems (Easy-Medium)', 'Aptitude & logical reasoning', 'Time management']
        : ['Basic coding logic', 'Aptitude & reasoning', 'Attention to detail'],
      whyItMatters: 'Filters candidates based on fundamental problem-solving ability before investing interviewer time'
    },
    {
      round: 2,
      roundTitle: 'Technical Round 1',
      focusAreas: hasDSA
        ? ['Data Structures (Arrays, Trees, Graphs)', 'Algorithms (DP, Greedy, Recursion)', 'Complexity analysis']
        : ['Problem-solving approach', 'Code quality & readability', 'Basic optimization'],
      whyItMatters: 'Enterprises need engineers who can write efficient, scalable code and understand underlying systems'
    },
    {
      round: 3,
      roundTitle: 'Technical Round 2',
      focusAreas: hasSystemDesign
        ? ['High-level system design', 'Database design & scaling', 'Microservices architecture']
        : ['Project architecture explanation', 'Design trade-offs discussion', 'Scalability awareness'],
      whyItMatters: 'Enterprise systems operate at massive scale; understanding distributed design is crucial'
    },
    {
      round: 4,
      roundTitle: 'Behavioral + HR',
      focusAreas: ['STAR method responses', 'Leadership examples', 'Why this company?', 'Career goals alignment'],
      whyItMatters: 'Enterprise success depends on collaboration, leadership, and alignment with company values'
    }
  ]
  return rounds
}

function generateMidSizeRounds(hasDSA: boolean, hasWeb: boolean): RoundMapping[] {
  const rounds: RoundMapping[] = [
    {
      round: 1,
      roundTitle: 'Coding + Aptitude',
      focusAreas: hasDSA
        ? ['Medium difficulty DSA', 'Problem decomposition', 'Code efficiency']
        : ['Practical coding scenarios', 'Logic & reasoning', 'Language proficiency'],
      whyItMatters: 'Mid-size companies need versatile engineers who can code and think logically'
    },
    {
      round: 2,
      roundTitle: 'Technical Deep Dive',
      focusAreas: hasWeb
        ? ['Frontend frameworks', 'Backend APIs & databases', 'Full-stack understanding']
        : ['Core language expertise', 'Framework knowledge', 'Real-world problem solving'],
      whyItMatters: 'Mid-size teams need depth in relevant technologies to move fast with quality'
    },
    {
      round: 3,
      roundTitle: 'System Design + Culture',
      focusAreas: ['System/component design', 'Product thinking', 'Collaboration examples', 'Growth mindset'],
      whyItMatters: 'Mid-size growth requires people who can design systems and thrive in evolving environments'
    }
  ]
  return rounds
}

function generateStartupRounds(hasWeb: boolean, hasSystemDesign: boolean): RoundMapping[] {
  const rounds: RoundMapping[] = [
    {
      round: 1,
      roundTitle: 'Practical Coding',
      focusAreas: hasWeb
        ? ['Build a small feature', 'Debug existing code', 'API integration']
        : ['Core language fluency', 'Problem-solving speed', 'Code clarity'],
      whyItMatters: 'Startups need engineers who can ship working code quickly and iterate'
    },
    {
      round: 2,
      roundTitle: 'Architecture Discussion',
      focusAreas: hasSystemDesign
        ? ['Component architecture', 'Trade-off analysis', 'Tech stack decisions']
        : ['Project structure', 'Design decisions made', 'Learning from failures'],
      whyItMatters: 'Startup engineers often own entire features; architectural thinking prevents tech debt'
    },
    {
      round: 3,
      roundTitle: 'Culture & Fit',
      focusAreas: ['Entrepreneurial mindset', 'Ownership examples', 'Learning agility', 'Why startup?'],
      whyItMatters: 'Early-stage startups depend on cultural alignment and shared mission commitment'
    }
  ]
  return rounds
}
