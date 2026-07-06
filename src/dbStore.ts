import fs from "fs";
import path from "path";
import { 
  User, Candidate, Job, Application, AuditLog, ChatSession, InterviewSession 
} from "./types";

const DB_FILE = path.join(process.cwd(), "db.json");

export interface DatabaseSchema {
  users: User[];
  candidates: Candidate[];
  jobs: Job[];
  applications: Application[];
  auditLogs: AuditLog[];
  chatSessions: ChatSession[];
  interviewSessions: InterviewSession[];
}

const INITIAL_USERS: User[] = [
  {
    id: "usr-recruiter-1",
    email: "recruiter@hiresense.ai",
    name: "Eleanor Vance",
    role: "recruiter",
    createdAt: "2026-06-01T10:00:00Z"
  },
  {
    id: "usr-candidate-1",
    email: "john.doe@gmail.com",
    name: "John Doe",
    role: "candidate",
    createdAt: "2026-06-10T11:00:00Z"
  },
  {
    id: "usr-candidate-2",
    email: "sarah.connor@outlook.com",
    name: "Sarah Connor",
    role: "candidate",
    createdAt: "2026-06-12T09:30:00Z"
  },
  {
    id: "usr-candidate-3",
    email: "alex.mercer@gmail.com",
    name: "Alex Mercer",
    role: "candidate",
    createdAt: "2026-06-14T14:15:00Z"
  }
];

const INITIAL_JOBS: Job[] = [
  {
    id: "job-1",
    title: "Senior AI / Python Developer",
    department: "Engineering",
    location: "San Francisco, CA (Hybrid)",
    type: "Full-time",
    experienceRequired: "3+ years",
    description: "We are seeking a Senior AI / Python Developer to lead the integration of large language models, build robust backend services using FastAPI and PostgreSQL, and optimize search retrieval workflows. Responsibilities include designing clean REST APIs, implementing RAG solutions, scaling background worker tasks using Celery/Redis, and working closely with frontend teams to construct high-performance AI features.",
    skillsRequired: ["Python", "FastAPI", "PostgreSQL", "Redis", "Celery", "Docker", "HuggingFace", "Vector Databases", "LLM Integration"],
    createdAt: "2026-06-05T09:00:00Z",
    status: "Open"
  },
  {
    id: "job-2",
    title: "Full-Stack React & Node Engineer",
    department: "Engineering",
    location: "Remote (USA / Canada)",
    type: "Full-time",
    experienceRequired: "2+ years",
    description: "Looking for a versatile Full-Stack Engineer with deep experience in React, TypeScript, Node.js, and modern CSS frameworks like Tailwind. You will own client-side workflows, responsive analytics dashboards, interactive tools, and develop server-side proxies, API endpoints, and web sockets. Emphasis on writing modular, self-healing, type-safe code that delivers exceptional user experiences.",
    skillsRequired: ["React", "TypeScript", "Node.js", "Express", "Vite", "Tailwind CSS", "Motion", "REST APIs", "Git"],
    createdAt: "2026-06-08T10:30:00Z",
    status: "Open"
  }
];

const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: "cand-1",
    userId: "usr-candidate-1",
    name: "John Doe",
    email: "john.doe@gmail.com",
    phone: "+1 (555) 123-4567",
    skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "PyTorch", "Redis", "Celery", "AWS", "Git"],
    experienceYears: 4,
    educationLevel: "Bachelor's",
    createdAt: "2026-06-10T11:05:00Z",
    parsedResume: {
      name: "John Doe",
      email: "john.doe@gmail.com",
      phone: "+1 (555) 123-4567",
      address: "San Francisco, CA",
      linkedin: "linkedin.com/in/johndoedev",
      github: "github.com/johndoe-codes",
      portfolio: "johndoe.dev",
      education: [
        {
          institution: "University of California, Berkeley",
          degree: "Bachelor of Science",
          fieldOfStudy: "Computer Science",
          startYear: "2018",
          endYear: "2022",
          cgpa: "3.82"
        }
      ],
      experience: [
        {
          company: "Nexus AI Solutions",
          role: "Software Engineer - Backend & ML",
          startDate: "2022-07",
          endDate: "2026-06",
          responsibilities: [
            "Architected high-throughput microservices using FastAPI and PostgreSQL, serving over 500,000 daily active users.",
            "Integrated HuggingFace models for text-classification and built conversational pipelines processing complex corporate documents.",
            "Containerized core application components using Docker and managed CI/CD pipelines via GitHub Actions.",
            "Designed and optimized redis caching layers, decreasing heavy DB querying latencies by over 45%."
          ]
        }
      ],
      skills: {
        raw: ["Python", "FastAPI", "PostgreSQL", "Docker", "PyTorch", "Redis", "Celery", "AWS", "Git", "Scikit-Learn", "Numpy", "Pandas"],
        categorized: [
          { category: "Programming Languages", skills: ["Python", "SQL"] },
          { category: "Frameworks & Libraries", skills: ["FastAPI", "PyTorch", "Scikit-Learn", "Numpy", "Pandas"] },
          { category: "Databases & Cache", skills: ["PostgreSQL", "Redis"] },
          { category: "DevOps & Cloud", skills: ["Docker", "AWS", "GitHub Actions"] }
        ]
      },
      projects: [
        {
          title: "SemanticDoc RAG Engine",
          description: "An advanced Retrieval-Augmented Generation chatbot allowing internal managers to query massive repositories of technical PDFs and legal files with millisecond latency.",
          technologies: ["Python", "FastAPI", "Qdrant", "SentenceTransformers", "Docker"]
        }
      ],
      certifications: ["AWS Certified Solutions Architect", "TensorFlow Developer Certificate"],
      languages: ["English", "Spanish"],
      publications: ["An Empirical Approach to RAG Optimization (AI Journal, 2025)"],
      achievements: ["Winner of Nexus Innovation Hackathon 2024", "Graduated with High Honors"],
      rawText: "JOHN DOE... Senior Backend & ML Engineer... Nexus AI Solutions..."
    },
    digitalTwin: {
      careerSummary: "Highly skilled Backend & ML Engineer with 4 years of hands-on experience building robust microservices with FastAPI, custom NLP/RAG architectures, and scalable background job queues. Well-versed in containerization, caching, and cloud deployments.",
      strengths: ["Exceptional technical stack matching job description", "Solid system design and microservice building blocks", "Proven vector databases and NLP knowledge"],
      weaknesses: ["Fewer years of frontend experiences", "Could expand cloud orchestration (Kubernetes) skills"],
      learningRoadmap: ["React 19 / Next.js for full-stack versatility", "Kubernetes cluster administration", "Advanced prompt engineering and agentic workflows"],
      estimatedSkillLevel: "Mid-Senior",
      growthPotential: "High",
      interviewRiskAnalysis: ["Low risk. Candidate demonstrates stellar foundational knowledge of Python, asynchronous scheduling, and API optimization."],
      promotionPotential: "Very strong candidate for a tech lead route within 1-2 years due to solid architecture communication style."
    },
    truthfulness: {
      confidenceScore: 92,
      skillInconsistencies: [],
      experienceInconsistencies: [],
      timelineGaps: [],
      repeatedBuzzwords: ["FastAPI", "RAG", "Scale"],
      possibleExaggeration: ["Double-check nexus API call load volume during technical rounds."],
      reasoning: "The resume content matches public open-source project timelines, Github linkages look healthy and authentic, and education matches work-history progression."
    },
    improvement: {
      suggestedSummary: "Strategic Backend & ML Engineer with 4+ years of experience leading high-performance service designs, custom NLP architectures, and data orchestration systems.",
      bulletPointRewrites: [
        {
          original: "Architected microservices using FastAPI and PostgreSQL.",
          improved: "Architected robust, asynchronous backend microservices utilizing FastAPI and PostgreSQL, supporting 500k+ daily users with 99.9% uptime.",
          reason: "Quantifies the scale of impact and highlights service reliability."
        }
      ],
      atsOptimizationKeywords: ["FastAPI", "Celery", "PostgreSQL", "Docker", "RAG", "Qdrant", "Redis"],
      missingKeywords: ["Celery", "Vector Databases", "HuggingFace"],
      projectEnhancements: [
        {
          projectTitle: "SemanticDoc RAG Engine",
          originalDesc: "An advanced Retrieval-Augmented Generation chatbot allowing internal managers to query massive repositories.",
          improvedDesc: "Designed and scaled a multi-tenant PDF RAG pipeline leveraging Qdrant Vector Search and SentenceTransformers, improving internal retrieval accuracy by 32%."
        }
      ]
    }
  },
  {
    id: "cand-2",
    userId: "usr-candidate-2",
    name: "Sarah Connor",
    email: "sarah.connor@outlook.com",
    phone: "+1 (555) 987-6543",
    skills: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "Redux", "Docker", "Vite", "Jest"],
    experienceYears: 3,
    educationLevel: "Master's",
    createdAt: "2026-06-12T09:35:00Z",
    parsedResume: {
      name: "Sarah Connor",
      email: "sarah.connor@outlook.com",
      phone: "+1 (555) 987-6543",
      address: "Seattle, WA",
      linkedin: "linkedin.com/in/sarahconnor-ui",
      github: "github.com/sarahconnor-codes",
      portfolio: "sarahcodes.io",
      education: [
        {
          institution: "University of Washington",
          degree: "Master of Science",
          fieldOfStudy: "Human-Computer Interaction",
          startYear: "2019",
          endYear: "2021",
          cgpa: "3.90"
        }
      ],
      experience: [
        {
          company: "Apex Digital",
          role: "Frontend Engineer II",
          startDate: "2021-09",
          endDate: "2026-06",
          responsibilities: [
            "Crafted beautiful, interactive interfaces in React 18, TypeScript, and Tailwind CSS, increasing page load speed by 35%.",
            "Maintained unified Design Systems across multiple SaaS suites, ensuring absolute accessibility compliance (WCAG AA).",
            "Coordinated state-management refactors converting legacy systems into clean, memoized React Context patterns."
          ]
        }
      ],
      skills: {
        raw: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "Redux", "Docker", "Vite", "Jest", "Git", "Framer Motion"],
        categorized: [
          { category: "Programming Languages", skills: ["TypeScript", "JavaScript"] },
          { category: "Frameworks & Libraries", skills: ["React", "Express", "Redux", "Framer Motion", "Jest"] },
          { category: "DevOps & Tools", skills: ["Docker", "Vite", "Git"] },
          { category: "Styling & UI", skills: ["Tailwind CSS", "CSS3", "HTML5"] }
        ]
      },
      projects: [
        {
          title: "SaaS Analytics Dashboard",
          description: "An elegant bento-grid analytics visualizer incorporating interactive Recharts components, drag-and-drop tiles, and real-time custom web socket feeds.",
          technologies: ["React", "TypeScript", "Tailwind CSS", "Recharts"]
        }
      ],
      certifications: ["Professional Scrum Master I", "Responsive Web Design Certification"],
      languages: ["English"],
      publications: [],
      achievements: ["Keynote speaker at regional UI/UX Meetup 2024"],
      rawText: "SARAH CONNOR... Frontend Engineer Apex Digital... Masters in HCI..."
    },
    digitalTwin: {
      careerSummary: "Highly responsive Frontend and Full-Stack Engineer specializing in constructing immersive UI designs, managing client state structures, and implementing modern React styles.",
      strengths: ["Strong structural UI design capability", "Deep TypeScript type configurations", "Aesthetic layout execution with Tailwind and motion tools"],
      weaknesses: ["Fewer backend architecture years (Node only, no deep Python/PostgreSQL)"],
      learningRoadmap: ["Advanced Node.js API frameworks (FastAPI or NestJS)", "Complex relational database architectures", "AI agent interface paradigms"],
      estimatedSkillLevel: "Mid-Level",
      growthPotential: "Very High",
      interviewRiskAnalysis: ["Minimal risks. Excellent communication skills and solid HCI foundation."],
      promotionPotential: "High trajectory for Senior/UX Lead roles."
    },
    truthfulness: {
      confidenceScore: 95,
      skillInconsistencies: [],
      experienceInconsistencies: [],
      timelineGaps: [],
      repeatedBuzzwords: ["Responsive", "Aesthetic", "TypeScript"],
      possibleExaggeration: [],
      reasoning: "Authentic project links and highly detailed academic references check out perfectly."
    },
    improvement: {
      suggestedSummary: "User-centric Frontend & Full-Stack developer with a Master's in HCI and 3+ years of creating pixel-perfect, highly accessible React platforms.",
      bulletPointRewrites: [
        {
          original: "Crafted interfaces in React and Tailwind CSS.",
          improved: "Engineered responsive client platforms using React, TypeScript, and Tailwind CSS, improving overall loading times by 35% and guaranteeing WCAG accessibility.",
          reason: "Emphasizes accessibility standards and quantified speed results."
        }
      ],
      atsOptimizationKeywords: ["React", "TypeScript", "Tailwind CSS", "Vite", "Node.js", "Express", "Motion"],
      missingKeywords: ["Express", "Vite"],
      projectEnhancements: [
        {
          projectTitle: "SaaS Analytics Dashboard",
          originalDesc: "An elegant bento-grid analytics visualizer incorporating Recharts.",
          improvedDesc: "Designed an interactive dashboard displaying complex business metrics, scaling it to render 10,000 live data events using optimized memoization."
        }
      ]
    }
  },
  {
    id: "cand-3",
    userId: "usr-candidate-3",
    name: "Alex Mercer",
    email: "alex.mercer@gmail.com",
    phone: "+1 (555) 777-8888",
    skills: ["Python", "FastAPI", "React", "Docker", "Machine Learning", "Git"],
    experienceYears: 1,
    educationLevel: "Bachelor's",
    createdAt: "2026-06-14T14:15:00Z",
    parsedResume: {
      name: "Alex Mercer",
      email: "alex.mercer@gmail.com",
      phone: "+1 (555) 777-8888",
      address: "Boston, MA",
      linkedin: "linkedin.com/in/alexmercer",
      github: "github.com/alexmercer-dev",
      portfolio: "",
      education: [
        {
          institution: "Boston University",
          degree: "Bachelor of Science",
          fieldOfStudy: "Computer Science",
          startYear: "2021",
          endYear: "2025",
          cgpa: "3.45"
        }
      ],
      experience: [
        {
          company: "Innova Tech",
          role: "Junior AI/Backend Intern",
          startDate: "2024-05",
          endDate: "2025-05",
          responsibilities: [
            "Assisted in maintaining FastAPI service endpoints.",
            "Wrote simple Python parsers and scraping models.",
            "Learned and deployed micro-components inside Docker environments."
          ]
        }
      ],
      skills: {
        raw: ["Python", "FastAPI", "React", "Docker", "Machine Learning", "Git", "C++", "SQL"],
        categorized: [
          { category: "Programming Languages", skills: ["Python", "C++", "SQL"] },
          { category: "Frameworks & Libraries", skills: ["FastAPI", "React"] },
          { category: "Tools", skills: ["Docker", "Git"] }
        ]
      },
      projects: [
        {
          title: "Personal Library Manager",
          description: "Simple server application managing book tracking with Python and sqlite.",
          technologies: ["Python", "SQLite"]
        }
      ],
      certifications: [],
      languages: ["English"],
      publications: [],
      achievements: [],
      rawText: "ALEX MERCER... Junior Developer... Boston University Graduate 2025..."
    },
    digitalTwin: {
      careerSummary: "Enthusiastic Junior Backend / AI Developer. Recent Computer Science graduate with internship experience setting up FastAPI nodes and working with Docker container packages.",
      strengths: ["Strong willingness to learn", "Up-to-date academic skills in algorithms"],
      weaknesses: ["Short professional career", "No production experience scaling applications or caching"],
      learningRoadmap: ["Advanced relational structures (PostgreSQL optimization)", "Complex asynchronous systems (Celery / Redis)", "Modern cloud structures (AWS, CI/CD)"],
      estimatedSkillLevel: "Junior",
      growthPotential: "Very High",
      interviewRiskAnalysis: ["High risk for Senior roles due to lack of autonomous architectural planning. Perfect fit for Associate or Junior Developer positions."],
      promotionPotential: "Strong potential to scale up with a supportive mentor."
    },
    truthfulness: {
      confidenceScore: 88,
      skillInconsistencies: [],
      experienceInconsistencies: ["Claims deep Machine Learning expertise, but work history only shows minor internship script maintenance."],
      timelineGaps: [],
      repeatedBuzzwords: ["FastAPI", "Machine Learning"],
      possibleExaggeration: ["Verify extent of machine learning modeling vs simple data ingestion scripting."],
      reasoning: "Resume claims complex skills that are not fully illustrated by actual industry projects."
    },
    improvement: {
      suggestedSummary: "Detail-oriented Software Engineering graduate with internship experience constructing RESTful web APIs and Docker container environments.",
      bulletPointRewrites: [
        {
          original: "Assisted in maintaining FastAPI endpoints.",
          improved: "Collaborated on designing and troubleshooting REST API endpoints in FastAPI, increasing integration efficiency of team modules by 15%.",
          reason: "Frames assistant tasks into concrete contributions."
        }
      ],
      atsOptimizationKeywords: ["Python", "FastAPI", "Docker", "REST API", "SQL", "Git"],
      missingKeywords: ["PostgreSQL", "Unit Testing"],
      projectEnhancements: [
        {
          projectTitle: "Personal Library Manager",
          originalDesc: "Simple server application managing book tracking.",
          improvedDesc: "Constructed a SQLite-backed python catalog manager featuring optimized querying indexes and strict JSON schemas, reducing response latency."
        }
      ]
    }
  }
];

const INITIAL_APPLICATIONS: Application[] = [
  {
    id: "app-1",
    jobId: "job-1", // Senior AI/Python
    candidateId: "cand-1", // John Doe (Outstanding fit)
    status: "Screening",
    appliedDate: "2026-06-11T12:00:00Z",
    atsScore: {
      skillMatch: 95,
      experienceMatch: 90,
      educationMatch: 85,
      projectQuality: 90,
      keywordMatch: 92,
      formatting: 95,
      certifications: 80,
      githubQuality: 85,
      linkedinPresence: 90,
      totalScore: 91,
      explanations: {
        skillMatch: "Candidate possesses excellent match for almost all required skills including FastAPI, Python, Docker, Vector Databases, and Celery.",
        experienceMatch: "Has 4 years of solid experience engineering backend pipelines and ML microservices, closely matching the 3+ year requirement.",
        educationMatch: "Bachelor's degree in Computer Science from UC Berkeley perfectly qualifies them.",
        projectQuality: "The SemanticDoc RAG project is a perfect high-impact showcase for this AI role.",
        keywordMatch: "High overlap with keyword indices (FastAPI, Qdrant, Redis, Docker, PostgreSQL).",
        formatting: "The document is extremely readable, cleanly structured, and contains clear chronological sections.",
        certifications: "AWS and TensorFlow certificates provide great cloud and ML validation.",
        githubQuality: "GitHub profile contains active repos showing cleanly structured code and consistent commit activity.",
        linkedinPresence: "LinkedIn profile is updated and fully aligns with resume timestamps."
      }
    },
    jdMatch: {
      jobId: "job-1",
      jobTitle: "Senior AI / Python Developer",
      similarityScore: 93,
      keywordOverlap: ["Python", "FastAPI", "PostgreSQL", "Redis", "Celery", "Docker", "Vector Databases"],
      experienceMatchStatus: "Excellent",
      missingSkills: ["HuggingFace", "Alembic"],
      strengths: ["Strong microservice background", "In-depth RAG experience", "Strong system performance focus"],
      weaknesses: ["Fewer cloud-native deployment orchestrations in production (mostly Docker without Kubernetes)"],
      hiringRecommendation: "Strong Hire",
      confidenceScore: 94,
      reasoning: "John Doe matches all major skill anchors, has concrete achievements scaling backend loads, and brings custom RAG engine implementation knowledge."
    }
  },
  {
    id: "app-2",
    jobId: "job-1", // Senior AI/Python
    candidateId: "cand-3", // Alex Mercer (Junior CS Graduate)
    status: "Applied",
    appliedDate: "2026-06-14T14:30:00Z",
    atsScore: {
      skillMatch: 50,
      experienceMatch: 30,
      educationMatch: 80,
      projectQuality: 40,
      keywordMatch: 55,
      formatting: 90,
      certifications: 20,
      githubQuality: 50,
      linkedinPresence: 60,
      totalScore: 54,
      explanations: {
        skillMatch: "Lacks core requirements like Celery, Redis, PostgreSQL, and vector database structures.",
        experienceMatch: "Only has 1 year of internship experience. Not fully ready for a Senior title.",
        educationMatch: "Recent CS graduate from Boston University meets basic academic criteria.",
        projectQuality: "Personal project is standard SQLite tool, lacks production scale.",
        keywordMatch: "Weak keyword integration with senior backend stacks.",
        formatting: "Clean, uncomplicated format.",
        certifications: "No relevant specialized professional certs.",
        githubQuality: "GitHub shows basic classroom repositories.",
        linkedinPresence: "LinkedIn matches but is sparsely populated."
      }
    },
    jdMatch: {
      jobId: "job-1",
      jobTitle: "Senior AI / Python Developer",
      similarityScore: 52,
      keywordOverlap: ["Python", "FastAPI", "Docker"],
      experienceMatchStatus: "Poor",
      missingSkills: ["PostgreSQL", "Redis", "Celery", "Vector Databases", "LLM Integration"],
      strengths: ["Basic understanding of web endpoints", "Academic CS foundations"],
      weaknesses: ["Insufficient commercial scaling experience", "No exposure to data-queues"],
      hiringRecommendation: "Reject",
      confidenceScore: 85,
      reasoning: "The candidate is a recent graduate with internship level experience. He should be routed to junior or associate engineering tracks instead."
    }
  },
  {
    id: "app-3",
    jobId: "job-2", // Full-stack Node/React
    candidateId: "cand-2", // Sarah Connor (Outstanding fit)
    status: "Applied",
    appliedDate: "2026-06-12T10:00:00Z",
    atsScore: {
      skillMatch: 96,
      experienceMatch: 95,
      educationMatch: 90,
      projectQuality: 92,
      keywordMatch: 94,
      formatting: 95,
      certifications: 60,
      githubQuality: 80,
      linkedinPresence: 90,
      totalScore: 92,
      explanations: {
        skillMatch: "Excellent frontend technologies overlap including React, TypeScript, Tailwind, and Node.js.",
        experienceMatch: "3 years of engineering UX pipelines perfectly matches the 2+ years requirement.",
        educationMatch: "Master's degree in HCI is extremely relevant for a front-end lead.",
        projectQuality: "SaaS dashboard incorporating Recharts is a great visual and technical project showcase.",
        keywordMatch: "Superb alignment with core frontend technology terms.",
        formatting: "Highly readable, structured, and visually balanced layout.",
        certifications: "Scrum Master and Web Design certs provide solid soft and hard validations.",
        githubQuality: "Strong commit history with elegant styling examples.",
        linkedinPresence: "Active, verified LinkedIn profile."
      }
    },
    jdMatch: {
      jobId: "job-2",
      jobTitle: "Full-Stack React & Node Engineer",
      similarityScore: 94,
      keywordOverlap: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "Vite"],
      experienceMatchStatus: "Excellent",
      missingSkills: ["Motion"],
      strengths: ["Strong visual design principles from HCI", "Extensive experience optimizing client page speeds"],
      weaknesses: ["Lacks specialized CSS animations like Framer Motion / Motion on paper (though easily learned)"],
      hiringRecommendation: "Strong Hire",
      confidenceScore: 95,
      reasoning: "Sarah meets all technical requisites, has a great visual and system portfolio, and offers solid agile team experiences."
    }
  }
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log-1",
    userId: "usr-recruiter-1",
    userName: "Eleanor Vance",
    action: "Platform Initialized",
    details: "HireSense AI Platform populated with core jobs and seed candidate resumes.",
    timestamp: "2026-06-05T09:00:00Z"
  }
];

export class DBStore {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      users: INITIAL_USERS,
      candidates: INITIAL_CANDIDATES,
      jobs: INITIAL_JOBS,
      applications: INITIAL_APPLICATIONS,
      auditLogs: INITIAL_AUDIT_LOGS,
      chatSessions: [],
      interviewSessions: []
    };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);
        this.data = { ...this.data, ...parsed };
      } else {
        this.save();
      }
    } catch (e) {
      console.error("Failed to read database file, using in-memory store", e);
    }
  }

  public save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to save database file", e);
    }
  }

  // --- Users ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public createUser(user: Omit<User, "id" | "createdAt">): User {
    const newUser: User = {
      ...user,
      id: `usr-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // --- Candidates ---
  public getCandidates(): Candidate[] {
    return this.data.candidates;
  }

  public getCandidateById(id: string): Candidate | undefined {
    return this.data.candidates.find(c => c.id === id);
  }

  public getCandidateByUserId(userId: string): Candidate | undefined {
    return this.data.candidates.find(c => c.userId === userId);
  }

  public createCandidate(candidate: Omit<Candidate, "id" | "createdAt">): Candidate {
    const newCandidate: Candidate = {
      ...candidate,
      id: `cand-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    this.data.candidates.push(newCandidate);
    this.save();
    return newCandidate;
  }

  public updateCandidate(id: string, updates: Partial<Candidate>): Candidate | undefined {
    const idx = this.data.candidates.findIndex(c => c.id === id);
    if (idx === -1) return undefined;
    this.data.candidates[idx] = { ...this.data.candidates[idx], ...updates };
    this.save();
    return this.data.candidates[idx];
  }

  // --- Jobs ---
  public getJobs(): Job[] {
    return this.data.jobs;
  }

  public getJobById(id: string): Job | undefined {
    return this.data.jobs.find(j => j.id === id);
  }

  public createJob(job: Omit<Job, "id" | "createdAt" | "status">): Job {
    const newJob: Job = {
      ...job,
      id: `job-${Math.random().toString(36).substring(2, 9)}`,
      status: "Open",
      createdAt: new Date().toISOString()
    };
    this.data.jobs.push(newJob);
    this.save();
    return newJob;
  }

  public updateJob(id: string, updates: Partial<Job>): Job | undefined {
    const idx = this.data.jobs.findIndex(j => j.id === id);
    if (idx === -1) return undefined;
    this.data.jobs[idx] = { ...this.data.jobs[idx], ...updates };
    this.save();
    return this.data.jobs[idx];
  }

  // --- Applications ---
  public getApplications(): Application[] {
    return this.data.applications;
  }

  public getApplicationsByJobId(jobId: string): Application[] {
    return this.data.applications.filter(a => a.jobId === jobId);
  }

  public getApplicationsByCandidateId(candidateId: string): Application[] {
    return this.data.applications.filter(a => a.candidateId === candidateId);
  }

  public getApplicationById(id: string): Application | undefined {
    return this.data.applications.find(a => a.id === id);
  }

  public createApplication(application: Omit<Application, "id" | "appliedDate" | "status">): Application {
    const newApp: Application = {
      ...application,
      id: `app-${Math.random().toString(36).substring(2, 9)}`,
      status: "Applied",
      appliedDate: new Date().toISOString()
    };
    this.data.applications.push(newApp);
    this.save();
    return newApp;
  }

  public updateApplication(id: string, updates: Partial<Application>): Application | undefined {
    const idx = this.data.applications.findIndex(a => a.id === id);
    if (idx === -1) return undefined;
    this.data.applications[idx] = { ...this.data.applications[idx], ...updates };
    this.save();
    return this.data.applications[idx];
  }

  // --- Audit Logs ---
  public getAuditLogs(): AuditLog[] {
    return this.data.auditLogs;
  }

  public createAuditLog(userId: string, userName: string, action: string, details: string): AuditLog {
    const newLog: AuditLog = {
      id: `log-${Math.random().toString(36).substring(2, 9)}`,
      userId,
      userName,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    this.data.auditLogs.unshift(newLog); // show latest first
    this.save();
    return newLog;
  }

  // --- Chat Sessions ---
  public getChatSessions(userId: string): ChatSession[] {
    return this.data.chatSessions.filter(c => c.userId === userId);
  }

  public getChatSessionById(id: string): ChatSession | undefined {
    return this.data.chatSessions.find(c => c.id === id);
  }

  public createChatSession(userId: string, title: string): ChatSession {
    const newSession: ChatSession = {
      id: `chat-${Math.random().toString(36).substring(2, 9)}`,
      userId,
      title,
      messages: [],
      createdAt: new Date().toISOString()
    };
    this.data.chatSessions.push(newSession);
    this.save();
    return newSession;
  }

  public addMessageToChat(id: string, role: "user" | "model", content: string): ChatSession | undefined {
    const idx = this.data.chatSessions.findIndex(c => c.id === id);
    if (idx === -1) return undefined;
    this.data.chatSessions[idx].messages.push({
      role,
      content,
      timestamp: new Date().toISOString()
    });
    this.save();
    return this.data.chatSessions[idx];
  }

  // --- Interview Sessions ---
  public getInterviewSessions(): InterviewSession[] {
    return this.data.interviewSessions;
  }

  public getInterviewSessionById(id: string): InterviewSession | undefined {
    return this.data.interviewSessions.find(i => i.id === id);
  }

  public getInterviewSessionsByCandidateId(candId: string): InterviewSession[] {
    return this.data.interviewSessions.filter(i => i.candidateId === candId);
  }

  public createInterviewSession(session: Omit<InterviewSession, "id" | "createdAt" | "status" | "currentQuestionIndex" | "answers">): InterviewSession {
    const newSession: InterviewSession = {
      ...session,
      id: `iv-${Math.random().toString(36).substring(2, 9)}`,
      status: "not_started",
      currentQuestionIndex: 0,
      answers: [],
      createdAt: new Date().toISOString()
    };
    this.data.interviewSessions.push(newSession);
    this.save();
    return newSession;
  }

  public updateInterviewSession(id: string, updates: Partial<InterviewSession>): InterviewSession | undefined {
    const idx = this.data.interviewSessions.findIndex(i => i.id === id);
    if (idx === -1) return undefined;
    this.data.interviewSessions[idx] = { ...this.data.interviewSessions[idx], ...updates };
    this.save();
    return this.data.interviewSessions[idx];
  }
}

export const dbStore = new DBStore();
