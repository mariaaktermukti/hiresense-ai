# HireSense AI - Intelligent Resume Screening & ATS Platform

HireSense AI is an enterprise-grade, full-stack Intelligent Resume Screening & Applicant Tracking System (ATS). It leverages the **Google Gemini Pro** model via the official `@google/genai` TypeScript SDK to deliver automated resume parsing, semantic Job Description (JD) matching, interactive Candidate Digital Twins, multi-dimension Resume Truthfulness Auditing, and interactive, real-time AI Technical Interviews.

---

## 🚀 Key Modules & Capabilities

### 1. Advanced AI Resume Parsing (`ParsedResume`)
- **Semantic Data Extraction**: Extracts contact details, education, professional experiences, structured skill categories, projects, certifications, publications, and honors directly from text-based resumes.
- **Dynamic Skill Taxonomy**: Auto-categorizes extracted skills into structural domains (e.g., Programming Languages, Frontend Frameworks, Cloud Infrastructures).

### 2. Multi-Dimensional ATS Scoring & Deep Insights
- **Heuristic Weighted Matrix**: Generates granular scores out of 100 on critical criteria including:
  - Skill and Experience Match
  - Project Quality & GitHub Presence
  - Education Level & Keyword Densities
  - Formatting Integrity & LinkedIn Presence
- **Qualitative Contextual Critiques**: Provides clear explanations and actionable feedback for each matching parameter.

### 3. Job Description Semantic Matcher (`JDMatchingResult`)
- **Semantic Overlap & Gap Analysis**: Measures semantic correlation between applicant profiles and complex Job Descriptions, avoiding simple string-matching limitations.
- **Hiring Recommendations**: Offers predictive suitability ratings: `Strong Hire`, `Hire`, `Proceed with Caution`, or `Reject` along with model-confidence indicators.

### 4. Interactive Candidate Digital Twin (`DigitalTwin`)
- **Synthetic Candidate Projection**: Extends candidate profiles into an AI-generated sandbox summarizing their career projection, hidden strengths, and growth vulnerabilities.
- **Learning Roadmaps**: Generates custom-tailored self-learning roadmaps with recommended milestones.
- **Interview Risk Analysis**: Generates potential behavioral and technical warning flags to guide physical panel interviewers.

### 5. Resume Truthfulness & Integrity Audit (`TruthfulnessAnalysis`)
- **Inconsistency Scanner**: Identifies discrepancies, timeline overlaps, overlapping employments, and suspicious gaps.
- **Hyperbole & Buzzword Flagging**: Evaluates hyperbole patterns, potential exaggerations, and empty buzzword density to maintain hiring transparency.

### 6. Interactive Mock Interview Panel (`InterviewSession`)
- **Dynamic Question Pool**: Generates technical, coding, behavioral, and situational questions tailored to candidate experiences and the target JD.
- **Iterative AI Evaluation**: Scores candidate answers dynamically on a scale of 0-100, checking them against model-generated ideal response criteria and providing prompt feedback.

### 7. Interactive Hiring Copilot (`HiringCopilot`)
- **Conversational Assistant**: Allows recruiters to chat interactively with a conversational agent to query candidate details, write specialized interview scripts, compare shortlists, and build automated custom metrics.

---

## 🛠️ Technical Architecture & Stack

- **Frontend**: Single Page Application built using **React 19** and **Vite 6**.
- **Backend**: Robust server using **Express 4** with automated TypeScript stripping via `tsx`.
- **Styling**: Sleek high-density dark UI utilizing **Tailwind CSS v4** with **Space Grotesk** headings paired with **Inter** body fonts.
- **Animations**: Fluid micro-interactions and transitions managed with **Motion** (`motion/react`).
- **AI Core**: High-fidelity semantic logic powered by **Google Gemini API** using the modern **`@google/genai` SDK**.
- **Data Persistence**: Lightweight JSON-based active-memory file storage engine (`dbStore.ts`).

---

## 📁 Directory Structure

```bash
├── server.ts                 # Full-stack Express server containing AI & state routes
├── db.json                   # Local data file (JSON state store)
├── metadata.json             # Applet descriptor & major capabilities
├── package.json              # Dependency configurations and build systems
├── src/
│   ├── main.tsx              # React mounting root
│   ├── App.tsx               # Main UI hub & router dashboard wrapper
│   ├── dbStore.ts            # Persistent data layer state management
│   ├── geminiClient.ts       # Unified wrapper interfacing Google Gemini SDK
│   ├── types.ts              # Unified TS types, interfaces, & enum structures
│   ├── index.css             # Tailwind v4 configuration, themes, & styling
│   └── components/
│       ├── AuthScreen.tsx          # Dual-mode (Recruiter/Candidate) login
│       ├── RecruiterDashboard.tsx  # Centralized ATS management and candidate shortlists
│       ├── CandidateDetails.tsx    # Detailed candidate twin analysis & resume auditing
│       ├── CandidateWorkspace.tsx  # Applicant portal for resume uploads and JDs
│       ├── InterviewPanel.tsx      # Interactive AI-administered video/audio interview suite
│       └── HiringCopilot.tsx       # Conversational chatbot assistant for quick inquiries
```

---

## 💻 Local Installation & Setup

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher) and **npm** installed on your machine.

### 2. Set Up Environment Variables
Create a `.env` file at the root of your project:
```env
GEMINI_API_KEY=your_actual_google_gemini_api_key_here
```
*(Alternatively, you can declare this in `.env.example` as a placeholder for deployment)*

### 3. Install Dependencies
Run the installation script to fetch Node modules and lockfiles:
```bash
npm install
```

### 4. Running the Development Server
Launch the full-stack server under hot development reloading:
```bash
npm run dev
```
The server will boot, by default listening on **port 3000** (`http://localhost:3000`).

### 5. Production Build and Start
Build and package the production artifacts using Vite and esbuild:
```bash
npm run build
npm start
```
This compiles the backend server into a self-contained CommonJS file (`dist/server.cjs`) to ensure lightning-fast node runtime routing and server initialization.

---

## 📋 Security & Compliance Guidelines
- **API Key Safeguard**: The `GEMINI_API_KEY` is strictly managed **server-side** in `server.ts` and `geminiClient.ts` to prevent client-side exposure.
- **Client Proxies**: All AI requests are safely routed through backend endpoints (`/api/ai/...`) ensuring client requests never directly invoke outer APIs.

