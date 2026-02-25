import type { ExtractedSkills } from '../types/analysis'
import { defaultExtractedSkills, defaultFallbackSkills } from '../types/analysis'

// Skill keyword mappings
const SKILL_KEYWORDS: Record<string, string[]> = {
  coreCS: [
    'data structures', 'algorithms', 'dsa', 'operating system', 'os',
    'computer networks', 'cn', 'dbms', 'database management',
    'oops', 'object oriented', 'system design', 'computer architecture',
    'compiler design', 'theory of computation', 'toc'
  ],
  languages: [
    'c', 'c++', 'cpp', 'java', 'python', 'javascript', 'js',
    'typescript', 'ts', 'go', 'golang', 'rust', 'kotlin',
    'swift', 'ruby', 'php', 'c#', 'csharp', '.net'
  ],
  web: [
    'html', 'css', 'react', 'angular', 'vue', 'svelte',
    'node', 'nodejs', 'express', 'nextjs', 'django', 'flask',
    'spring', 'spring boot', 'rest api', 'graphql', 'json',
    'bootstrap', 'tailwind', 'sass', 'less', 'webpack',
    'frontend', 'backend', 'full stack', 'mern', 'mean'
  ],
  data: [
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'cassandra',
    'elasticsearch', 'data analysis', 'data science', 'machine learning',
    'ml', 'deep learning', 'tensorflow', 'pytorch', 'pandas',
    'numpy', 'scikit-learn', 'tableau', 'power bi', 'hadoop',
    'spark', 'kafka', 'airflow'
  ],
  cloud: [
    'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes',
    'jenkins', 'git', 'github', 'gitlab', 'ci/cd', 'terraform',
    'ansible', 'prometheus', 'grafana', 'nginx', 'apache',
    'linux', 'unix', 'shell scripting', 'bash', 'devops'
  ],
  testing: [
    'unit testing', 'integration testing', 'jest', 'mocha', 'cypress',
    'selenium', 'automation testing', 'manual testing', 'qa',
    'quality assurance', 'test cases', 'bug tracking', 'jira',
    'postman', 'api testing', 'performance testing', 'load testing'
  ]
}

export function extractSkills(jdText: string): ExtractedSkills {
  const normalizedText = jdText.toLowerCase()
  const skills = defaultExtractedSkills()
  let totalSkillsFound = 0

  // Extract skills from each category
  for (const [category, keywords] of Object.entries(SKILL_KEYWORDS)) {
    for (const keyword of keywords) {
      // Check for exact word match or common variations
      const patterns = [
        `\\b${keyword}\\b`,
        keyword.replace(/\+/g, '\\+'),
        keyword.replace(/\s+/g, '[-\\s]?')
      ]

      for (const pattern of patterns) {
        try {
          const regex = new RegExp(pattern, 'i')
          if (regex.test(normalizedText)) {
            const skillName = formatSkillName(keyword)
            if (!skills[category as keyof ExtractedSkills].includes(skillName)) {
              skills[category as keyof ExtractedSkills].push(skillName)
              totalSkillsFound++
            }
            break
          }
        } catch {
          // Skip invalid regex patterns
          continue
        }
      }
    }
  }

  // If no skills found, use fallback
  if (totalSkillsFound === 0) {
    return defaultFallbackSkills()
  }

  return skills
}

function formatSkillName(keyword: string): string {
  // Format skill name for display
  const specialCases: Record<string, string> = {
    'c++': 'C++',
    'cpp': 'C++',
    'js': 'JavaScript',
    'ts': 'TypeScript',
    'nodejs': 'Node.js',
    'nextjs': 'Next.js',
    'os': 'Operating Systems',
    'cn': 'Computer Networks',
    'dbms': 'DBMS',
    'toc': 'Theory of Computation',
    'ml': 'Machine Learning',
    'dsa': 'DSA'
  }

  if (specialCases[keyword.toLowerCase()]) {
    return specialCases[keyword.toLowerCase()]
  }

  // Capitalize each word
  return keyword
    .split(/[-\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

// Check if skills are empty (all categories empty)
export function hasNoSkills(skills: ExtractedSkills): boolean {
  return Object.values(skills).every(arr => arr.length === 0)
}

// Get all skills as flat array
export function getAllSkills(skills: ExtractedSkills): string[] {
  return Object.values(skills).flat()
}
