export type UserRole = "recruiter" | "candidate" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface SkillCategory {
  category: string; // e.g., "Programming Languages", "Frameworks", "Cloud", "DevOps", etc.
  skills: string[];
}

export interface ParsedResume {
  name: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  github: string;
  portfolio: string;
  education: Array<{
    institution: string;
    degree: string;
    fieldOfStudy: string;
    startYear: string;
    endYear: string;
    cgpa?: string;
  }>;
  experience: Array<{
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    responsibilities: string[];
  }>;
  skills: {
    raw: string[];
    categorized: SkillCategory[];
  };
  projects: Array<{
    title: string;
    description: string;
    technologies: string[];
    url?: string;
  }>;
  certifications: string[];
  languages: string[];
  publications: string[];
  achievements: string[];
  rawText: string;
}

export interface ATSScoreBreakdown {
  skillMatch: number;      // out of 100
  experienceMatch: number; // out of 100
  educationMatch: number;  // out of 100
  projectQuality: number;  // out of 100
  keywordMatch: number;    // out of 100
  formatting: number;      // out of 100
  certifications: number;  // out of 100
  githubQuality: number;   // out of 100
  linkedinPresence: number;// out of 100
  totalScore: number;      // weighted average out of 100
  explanations: {
    skillMatch: string;
    experienceMatch: string;
    educationMatch: string;
    projectQuality: string;
    keywordMatch: string;
    formatting: string;
    certifications: string;
    githubQuality: string;
    linkedinPresence: string;
  };
}

export interface JDMatchingResult {
  jobId: string;
  jobTitle: string;
  similarityScore: number; // semantic similarity
  keywordOverlap: string[];
  experienceMatchStatus: string; // "Excellent", "Good", "Partial", "Poor"
  missingSkills: string[];
  strengths: string[];
  weaknesses: string[];
  hiringRecommendation: "Hire" | "Strong Hire" | "Proceed with Caution" | "Reject";
  confidenceScore: number; // 0-100
  reasoning: string;
}

export interface DigitalTwin {
  careerSummary: string;
  strengths: string[];
  weaknesses: string[];
  learningRoadmap: string[];
  estimatedSkillLevel: string; // "Junior", "Mid", "Senior", "Lead"
  growthPotential: string;    // "High", "Medium", "Low"
  interviewRiskAnalysis: string[];
  promotionPotential: string;
}

export interface TruthfulnessAnalysis {
  confidenceScore: number; // 0-100
  skillInconsistencies: string[];
  experienceInconsistencies: string[];
  timelineGaps: string[];
  repeatedBuzzwords: string[];
  possibleExaggeration: string[];
  reasoning: string;
}

export interface ResumeImprovement {
  suggestedSummary: string;
  bulletPointRewrites: Array<{
    original: string;
    improved: string;
    reason: string;
  }>;
  atsOptimizationKeywords: string[];
  missingKeywords: string[];
  projectEnhancements: Array<{
    projectTitle: string;
    originalDesc: string;
    improvedDesc: string;
  }>;
}

export interface Candidate {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experienceYears: number;
  educationLevel: string; // "Bachelor's", "Master's", "PhD", etc.
  resumeUrl?: string;
  parsedResume?: ParsedResume;
  digitalTwin?: DigitalTwin;
  truthfulness?: TruthfulnessAnalysis;
  improvement?: ResumeImprovement;
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string; // "Full-time", "Contract", etc.
  experienceRequired: string;
  description: string;
  skillsRequired: string[];
  createdAt: string;
  status: "Open" | "Closed";
}

export interface Application {
  id: string;
  jobId: string;
  candidateId: string;
  status: "Applied" | "Screening" | "Interviewing" | "Offered" | "Rejected";
  atsScore?: ATSScoreBreakdown;
  jdMatch?: JDMatchingResult;
  appliedDate: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
}

export interface InterviewQuestion {
  id: string;
  type: "technical" | "behavioral" | "coding" | "scenario";
  question: string;
  idealAnswerCriteria: string[];
}

export interface InterviewSession {
  id: string;
  candidateId: string;
  jobId: string;
  status: "not_started" | "ongoing" | "completed";
  questions: InterviewQuestion[];
  currentQuestionIndex: number;
  answers: Array<{
    questionId: string;
    question: string;
    answer: string;
    score?: number; // 0-100
    feedback?: string;
  }>;
  overallScore?: number;
  overallFeedback?: string;
  createdAt: string;
}
