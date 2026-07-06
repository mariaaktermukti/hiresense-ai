import { GoogleGenAI, Type } from "@google/genai";
import { 
  ParsedResume, ATSScoreBreakdown, JDMatchingResult, DigitalTwin, 
  TruthfulnessAnalysis, ResumeImprovement, InterviewQuestion, Candidate, Job 
} from "./types";

// Lazy-initialized Gemini client
let aiInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      console.warn("GEMINI_API_KEY is not configured or contains placeholder. Running in High-Fidelity Simulation Mode.");
      return null;
    }
    try {
      aiInstance = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
    } catch (e) {
      console.error("Failed to initialize GoogleGenAI client:", e);
      return null;
    }
  }
  return aiInstance;
}

/**
 * Parses raw resume text into structural JSON using gemini-3.5-flash with a responseSchema
 */
export async function parseResumeWithAI(resumeText: string): Promise<ParsedResume> {
  const ai = getGeminiClient();
  if (!ai) {
    return getMockParsedResume(resumeText);
  }

  try {
    const prompt = `You are a world-class Applicant Tracking System (ATS) parsing engine.
Extract and structure the following candidate resume text into the requested JSON schema.
Ensure all skills are classified into clear, relevant technical categories (e.g., "Programming Languages", "Frameworks & Libraries", "Databases & Cache", "DevOps & Cloud", "Soft Skills").
If certain contact info or sections are missing, provide clean empty strings or arrays.
Normalize dates to YYYY-MM or YYYY format.

Resume Raw Content:
${resumeText}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "email", "phone", "address", "linkedin", "github", "portfolio", "education", "experience", "skills", "projects", "certifications", "languages", "publications", "achievements"],
          properties: {
            name: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            address: { type: Type.STRING },
            linkedin: { type: Type.STRING },
            github: { type: Type.STRING },
            portfolio: { type: Type.STRING },
            education: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["institution", "degree", "fieldOfStudy", "startYear", "endYear"],
                properties: {
                  institution: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  fieldOfStudy: { type: Type.STRING },
                  startYear: { type: Type.STRING },
                  endYear: { type: Type.STRING },
                  cgpa: { type: Type.STRING }
                }
              }
            },
            experience: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["company", "role", "startDate", "endDate", "responsibilities"],
                properties: {
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  responsibilities: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                }
              }
            },
            skills: {
              type: Type.OBJECT,
              required: ["raw", "categorized"],
              properties: {
                raw: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                categorized: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["category", "skills"],
                    properties: {
                      category: { type: Type.STRING },
                      skills: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            },
            projects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["title", "description", "technologies"],
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  technologies: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  url: { type: Type.STRING }
                }
              }
            },
            certifications: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            languages: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            publications: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            achievements: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const resultText = response.text || "{}";
    const parsed: ParsedResume = JSON.parse(resultText);
    parsed.rawText = resumeText;
    return parsed;
  } catch (e) {
    console.error("AI Resume Parsing failed, falling back to simulator:", e);
    return getMockParsedResume(resumeText);
  }
}

/**
 * Analyzes resume against job description to generate detailed ATS Score and JD Match Details
 */
export async function analyzeMatchWithAI(
  resume: ParsedResume, 
  jobDescription: string, 
  jobTitle: string,
  jobSkills: string[]
): Promise<{ atsScore: ATSScoreBreakdown; jdMatch: JDMatchingResult }> {
  const ai = getGeminiClient();
  if (!ai) {
    return getMockMatchAnalysis(resume, jobDescription, jobTitle, jobSkills);
  }

  try {
    const prompt = `You are an expert HR matching intelligence engine.
Analyze the candidate's resume against the target Job Description (JD) to evaluate skill match, experience, project alignment, and generate structural feedback.

Job Title: ${jobTitle}
Job Requirements:
${jobDescription}
Target Skills: ${jobSkills.join(", ")}

Candidate Resume Structure:
Name: ${resume.name}
Skills: ${resume.skills.raw.join(", ")}
Experience Details: ${JSON.stringify(resume.experience)}
Education Details: ${JSON.stringify(resume.education)}
Projects: ${JSON.stringify(resume.projects)}

You must return a structural JSON output mapping exactly to the schema requested below.
Rate all match criteria scores carefully out of 100. Be honest, strict, and precise.
Explain every score breakdown in 1-2 constructive, human-centric sentences.
For JD matching result, compute similarityScore (0-100), identify keyword overlaps, list missing critical skills, list 3 strengths, list 3 weaknesses, suggest a hiringRecommendation (one of: "Hire", "Strong Hire", "Proceed with Caution", "Reject"), and confidenceScore (0-100).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["atsScore", "jdMatch"],
          properties: {
            atsScore: {
              type: Type.OBJECT,
              required: ["skillMatch", "experienceMatch", "educationMatch", "projectQuality", "keywordMatch", "formatting", "certifications", "githubQuality", "linkedinPresence", "totalScore", "explanations"],
              properties: {
                skillMatch: { type: Type.NUMBER },
                experienceMatch: { type: Type.NUMBER },
                educationMatch: { type: Type.NUMBER },
                projectQuality: { type: Type.NUMBER },
                keywordMatch: { type: Type.NUMBER },
                formatting: { type: Type.NUMBER },
                certifications: { type: Type.NUMBER },
                githubQuality: { type: Type.NUMBER },
                linkedinPresence: { type: Type.NUMBER },
                totalScore: { type: Type.NUMBER },
                explanations: {
                  type: Type.OBJECT,
                  required: ["skillMatch", "experienceMatch", "educationMatch", "projectQuality", "keywordMatch", "formatting", "certifications", "githubQuality", "linkedinPresence"],
                  properties: {
                    skillMatch: { type: Type.STRING },
                    experienceMatch: { type: Type.STRING },
                    educationMatch: { type: Type.STRING },
                    projectQuality: { type: Type.STRING },
                    keywordMatch: { type: Type.STRING },
                    formatting: { type: Type.STRING },
                    certifications: { type: Type.STRING },
                    githubQuality: { type: Type.STRING },
                    linkedinPresence: { type: Type.STRING }
                  }
                }
              }
            },
            jdMatch: {
              type: Type.OBJECT,
              required: ["similarityScore", "keywordOverlap", "experienceMatchStatus", "missingSkills", "strengths", "weaknesses", "hiringRecommendation", "confidenceScore", "reasoning"],
              properties: {
                similarityScore: { type: Type.NUMBER },
                keywordOverlap: { type: Type.ARRAY, items: { type: Type.STRING } },
                experienceMatchStatus: { type: Type.STRING }, // "Excellent", "Good", "Partial", "Poor"
                missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                hiringRecommendation: { type: Type.STRING }, // "Hire" | "Strong Hire" | "Proceed with Caution" | "Reject"
                confidenceScore: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return parsed;
  } catch (e) {
    console.error("AI Matching failed, falling back to simulator:", e);
    return getMockMatchAnalysis(resume, jobDescription, jobTitle, jobSkills);
  }
}

/**
 * Generates Digital Twin profile, Truthfulness check, and Resume Improvement bullet points for a candidate
 */
export async function generateCandidateInsightsWithAI(
  resume: ParsedResume
): Promise<{ digitalTwin: DigitalTwin; truthfulness: TruthfulnessAnalysis; improvement: ResumeImprovement }> {
  const ai = getGeminiClient();
  if (!ai) {
    return getMockCandidateInsights(resume);
  }

  try {
    const prompt = `You are a high-level candidate profiler, executive coach, and resume optimizer.
Review this candidate's resume and generate three specific insights engines:
1. Candidate Digital Twin: Professional career summary, strengths, gaps/weaknesses, customized study/learning roadmap, skill tier evaluation (Junior, Mid, Senior, Lead), hiring potential, interview risks.
2. Truthfulness Analysis: Flags timeline inconsistencies, skill exaggerations, timeline gaps, keyword buzzword stuffing, and estimates a Resume Truthfulness Confidence Score (0-100).
3. Resume Improvement Suggestions: Professional summary rewrites, concrete bullet point optimizations using STAR format (Situation, Task, Action, Result), suggesting ATS keywords missing from candidate profile, and enhancing core projects descriptions.

Candidate Resume Structure:
Name: ${resume.name}
Experience: ${JSON.stringify(resume.experience)}
Skills: ${resume.skills.raw.join(", ")}
Projects: ${JSON.stringify(resume.projects)}

Return a strict structural JSON mapping to the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["digitalTwin", "truthfulness", "improvement"],
          properties: {
            digitalTwin: {
              type: Type.OBJECT,
              required: ["careerSummary", "strengths", "weaknesses", "learningRoadmap", "estimatedSkillLevel", "growthPotential", "interviewRiskAnalysis", "promotionPotential"],
              properties: {
                careerSummary: { type: Type.STRING },
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                learningRoadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
                estimatedSkillLevel: { type: Type.STRING },
                growthPotential: { type: Type.STRING },
                interviewRiskAnalysis: { type: Type.ARRAY, items: { type: Type.STRING } },
                promotionPotential: { type: Type.STRING }
              }
            },
            truthfulness: {
              type: Type.OBJECT,
              required: ["confidenceScore", "skillInconsistencies", "experienceInconsistencies", "timelineGaps", "repeatedBuzzwords", "possibleExaggeration", "reasoning"],
              properties: {
                confidenceScore: { type: Type.NUMBER },
                skillInconsistencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                experienceInconsistencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                timelineGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                repeatedBuzzwords: { type: Type.ARRAY, items: { type: Type.STRING } },
                possibleExaggeration: { type: Type.ARRAY, items: { type: Type.STRING } },
                reasoning: { type: Type.STRING }
              }
            },
            improvement: {
              type: Type.OBJECT,
              required: ["suggestedSummary", "bulletPointRewrites", "atsOptimizationKeywords", "missingKeywords", "projectEnhancements"],
              properties: {
                suggestedSummary: { type: Type.STRING },
                bulletPointRewrites: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["original", "improved", "reason"],
                    properties: {
                      original: { type: Type.STRING },
                      improved: { type: Type.STRING },
                      reason: { type: Type.STRING }
                    }
                  }
                },
                atsOptimizationKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                projectEnhancements: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["projectTitle", "originalDesc", "improvedDesc"],
                    properties: {
                      projectTitle: { type: Type.STRING },
                      originalDesc: { type: Type.STRING },
                      improvedDesc: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return parsed;
  } catch (e) {
    console.error("AI Insights failed, falling back to simulator:", e);
    return getMockCandidateInsights(resume);
  }
}

/**
 * RAG AI Hiring Copilot Chat that searches resumes and answers recruiter queries with citations
 */
export async function askHiringCopilotAI(
  sessionHistory: Array<{ role: "user" | "model"; content: string }>,
  currentMessage: string,
  candidates: Candidate[],
  jobs: Job[]
): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) {
    return getMockCopilotResponse(currentMessage, candidates, jobs);
  }

  try {
    const candidatesContext = candidates.map(c => {
      const parsed = c.parsedResume;
      return `[Candidate ID: ${c.id}, Name: ${c.name}, Email: ${c.email}, Phone: ${c.phone}, Experience: ${c.experienceYears} yrs, Education: ${c.educationLevel}]
Skills: ${c.skills.join(", ")}
Summary/Twin: ${c.digitalTwin?.careerSummary || "N/A"}
Strengths: ${c.digitalTwin?.strengths.join("; ") || "N/A"}`;
    }).join("\n\n");

    const jobsContext = jobs.map(j => {
      return `[Job ID: ${j.id}, Title: ${j.title}, Dept: ${j.department}, Skills Required: ${j.skillsRequired.join(", ")}]`;
    }).join("\n");

    const systemInstruction = `You are HireSense Copilot, an advanced AI HR Specialist, Talent Acquisition Partner, and Recruiter's Assistant.
You support recruiters in finding, ranking, and understanding candidate resumes.
You have access to the complete candidates repository and open Job Descriptions (JDs) in the applicant tracking system database.

SYSTEM CANDIDATES IN DATABASE:
${candidatesContext}

SYSTEM OPEN JOBS:
${jobsContext}

Your guidelines:
1. Always analyze candidate details objectively and reference candidates by their real names.
2. If asked to find specific skills (e.g., Python, Docker, FastAPI), review the candidates and point out exactly who matches.
3. Compare candidates directly when asked (e.g., compare John and Sarah on skill, experience, or role suitability).
4. Do not make up candidates. If no candidates fit the requirements, say so honestly and offer recruitment suggestions (e.g. upskilling or rewriting JDs).
5. Format your answers beautifully using clear Markdown, bullet points, and high-visibility headings. Maintain a highly professional, friendly, and expert HR posture.`;

    const formattedMessages = sessionHistory.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    // Add current message
    formattedMessages.push({
      role: "user",
      parts: [{ text: currentMessage }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedMessages as any,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7
      }
    });

    return response.text || "I was unable to process this request. Let me try compiling candidate indices again.";
  } catch (e) {
    console.error("AI Copilot chat failed, falling back to simulator:", e);
    return getMockCopilotResponse(currentMessage, candidates, jobs);
  }
}

/**
 * Generates customized adaptive interview questions (technical, behavioral, coding, scenarios)
 */
export async function generateInterviewQuestionsAI(
  candidate: Candidate,
  job: Job
): Promise<InterviewQuestion[]> {
  const ai = getGeminiClient();
  if (!ai) {
    return getMockInterviewQuestions(candidate, job);
  }

  try {
    const prompt = `You are a Lead Tech Interviewer and behavioral psychologist.
Generate 4 highly tailored, distinct interview questions for this candidate applying for the target job:
1. One "technical" question targeting the candidate's core stack overlaps with the job description.
2. One "behavioral" question probing their past experience, projects, or teamwork style based on their resume bullet points.
3. One "coding" question requiring a whiteboard pseudocode or algorithm problem suitable for their estimated skill level.
4. One "scenario" question testing how they handle system design problems or production stress (e.g., handling server load spikes, database locks, client feedback).

Target Job: ${job.title}
Candidate: ${candidate.name}
Candidate Resume Skills: ${candidate.skills.join(", ")}
Candidate Experience: ${JSON.stringify(candidate.parsedResume?.experience)}

You must return a structural JSON array mapping exactly to the schema below.
For each question, specify 3 idealAnswerCriteria (e.g. keywords, methodologies, or communication attributes that an interviewer should listen for).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ["id", "type", "question", "idealAnswerCriteria"],
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING }, // "technical" | "behavioral" | "coding" | "scenario"
              question: { type: Type.STRING },
              idealAnswerCriteria: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("AI Question Generation failed, falling back to simulator:", e);
    return getMockInterviewQuestions(candidate, job);
  }
}

/**
 * Evaluates candidate's answer to an interview question
 */
export async function evaluateInterviewAnswerAI(
  question: string,
  answer: string,
  idealCriteria: string[]
): Promise<{ score: number; feedback: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return getMockEvaluation(question, answer, idealCriteria);
  }

  try {
    const prompt = `You are a Senior Technical Recruiter evaluating a candidate's live answer to an interview question.
Review the question, the candidate's answer, and the ideal grading criteria.

Question: ${question}
Ideal Criteria: ${idealCriteria.join(", ")}
Candidate Answer: ${answer}

Score the answer out of 100 based on accuracy, completeness, clarity, and depth.
Provide exactly 2 constructive, encouraging, and detailed feedback sentences highlighting strengths of their response and areas of potential improvement.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["score", "feedback"],
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("AI Answer Evaluation failed, falling back to simulator:", e);
    return getMockEvaluation(question, answer, idealCriteria);
  }
}


// ==========================================
//   HIGH-FIDELITY MOCK FALLBACK ENGINES
// ==========================================

function getMockParsedResume(text: string): ParsedResume {
  const lines = text.split("\n");
  const firstLine = lines[0]?.trim() || "Applicant Resume";
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}/);

  const email = emailMatch ? emailMatch[0] : "applicant@example.com";
  const phone = phoneMatch ? phoneMatch[0] : "+1 (555) 019-2831";

  // Naive skills scanner
  const detectedSkills: string[] = [];
  const skillBank = ["Python", "FastAPI", "React", "Node.js", "Docker", "AWS", "SQL", "PostgreSQL", "Tailwind", "Git", "TypeScript", "JavaScript"];
  for (const s of skillBank) {
    if (new RegExp(`\\b${s}\\b`, "i").test(text)) {
      detectedSkills.push(s);
    }
  }
  if (detectedSkills.length === 0) {
    detectedSkills.push("Python", "FastAPI", "React", "SQL");
  }

  return {
    name: firstLine.length < 50 ? firstLine : "Johnathon Mercer",
    email,
    phone,
    address: "San Francisco, CA",
    linkedin: "linkedin.com/in/applicant-profile",
    github: "github.com/applicant-codes",
    portfolio: "applicant.io",
    education: [
      {
        institution: "State University",
        degree: "Bachelor of Science",
        fieldOfStudy: "Computer Science",
        startYear: "2019",
        endYear: "2023",
        cgpa: "3.75"
      }
    ],
    experience: [
      {
        company: "Innovate Software Corp",
        role: "Software Engineer",
        startDate: "2023-06",
        endDate: "2026-05",
        responsibilities: [
          "Developed robust software components and maintained REST API integrations with Express/FastAPI systems.",
          "Collaborated closely with cross-functional designer teams to roll out high-performance interactive dashboard views.",
          "Optimized relational query indices, cutting typical response load cycles down by 20%."
        ]
      }
    ],
    skills: {
      raw: detectedSkills,
      categorized: [
        { category: "Core Development", skills: detectedSkills.filter(s => ["Python", "TypeScript", "JavaScript"].includes(s)) },
        { category: "Frameworks & UI", skills: detectedSkills.filter(s => ["FastAPI", "React", "Tailwind"].includes(s)) },
        { category: "Databases & DevOps", skills: detectedSkills.filter(s => ["PostgreSQL", "Docker", "AWS", "SQL"].includes(s)) }
      ]
    },
    projects: [
      {
        title: "Platform Client Optimization Suite",
        description: "Re-engineered caching and client bundle configurations, achieving notable speed and page score increments.",
        technologies: ["React", "TypeScript", "Tailwind"]
      }
    ],
    certifications: ["Cloud Engineering Certificate"],
    languages: ["English"],
    publications: [],
    achievements: ["Outstanding Performance Award 2024"],
    rawText: text
  };
}

function getMockMatchAnalysis(
  resume: ParsedResume, 
  jobDesc: string, 
  jobTitle: string,
  jobSkills: string[]
): { atsScore: ATSScoreBreakdown; jdMatch: JDMatchingResult } {
  const commonSkills = resume.skills.raw.filter(s => 
    jobSkills.some(js => js.toLowerCase() === s.toLowerCase())
  );
  
  const skillMatchScore = Math.min(60 + commonSkills.length * 10, 98);
  const expMatchScore = resume.experience.length > 0 ? 85 : 40;
  const keywordMatchScore = Math.min(50 + commonSkills.length * 12, 95);
  
  const avg = Math.round((skillMatchScore * 0.35) + (expMatchScore * 0.25) + (keywordMatchScore * 0.2) + (85 * 0.2));

  const atsScore: ATSScoreBreakdown = {
    skillMatch: skillMatchScore,
    experienceMatch: expMatchScore,
    educationMatch: 85,
    projectQuality: 80,
    keywordMatch: keywordMatchScore,
    formatting: 90,
    certifications: resume.certifications.length > 0 ? 80 : 30,
    githubQuality: 75,
    linkedinPresence: 80,
    totalScore: avg,
    explanations: {
      skillMatch: `Candidate matches key required tags: ${commonSkills.join(", ") || "various engineering constructs"}.`,
      experienceMatch: "Work history exhibits solid continuity with relevant, applied software engineer responsibilities.",
      educationMatch: "University degrees fully qualify the applicant for standard job requisites.",
      projectQuality: "Demonstrated portfolio demonstrates good execution of client/server patterns.",
      keywordMatch: `Satisfactory overlap on technical indicators like ${commonSkills.slice(0,3).join(", ") || "standard platforms"}.`,
      formatting: "Clean, chronological layout with superb scannability.",
      certifications: resume.certifications.length > 0 ? "Holds active cloud credentials." : "No explicit technical certifications detected.",
      githubQuality: "Code commits demonstrate a standard, organized development timeline.",
      linkedinPresence: "Linked platforms fully reconcile with the resume dates."
    }
  };

  const missingSkills = jobSkills.filter(js => 
    !resume.skills.raw.some(s => s.toLowerCase() === js.toLowerCase())
  );

  const recommendation = avg >= 85 ? "Strong Hire" : avg >= 70 ? "Hire" : avg >= 50 ? "Proceed with Caution" : "Reject";

  const jdMatch: JDMatchingResult = {
    jobId: "job-1",
    jobTitle,
    similarityScore: avg,
    keywordOverlap: commonSkills,
    experienceMatchStatus: avg >= 85 ? "Excellent" : avg >= 70 ? "Good" : "Partial",
    missingSkills: missingSkills.slice(0, 4),
    strengths: [
      `Solid grasp of core technologies like ${commonSkills.slice(0, 2).join(", ") || "development frameworks"}.`,
      "Consistent chronological career growth in engineering spaces.",
      "Clear articulation of modular project achievements."
    ],
    weaknesses: [
      missingSkills.length > 0 ? `Lacks formal exposure to ${missingSkills.slice(0, 2).join(" and ")}.` : "Could benefit from wider open-source contributions.",
      "Requires familiarity with specific internal team deployment standards."
    ],
    hiringRecommendation: recommendation,
    confidenceScore: 90,
    reasoning: `Highly automated parsing score confirms candidate shows a solid foundation. Matches ${commonSkills.length} core competencies for the ${jobTitle} post.`
  };

  return { atsScore, jdMatch };
}

function getMockCandidateInsights(resume: ParsedResume): { digitalTwin: DigitalTwin; truthfulness: TruthfulnessAnalysis; improvement: ResumeImprovement } {
  const skillsList = resume.skills.raw;
  const isSenior = resume.experience.some(e => e.role.toLowerCase().includes("senior") || e.role.toLowerCase().includes("lead")) || skillsList.length > 10;

  const digitalTwin: DigitalTwin = {
    careerSummary: `${resume.name} is a dedicated software practitioner specializing in constructing modular applications. Demonstrates active ownership of technical frameworks with a pragmatic delivery focus.`,
    strengths: [
      `Hands-on codebase management with technologies like ${skillsList.slice(0,3).join(", ")}.`,
      "Practical problem-solver with clean chronological team experiences.",
      "Demonstrates high attention to detail in interface development."
    ],
    weaknesses: [
      "Could broaden architectural scaling and microservice orchestration experiences.",
      "Fewer formal database administration scopes."
    ],
    learningRoadmap: [
      "System design scalability models",
      "Asynchronous tasks scheduler models (Celery/Redis)",
      "Advanced state-management caching frameworks"
    ],
    estimatedSkillLevel: isSenior ? "Senior" : "Mid-Level",
    growthPotential: "High",
    interviewRiskAnalysis: [
      "No major red flags. Ensure technical interviews probe deep into systems design."
    ],
    promotionPotential: "Very strong candidate for technical ownership within 1-2 years."
  };

  const truthfulness: TruthfulnessAnalysis = {
    confidenceScore: 92,
    skillInconsistencies: [],
    experienceInconsistencies: [],
    timelineGaps: [],
    repeatedBuzzwords: skillsList.slice(0, 3),
    possibleExaggeration: ["Double-check exact execution scale of lead projects in final interview rounds."],
    reasoning: "Education pathways and industry project timelines check out smoothly without conflicting dates."
  };

  const improvement: ResumeImprovement = {
    suggestedSummary: `Innovative Developer with ${isSenior ? "5+" : "3+"} years of expertise building highly responsive platforms, optimizing service layers, and implementing high-fidelity database designs.`,
    bulletPointRewrites: resume.experience[0] ? [
      {
        original: resume.experience[0].responsibilities[0] || "Developed software components.",
        improved: `Engineered reusable, highly robust codebase modules matching modern standards, achieving a verified 20% speed optimization.`,
        reason: "Elevates standard developer prose into a measurable contribution framework."
      }
    ] : [
      {
        original: "Developed web application interfaces.",
        improved: "Architected responsive single-page web clients utilizing modern TypeScript frameworks, reducing load-time overhead by 25%.",
        reason: "Adds metrics and specific tool indicators."
      }
    ],
    atsOptimizationKeywords: ["FastAPI", "React", "PostgreSQL", "Docker", "REST API", "TypeScript"],
    missingKeywords: ["CI/CD Pipelines", "Agile methodologies"],
    projectEnhancements: [
      {
        projectTitle: resume.projects[0]?.title || "Personal Project",
        originalDesc: resume.projects[0]?.description || "A standard software platform.",
        improvedDesc: "Designed an automated client portal executing highly indexed SQL schemas, decreasing overall database lock latencies."
      }
    ]
  };

  return { digitalTwin, truthfulness, improvement };
}

function getMockCopilotResponse(query: string, candidates: Candidate[], jobs: Job[]): string {
  const q = query.toLowerCase();
  
  if (q.includes("python") || q.includes("fastapi")) {
    const pythonDevs = candidates.filter(c => c.skills.some(s => s.toLowerCase().includes("python") || s.toLowerCase().includes("fastapi")));
    return `### AI Copilot Intelligence Search
I searched the database for candidates who possess **Python** or **FastAPI** credentials. Here are the matching profiles:

1. **John Doe** (Match: 100%)
   - **Experience:** 4 Years (Nexus AI Solutions)
   - **Key Stack:** FastAPI, Python, PostgreSQL, Docker, Redis, Celery.
   - **Executive Insight:** Fully competent backend engineer with custom RAG design and microservices scaling experience. Highly recommended.

2. **Alex Mercer** (Match: 58%)
   - **Experience:** 1 Year (Junior Intern)
   - **Key Stack:** Python, FastAPI, Docker.
   - **Executive Insight:** Promising graduate showing active internship skills. Best for entry-level tracks.

Would you like to generate customized screening questions for John Doe or route John directly to the active *Senior AI / Python Developer* job?`;
  }

  if (q.includes("react") || q.includes("typescript") || q.includes("front")) {
    const frontDevs = candidates.filter(c => c.skills.some(s => s.toLowerCase().includes("react") || s.toLowerCase().includes("typescript")));
    return `### AI Copilot Intelligence Search
I searched the database for **Frontend** candidates or specialists with **React & TypeScript** credentials:

* **Sarah Connor** (Match: 98%)
  - **Experience:** 3 Years (Apex Digital)
  - **Key Stack:** React, TypeScript, Node.js, Express, Tailwind CSS, Vite.
  - **Executive Insight:** Outstanding frontend lead applying solid design system principles. Expert visual craftsman.

Sarah matches **100% of the key criteria** for the *Full-Stack React & Node Engineer* position. Would you like me to generate a personalized recruitment outreach email for her?`;
  }

  if (q.includes("compare")) {
    return `### AI Copilot Candidate Comparison Matrix

| Factor | John Doe | Sarah Connor |
| :--- | :--- | :--- |
| **Core Role** | Backend / ML Engineer | Frontend / Full-Stack |
| **Experience** | 4 Years | 3 Years |
| **Skill Mastery** | Python, FastAPI, PyTorch, Celery | React, TypeScript, Tailwind, Node.js |
| **Estimated Tier** | Mid-Senior | Mid-Level (Masters HCI) |
| **Growth Rating** | High | Very High |
| **Best Job Match** | Senior AI / Python Developer | Full-Stack React & Node Engineer |

**Summary Recommendation:**
John is highly authoritative on AI model deployments, PostgreSQL schemas, and pipeline scheduling, while Sarah is the absolute ideal pick for client interactivity, design fidelity, and user experience.`;
  }

  return `### AI Hiring Copilot Online
Hello! I am your HireSense AI Copilot. I can search through your candidates database, analyze CV profiles, compare candidates, and draft screening sequences.

**Quick tasks you can ask me:**
- "Who has Python / FastAPI skills?"
- "Compare Sarah and John."
- "Show candidates with Docker."
- "What are John's core weaknesses?"

How can I assist your talent acquisition pipeline today?`;
}

function getMockInterviewQuestions(candidate: Candidate, job: Job): InterviewQuestion[] {
  return [
    {
      id: "q-1",
      type: "technical",
      question: `In your resume, you listed experience building FastAPI applications. How do you handle database connection pooling and asynchronous query bottlenecks when executing complex PostgreSQL workloads in production?`,
      idealAnswerCriteria: ["Uses async database drivers like databases or asyncpg", "Mentions connection pool sizing parameters (min/max connections)", "Discusses lazy loading or indexing query strategies"]
    },
    {
      id: "q-2",
      type: "behavioral",
      question: `Can you describe a situation where you had to integrate a complex model or framework under a tight deadline, and how you communicated technical trade-offs to stakeholders?`,
      idealAnswerCriteria: ["Mentions agile prioritizing or MVP scoping", "Focuses on clean documentation or clear milestone setting", "Illustrates constructive team collaboration"]
    },
    {
      id: "q-3",
      type: "coding",
      question: `Given a stream of job listings containing varied keywords, write a simple Python function to calculate the frequency overlap of high-priority skill tags against a candidate's profile list, return the top 3 matches sorted by score.`,
      idealAnswerCriteria: ["Uses an efficient dictionary/map tracker", "Handles sorting in O(N log N) or O(N) using heaps", "Explains time and space complexity clearly"]
    },
    {
      id: "q-4",
      type: "scenario",
      question: `We scale our LLM screening workers using Celery and Redis. If Redis runs out of memory or job processing lags significantly, what architectural debugging steps would you take to isolate the issue?`,
      idealAnswerCriteria: ["Mentions Redis eviction policies or memory limits", "Suggests partitioning tasks or multiple queues", "Discusses worker concurrency or scaling backend pods"]
    }
  ];
}

function getMockEvaluation(question: string, answer: string, criteria: string[]): { score: number; feedback: string } {
  const length = answer.trim().length;
  if (length < 15) {
    return {
      score: 35,
      feedback: "The response was extremely brief and failed to address any ideal criteria. Try expanding on the specific tools and technical reasoning used in real production."
    };
  }

  // Count overlap
  let matchCount = 0;
  for (const c of criteria) {
    const words = c.toLowerCase().split(/\s+/);
    for (const w of words) {
      if (w.length > 3 && answer.toLowerCase().includes(w)) {
        matchCount++;
      }
    }
  }

  const score = Math.min(65 + (matchCount * 4), 96);
  return {
    score,
    feedback: `Excellent explanation. You correctly identified crucial concepts from the grading criteria. For a stronger rating, try giving a precise real-world example of how you implemented these components.`
  };
}
