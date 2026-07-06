import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { dbStore } from "./src/dbStore";
import { 
  parseResumeWithAI, analyzeMatchWithAI, generateCandidateInsightsWithAI, 
  askHiringCopilotAI, generateInterviewQuestionsAI, evaluateInterviewAnswerAI 
} from "./src/geminiClient";
import { Candidate, ParsedResume, User } from "./src/types";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body-parsing (large limit for base64 file payloads)
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Simulate authentication session (extremely robust for interactive preview)
  let currentUser: User | null = dbStore.getUserByEmail("recruiter@hiresense.ai") || null;

  // --- API Routes ---

  // Auth APIs
  app.post("/api/auth/login", (req, res) => {
    const { email, password, role } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    // Standard local authentication
    let user = dbStore.getUserByEmail(email);
    if (!user) {
      // Auto-register candidate profiles for convenience in preview
      user = dbStore.createUser({
        email,
        name: email.split("@")[0].split(".").map((s: string) => s.charAt(0).toUpperCase() + s.slice(1)).join(" "),
        role: role || "candidate"
      });
      
      // If user is candidate, create a blank Candidate record
      if (user.role === "candidate") {
        dbStore.createCandidate({
          userId: user.id,
          name: user.name,
          email: user.email,
          phone: "+1 (555) 000-0000",
          skills: [],
          experienceYears: 0,
          educationLevel: "Bachelor's"
        });
      }
    }

    currentUser = user;
    dbStore.createAuditLog(user.id, user.name, "User Login", `Logged in as ${user.role}.`);
    res.json({
      user,
      token: `mock-jwt-token-for-${user.id}`
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    if (currentUser) {
      dbStore.createAuditLog(currentUser.id, currentUser.name, "User Logout", "Logged out.");
    }
    currentUser = null;
    res.json({ success: true });
  });

  app.get("/api/auth/me", (req, res) => {
    res.json({ user: currentUser });
  });

  // Jobs APIs
  app.get("/api/jobs", (req, res) => {
    res.json({ jobs: dbStore.getJobs() });
  });

  app.get("/api/jobs/:id", (req, res) => {
    const job = dbStore.getJobById(req.params.id);
    if (!job) return res.status(404).json({ error: "Job not found" });
    res.json({ job });
  });

  app.post("/api/jobs", (req, res) => {
    if (!currentUser || currentUser.role !== "recruiter") {
      return res.status(403).json({ error: "Unauthorized. Recruiter role required." });
    }
    const { title, department, location, type, experienceRequired, description, skillsRequired } = req.body;
    if (!title || !description || !skillsRequired) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const job = dbStore.createJob({
      title,
      department,
      location: location || "Remote",
      type: type || "Full-time",
      experienceRequired: experienceRequired || "None",
      description,
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(",").map((s: string) => s.trim())
    });

    dbStore.createAuditLog(currentUser.id, currentUser.name, "Job Created", `Created job listing for "${title}".`);
    res.status(201).json({ job });
  });

  // Candidates & Applications APIs
  app.get("/api/candidates", (req, res) => {
    res.json({ candidates: dbStore.getCandidates() });
  });

  app.get("/api/candidates/:id", (req, res) => {
    const candidate = dbStore.getCandidateById(req.params.id);
    if (!candidate) return res.status(404).json({ error: "Candidate profile not found" });
    res.json({ candidate });
  });

  app.get("/api/applications", (req, res) => {
    const { jobId, candidateId } = req.query;
    let apps = dbStore.getApplications();
    if (jobId) {
      apps = apps.filter(a => a.jobId === jobId);
    }
    if (candidateId) {
      apps = apps.filter(a => a.candidateId === candidateId);
    }
    res.json({ applications: apps });
  });

  app.post("/api/applications/:id/status", (req, res) => {
    if (!currentUser || currentUser.role !== "recruiter") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { status } = req.body;
    const application = dbStore.updateApplication(req.params.id, { status });
    if (!application) return res.status(404).json({ error: "Application not found" });

    const candidate = dbStore.getCandidateById(application.candidateId);
    const job = dbStore.getJobById(application.jobId);
    dbStore.createAuditLog(
      currentUser.id, 
      currentUser.name, 
      "Application Status Updated", 
      `Updated candidate ${candidate?.name || "unknown"}'s status to "${status}" for job "${job?.title || "unknown"}"`
    );
    res.json({ application });
  });

  // AI Resume Screener / Upload API
  app.post("/api/resumes/upload", async (req, res) => {
    try {
      const { resumeText, jobId, candidateId } = req.body;
      if (!resumeText) {
        return res.status(400).json({ error: "Resume text content is required" });
      }

      console.log("Analyzing resume content with Gemini...");
      
      // Step 1: Parse the raw resume
      const parsedResume = await parseResumeWithAI(resumeText);

      // Step 2: Generate candidate profile insights (Digital Twin, Truthfulness, Improvements)
      const insights = await generateCandidateInsightsWithAI(parsedResume);

      // Step 3: Find or Create candidate record
      let candidate: Candidate | undefined;
      
      if (candidateId) {
        candidate = dbStore.getCandidateById(candidateId);
      }

      // If logged in candidate uploads, update their profile
      if (!candidate && currentUser && currentUser.role === "candidate") {
        candidate = dbStore.getCandidateByUserId(currentUser.id);
      }

      const experienceYears = parsedResume.experience.reduce((sum, exp) => {
        const start = exp.startDate ? parseInt(exp.startDate.split("-")[0]) : 0;
        const end = exp.endDate ? parseInt(exp.endDate.split("-")[0]) : new Date().getFullYear();
        return sum + (end - start || 1);
      }, 0);

      const latestEdu = parsedResume.education[0];
      const educationLevel = latestEdu ? latestEdu.degree : "Bachelor's";

      if (candidate) {
        // Update existing candidate profile
        candidate = dbStore.updateCandidate(candidate.id, {
          name: parsedResume.name || candidate.name,
          email: parsedResume.email || candidate.email,
          phone: parsedResume.phone || candidate.phone,
          skills: parsedResume.skills.raw,
          experienceYears: experienceYears || candidate.experienceYears || 1,
          educationLevel: educationLevel || candidate.educationLevel,
          parsedResume,
          digitalTwin: insights.digitalTwin,
          truthfulness: insights.truthfulness,
          improvement: insights.improvement
        });
      } else {
        // Create new candidate record
        // Create associated user record first if not exist
        let candUser = dbStore.getUserByEmail(parsedResume.email);
        if (!candUser) {
          candUser = dbStore.createUser({
            email: parsedResume.email,
            name: parsedResume.name,
            role: "candidate"
          });
        }
        candidate = dbStore.createCandidate({
          userId: candUser.id,
          name: parsedResume.name,
          email: parsedResume.email,
          phone: parsedResume.phone,
          skills: parsedResume.skills.raw,
          experienceYears: experienceYears || 1,
          educationLevel: educationLevel,
          parsedResume,
          digitalTwin: insights.digitalTwin,
          truthfulness: insights.truthfulness,
          improvement: insights.improvement
        });
      }

      if (!candidate) {
        return res.status(500).json({ error: "Failed to save candidate records." });
      }

      // Step 4: If jobId is provided, calculate matching score and file Application
      let application;
      if (jobId) {
        const job = dbStore.getJobById(jobId);
        if (job) {
          console.log(`Matching candidate ${candidate.name} against job ${job.title}...`);
          const matchResult = await analyzeMatchWithAI(parsedResume, job.description, job.title, job.skillsRequired);
          
          // Check if candidate already has an application for this job
          const existingApps = dbStore.getApplicationsByCandidateId(candidate.id);
          const existingApp = existingApps.find(a => a.jobId === jobId);

          if (existingApp) {
            application = dbStore.updateApplication(existingApp.id, {
              atsScore: matchResult.atsScore,
              jdMatch: matchResult.jdMatch
            });
          } else {
            application = dbStore.createApplication({
              jobId,
              candidateId: candidate.id,
              atsScore: matchResult.atsScore,
              jdMatch: matchResult.jdMatch
            });
          }
        }
      }

      const logName = currentUser ? currentUser.name : candidate.name;
      const logId = currentUser ? currentUser.id : candidate.userId;
      dbStore.createAuditLog(
        logId, 
        logName, 
        "Resume Uploaded & Screened", 
        `Screened resume of ${candidate.name} with ATS score of ${application?.atsScore?.totalScore || "N/A"}%`
      );

      res.json({
        success: true,
        candidate,
        application
      });
    } catch (e: any) {
      console.error("Critical error in resume parsing service:", e);
      res.status(500).json({ error: e.message || "Failed to process resume screening." });
    }
  });

  // AI Hiring Copilot Chat APIs
  app.get("/api/copilot/sessions", (req, res) => {
    if (!currentUser) return res.status(401).json({ error: "Unauthorized" });
    res.json({ sessions: dbStore.getChatSessions(currentUser.id) });
  });

  app.post("/api/copilot/sessions", (req, res) => {
    if (!currentUser) return res.status(401).json({ error: "Unauthorized" });
    const { title } = req.body;
    const session = dbStore.createChatSession(currentUser.id, title || "New Copilot Chat");
    res.status(201).json({ session });
  });

  app.post("/api/copilot/sessions/:id/chat", async (req, res) => {
    if (!currentUser) return res.status(401).json({ error: "Unauthorized" });
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const session = dbStore.getChatSessionById(req.params.id);
    if (!session) return res.status(404).json({ error: "Chat session not found" });

    // Fetch context
    const candidates = dbStore.getCandidates();
    const jobs = dbStore.getJobs();

    // Log user message
    dbStore.addMessageToChat(session.id, "user", message);

    try {
      console.log("Asking hiring copilot AI...");
      const responseContent = await askHiringCopilotAI(session.messages, message, candidates, jobs);
      const updatedSession = dbStore.addMessageToChat(session.id, "model", responseContent);
      res.json({ reply: responseContent, session: updatedSession });
    } catch (e: any) {
      console.error("Copilot AI failed:", e);
      res.status(500).json({ error: e.message || "Failed to query copilot" });
    }
  });

  // AI Interview Simulator APIs
  app.get("/api/interviews/sessions", (req, res) => {
    if (!currentUser) return res.status(401).json({ error: "Unauthorized" });
    if (currentUser.role === "candidate") {
      const cand = dbStore.getCandidateByUserId(currentUser.id);
      if (!cand) return res.json({ sessions: [] });
      return res.json({ sessions: dbStore.getInterviewSessionsByCandidateId(cand.id) });
    }
    // recruiter gets all sessions
    res.json({ sessions: dbStore.getInterviewSessions() });
  });

  app.get("/api/interviews/sessions/:id", (req, res) => {
    const session = dbStore.getInterviewSessionById(req.params.id);
    if (!session) return res.status(404).json({ error: "Interview session not found" });
    res.json({ session });
  });

  app.post("/api/interviews/start", async (req, res) => {
    const { candidateId, jobId } = req.body;
    if (!candidateId || !jobId) {
      return res.status(400).json({ error: "candidateId and jobId are required" });
    }

    const candidate = dbStore.getCandidateById(candidateId);
    const job = dbStore.getJobById(jobId);
    if (!candidate || !job) {
      return res.status(404).json({ error: "Candidate or Job listing not found" });
    }

    try {
      console.log(`Generating adaptive interview questions for ${candidate.name}...`);
      const questions = await generateInterviewQuestionsAI(candidate, job);
      const session = dbStore.createInterviewSession({
        candidateId,
        jobId,
        questions
      });

      dbStore.createAuditLog(
        currentUser?.id || candidate.userId, 
        currentUser?.name || candidate.name, 
        "Interview Started", 
        `Initiated technical screening simulation for ${candidate.name} for role "${job.title}"`
      );

      res.status(201).json({ session });
    } catch (e: any) {
      console.error("Interview generation failed:", e);
      res.status(500).json({ error: e.message || "Failed to generate interview sequence." });
    }
  });

  app.post("/api/interviews/sessions/:id/answer", async (req, res) => {
    const { answer } = req.body;
    const session = dbStore.getInterviewSessionById(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found" });
    if (session.status === "completed") {
      return res.status(400).json({ error: "Interview already completed" });
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];
    if (!currentQuestion) {
      return res.status(400).json({ error: "No active question found" });
    }

    try {
      console.log(`Evaluating answer for interview session question: ${currentQuestion.question.slice(0, 30)}...`);
      const evalResult = await evaluateInterviewAnswerAI(
        currentQuestion.question, 
        answer || "", 
        currentQuestion.idealAnswerCriteria
      );

      // Append answer evaluation
      const updatedAnswers = [...session.answers, {
        questionId: currentQuestion.id,
        question: currentQuestion.question,
        answer: answer || "",
        score: evalResult.score,
        feedback: evalResult.feedback
      }];

      const nextIndex = session.currentQuestionIndex + 1;
      const isCompleted = nextIndex >= session.questions.length;
      const status = isCompleted ? "completed" : "ongoing";

      let updates: Partial<typeof session> = {
        answers: updatedAnswers,
        currentQuestionIndex: nextIndex,
        status
      };

      if (isCompleted) {
        const totalScore = Math.round(updatedAnswers.reduce((sum, item) => sum + (item.score || 0), 0) / session.questions.length);
        
        // Final feedback synthesis
        const avgScore = totalScore;
        const overallFeedback = avgScore >= 85 
          ? "Demonstrates exceptional technical depth, stellar systems design frameworks logic, and concise behavioral structured talking. Recommended for final panel rounds."
          : avgScore >= 70
            ? "Candidate exhibits solid core knowledge on applied parameters. Some minor skill gaps exist, but shows strong trainability."
            : "Requires further upskilling on technical system patterns. Candidate struggled with architectural design constraints.";

        updates.overallScore = totalScore;
        updates.overallFeedback = overallFeedback;

        // Auto-update application status to Interviewing
        const candidate = dbStore.getCandidateById(session.candidateId);
        const apps = dbStore.getApplicationsByCandidateId(session.candidateId);
        const app = apps.find(a => a.jobId === session.jobId);
        if (app) {
          dbStore.updateApplication(app.id, { status: "Interviewing" });
        }

        dbStore.createAuditLog(
          candidate?.userId || "candidate-sys",
          candidate?.name || "Candidate",
          "Interview Completed",
          `Completed AI Technical interview with an overall rating of ${totalScore}%`
        );
      }

      const updatedSession = dbStore.updateInterviewSession(session.id, updates);
      res.json({ session: updatedSession });
    } catch (e: any) {
      console.error("Answer evaluation failed:", e);
      res.status(500).json({ error: e.message || "Failed to process interview answer grading." });
    }
  });

  // Analytics APIs
  app.get("/api/analytics", (req, res) => {
    const candidates = dbStore.getCandidates();
    const applications = dbStore.getApplications();

    // 1. Skill cloud data aggregation
    const skillCounts: Record<string, number> = {};
    candidates.forEach(c => {
      c.skills.forEach(s => {
        const normalized = s.trim();
        skillCounts[normalized] = (skillCounts[normalized] || 0) + 1;
      });
    });
    const topSkills = Object.entries(skillCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // 2. Average ATS score
    const scores = applications.map(a => a.atsScore?.totalScore).filter((s): s is number => typeof s === "number");
    const avgAtsScore = scores.length > 0 ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length) : 75;

    // 3. Hiring Funnel
    const funnelStages = {
      Applied: applications.filter(a => a.status === "Applied").length,
      Screening: applications.filter(a => a.status === "Screening").length,
      Interviewing: applications.filter(a => a.status === "Interviewing").length,
      Offered: applications.filter(a => a.status === "Offered").length,
      Rejected: applications.filter(a => a.status === "Rejected").length,
    };

    // 4. Experience distribution
    const expDistribution = {
      "0-1 Year": candidates.filter(c => c.experienceYears <= 1).length,
      "2-3 Years": candidates.filter(c => c.experienceYears > 1 && c.experienceYears <= 3).length,
      "4-5 Years": candidates.filter(c => c.experienceYears > 3 && c.experienceYears <= 5).length,
      "5+ Years": candidates.filter(c => c.experienceYears > 5).length,
    };

    // 5. Education distribution
    const eduDistribution = {
      "Bachelor's": candidates.filter(c => c.educationLevel.toLowerCase().includes("bachelor")).length,
      "Master's": candidates.filter(c => c.educationLevel.toLowerCase().includes("master") || c.educationLevel.toLowerCase().includes("hci")).length,
      "PhD / Others": candidates.filter(c => !c.educationLevel.toLowerCase().includes("bachelor") && !c.educationLevel.toLowerCase().includes("master") && !c.educationLevel.toLowerCase().includes("hci")).length,
    };

    res.json({
      topSkills,
      avgAtsScore,
      funnelStages,
      expDistribution,
      eduDistribution,
      totalCandidates: candidates.length,
      totalApplications: applications.length,
    });
  });

  // Logs API
  app.get("/api/logs", (req, res) => {
    res.json({ logs: dbStore.getAuditLogs() });
  });


  // --- Vite Middleware Integration ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HireSense AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((e) => {
  console.error("Failed to start HireSense AI server:", e);
});
