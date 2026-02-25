import type { ExtractedSkills, Checklist, DayPlan } from '../types/analysis'
import { getAllSkills } from './skillExtractor'

// Generate preparation checklist based on skills
export function generateChecklist(skills: ExtractedSkills): Checklist[] {
  const allSkills = getAllSkills(skills)
  const hasDSA = allSkills.some(s => 
    ['Data Structures', 'Algorithms', 'DSA'].includes(s)
  )
  const hasWeb = allSkills.some(s =>
    ['React', 'Angular', 'Vue', 'Node.js', 'JavaScript', 'TypeScript'].includes(s)
  )
  const hasSystemDesign = allSkills.some(s =>
    ['System Design', 'Microservices', 'Distributed Systems'].includes(s)
  )
  const isFallback = skills.other.length > 0 && 
    ['Communication', 'Problem solving', 'Basic coding', 'Projects'].every(s => 
      skills.other.includes(s)
    )

  if (isFallback) {
    return generateFallbackChecklist()
  }

  return [
    {
      round: 1,
      roundTitle: 'Online Assessment / Screening',
      items: [
        { id: '1-1', text: hasDSA ? 'Practice 2-3 DSA problems daily' : 'Review basic coding concepts' },
        { id: '1-2', text: 'Complete aptitude and logical reasoning exercises' },
        { id: '1-3', text: 'Time yourself solving practice problems' },
      ]
    },
    {
      round: 2,
      roundTitle: 'Technical Round 1',
      items: [
        { id: '2-1', text: hasDSA ? 'Revise core DSA concepts (Arrays, Trees, Graphs)' : 'Review fundamental programming concepts' },
        { id: '2-2', text: 'Practice explaining your approach out loud' },
        { id: '2-3', text: 'Prepare to write clean, optimized code on whiteboard/IDE' },
      ]
    },
    {
      round: 3,
      roundTitle: 'Technical Round 2 / System Design',
      items: [
        { id: '3-1', text: hasSystemDesign ? 'Study scalable system design patterns' : 'Deep dive into your project architecture' },
        { id: '3-2', text: hasWeb ? 'Review web technologies and frameworks' : 'Brush up on core domain knowledge' },
        { id: '3-3', text: 'Prepare detailed explanation of past projects' },
      ]
    },
    {
      round: 4,
      roundTitle: 'HR / Behavioral Round',
      items: [
        { id: '4-1', text: 'Prepare STAR format responses for behavioral questions' },
        { id: '4-2', text: 'Research company culture and values' },
        { id: '4-3', text: 'Prepare questions to ask the interviewer' },
      ]
    }
  ]
}

function generateFallbackChecklist(): Checklist[] {
  return [
    {
      round: 1,
      roundTitle: 'Application & Screening',
      items: [
        { id: '1-1', text: 'Polish your resume highlighting projects' },
        { id: '1-2', text: 'Practice basic aptitude questions' },
        { id: '1-3', text: 'Prepare a strong elevator pitch' },
      ]
    },
    {
      round: 2,
      roundTitle: 'Technical Discussion',
      items: [
        { id: '2-1', text: 'Review basic coding fundamentals' },
        { id: '2-2', text: 'Prepare to explain your projects in detail' },
        { id: '2-3', text: 'Practice problem-solving out loud' },
      ]
    },
    {
      round: 3,
      roundTitle: 'Final Interview',
      items: [
        { id: '3-1', text: 'Prepare behavioral questions using STAR method' },
        { id: '3-2', text: 'Showcase communication skills' },
        { id: '3-3', text: 'Demonstrate willingness to learn' },
      ]
    }
  ]
}

// Generate 7-day preparation plan
export function generatePlan(skills: ExtractedSkills): DayPlan[] {
  const allSkills = getAllSkills(skills)
  const hasDSA = allSkills.some(s => 
    ['Data Structures', 'Algorithms', 'DSA'].includes(s)
  )
  const hasWeb = allSkills.some(s =>
    ['React', 'Angular', 'Vue', 'Node.js', 'JavaScript', 'TypeScript'].includes(s)
  )
  const hasCoreCS = allSkills.some(s =>
    ['Operating Systems', 'Computer Networks', 'DBMS'].includes(s)
  )
  const isFallback = skills.other.length > 0 && 
    ['Communication', 'Problem solving', 'Basic coding', 'Projects'].every(s => 
      skills.other.includes(s)
    )

  if (isFallback) {
    return generateFallbackPlan()
  }

  return [
    {
      day: 1,
      focus: hasDSA ? 'DSA Fundamentals' : 'Core Concepts Review',
      tasks: hasDSA 
        ? ['Arrays & Strings problems', 'Time complexity analysis', 'Solve 3 easy problems']
        : ['Review programming basics', 'Practice simple exercises', 'Set up coding environment']
    },
    {
      day: 2,
      focus: hasDSA ? 'Trees & Graphs' : 'Framework/Tool Deep Dive',
      tasks: hasDSA
        ? ['Binary tree traversals', 'Graph BFS/DFS', 'Solve 2 medium problems']
        : hasWeb
          ? ['Component architecture', 'State management', 'Build a mini project']
          : ['Tool-specific exercises', 'Documentation review', 'Hands-on practice']
    },
    {
      day: 3,
      focus: hasCoreCS ? 'Core CS Subjects' : 'Project Work',
      tasks: hasCoreCS
        ? ['OS concepts (processes, memory)', 'DBMS (SQL, normalization)', 'CN (protocols, layers)']
        : ['Work on portfolio project', 'Document your code', 'Prepare project demo']
    },
    {
      day: 4,
      focus: 'System Design / Projects',
      tasks: ['High-level design concepts', 'Database schema design', 'Practice explaining trade-offs']
    },
    {
      day: 5,
      focus: 'Mock Interviews',
      tasks: ['Practice with peer/friend', 'Record yourself explaining', 'Get feedback on communication']
    },
    {
      day: 6,
      focus: 'Company Research & HR Prep',
      tasks: ['Research company products', 'Prepare behavioral stories', 'Draft questions to ask']
    },
    {
      day: 7,
      focus: 'Final Review & Rest',
      tasks: ['Light revision of key concepts', 'Review your notes', 'Get good sleep', 'Stay calm!']
    }
  ]
}

function generateFallbackPlan(): DayPlan[] {
  return [
    {
      day: 1,
      focus: 'Communication Skills',
      tasks: ['Practice introducing yourself', 'Record and review', 'Work on clarity and pace']
    },
    {
      day: 2,
      focus: 'Problem Solving',
      tasks: ['Solve logic puzzles', 'Practice brain teasers', 'Work on structured thinking']
    },
    {
      day: 3,
      focus: 'Basic Coding',
      tasks: ['Review programming syntax', 'Practice simple programs', 'Debug existing code']
    },
    {
      day: 4,
      focus: 'Project Deep Dive',
      tasks: ['Document your projects', 'Prepare explanations', 'Identify key learnings']
    },
    {
      day: 5,
      focus: 'Mock Practice',
      tasks: ['Practice with friend/family', 'Get feedback', 'Improve weak areas']
    },
    {
      day: 6,
      focus: 'Company Research',
      tasks: ['Study company background', 'Understand their products', 'Prepare fit questions']
    },
    {
      day: 7,
      focus: 'Final Prep',
      tasks: ['Review all notes', 'Prepare questions', 'Rest and recharge']
    }
  ]
}

// Generate likely interview questions
export function generateQuestions(skills: ExtractedSkills): string[] {
  const allSkills = getAllSkills(skills)
  const isFallback = skills.other.length > 0 && 
    ['Communication', 'Problem solving', 'Basic coding', 'Projects'].every(s => 
      skills.other.includes(s)
    )

  if (isFallback) {
    return generateFallbackQuestions()
  }

  const questions: string[] = []

  // DSA questions
  if (allSkills.some(s => ['Data Structures', 'Algorithms', 'DSA'].includes(s))) {
    questions.push(
      'Explain the difference between Array and Linked List. When would you use each?',
      'How do you detect a cycle in a linked list?',
      'Explain time and space complexity. Why is Big O notation important?'
    )
  }

  // Web questions
  if (allSkills.some(s => ['React', 'Angular', 'Vue'].includes(s))) {
    questions.push(
      'Explain the Virtual DOM and how it improves performance.',
      'What are React Hooks? Explain useState and useEffect.',
      'How do you manage state in a large frontend application?'
    )
  }

  // Backend questions
  if (allSkills.some(s => ['Node.js', 'Express', 'Spring Boot'].includes(s))) {
    questions.push(
      'How do you design a RESTful API? What are the best practices?',
      'Explain middleware in Express.js.',
      'How do you handle authentication and authorization?'
    )
  }

  // Database questions
  if (allSkills.some(s => ['SQL', 'MySQL', 'PostgreSQL', 'MongoDB'].includes(s))) {
    questions.push(
      'What is database normalization? Explain 1NF, 2NF, 3NF.',
      'Difference between SQL and NoSQL databases? When to use each?',
      'How do you optimize slow database queries?'
    )
  }

  // System design questions
  if (allSkills.some(s => ['System Design', 'Microservices'].includes(s))) {
    questions.push(
      'Design a URL shortener service.',
      'How would you design a scalable notification system?',
      'Explain load balancing and its types.'
    )
  }

  // Core CS questions
  if (allSkills.some(s => ['Operating Systems', 'Computer Networks', 'DBMS'].includes(s))) {
    questions.push(
      'Explain process vs thread.',
      'What is the difference between TCP and UDP?',
      'Explain ACID properties in databases.'
    )
  }

  // Cloud/DevOps questions
  if (allSkills.some(s => ['AWS', 'Azure', 'Docker', 'Kubernetes'].includes(s))) {
    questions.push(
      'What is the difference between Docker and Kubernetes?',
      'Explain CI/CD pipeline and its benefits.',
      'How do you ensure high availability in cloud applications?'
    )
  }

  // General questions (always included)
  questions.push(
    'Tell me about yourself and your background.',
    'Describe a challenging project you worked on.',
    'Why do you want to join our company?',
    'Where do you see yourself in 5 years?'
  )

  // Return first 10 questions
  return questions.slice(0, 10)
}

function generateFallbackQuestions(): string[] {
  return [
    'Tell me about yourself.',
    'Why are you interested in this role?',
    'Describe a time when you solved a difficult problem.',
    'How do you approach learning new technologies?',
    'Tell me about a project you are proud of.',
    'How do you handle feedback and criticism?',
    'Describe a situation where you worked in a team.',
    'What are your strengths and weaknesses?',
    'Why should we hire you?',
    'Do you have any questions for us?'
  ]
}
