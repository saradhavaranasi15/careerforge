import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with safe lazy initialization and User-Agent telemetry
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Warning: GEMINI_API_KEY is not set. Gemini features will return fallback content.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'dummy-key',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 2. Enhance Profile Bio / About Me
app.post('/api/gemini/enhance-bio', async (req: Request, res: Response) => {
  try {
    const { currentBio, tone = 'Impactful & Technical', targetRole = 'Software Developer / AI Engineer' } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      // High-quality fallback if no key
      return res.json({
        enhancedBio: `Dedicated AI & Data Science engineer with a track record of building production-grade full-stack architectures and machine learning systems. Proven expertise in algorithmic optimization, Python, and scalable backend design (FastAPI/React). Passionate about turning complex datasets into high-impact software solutions and driving engineering excellence in innovative tech teams.`,
        bullets: [
          'Strong command of Python (Top 5%), data structures, and algorithmic complexity.',
          'Experience building full-stack platforms with LLM streaming & real-time analytics.',
          'Consistently active contributor with proven hackathon leadership (TechNova AI Winner).'
        ]
      });
    }

    const ai = getGeminiClient();
    const prompt = `You are an elite Tech Career Coach & Recruiter at top tech firms.
Enhance the following student/developer "About Me" summary for their portfolio/resume:

Current Bio:
"${currentBio}"

Target Role: "${targetRole}"
Tone Style: "${tone}"

Provide:
1. An engaging, high-impact, professional 3-4 sentence paragraph that highlights problem-solving, technical depth, and eagerness to contribute.
2. 3 crisp quantified bullet points highlighting core strengths.

Format the response strictly as valid JSON with keys "enhancedBio" (string) and "bullets" (array of strings).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/gemini/enhance-bio:', error);
    res.status(500).json({
      error: 'Failed to enhance bio with AI',
      enhancedBio: req.body.currentBio || 'Passionate AI & Data Science undergraduate with a strong foundation in algorithmic problem solving and machine learning. Experienced in full-stack development and eager to contribute to high-growth engineering teams.'
    });
  }
});

// 3. AI Career Coach Chat
app.post('/api/gemini/ai-coach', async (req: Request, res: Response) => {
  try {
    const { message, history = [], userContext } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      let reply = "I'm your AI Career Coach! Based on your profile (82% Python mastery, 142 DSA solved), I recommend focusing on React and System Design fundamentals to increase your match score for Company XYZ from 84% to 95%. How can I help you today?";
      if (message.toLowerCase().includes('interview') || message.toLowerCase().includes('mock')) {
        reply = "Let's prepare for your upcoming technical interview! For Company XYZ, review sliding window problems and explain your thought process using the STAR framework: Situation, Task, Action, Result. Would you like me to quiz you on a typical problem?";
      } else if (message.toLowerCase().includes('resume') || message.toLowerCase().includes('project')) {
        reply = "Your 'CareerForge - AI Prep' project has strong market appeal! Make sure your resume bullets emphasize the latency numbers and API architecture (e.g. 'Reduced LLM response latency by 40% using asynchronous FastAPI streaming').";
      }
      return res.json({ reply, suggestions: ['Practice 3Sum with me', 'How to improve my resume score?', 'Prepare for Company XYZ interview'] });
    }

    const ai = getGeminiClient();
    const systemPrompt = `You are CareerForge AI Coach, a supportive, witty, and deeply knowledgeable career mentor specializing in software engineering, AI/DS, and tech internships.
User Context:
- Name: ${userContext?.name || 'Saradha V.'}
- Degree: ${userContext?.degree || 'B.Tech AI & DS'} (2025)
- Top Skills: Python (82% mastery, Top 5%), SQL (75%), DSA (60%, 142 solved, 12-day streak)
- Active Target: Software Developer Intern at Company XYZ (84% match)
- Projects: CareerForge AI Prep, Job Hunt Tracker

Guidelines:
- Give concise, actionable, and encouraging feedback.
- Format responses with clean markdown (bullet points, bold key terms).
- Offer 2-3 brief follow-up suggestions.`;

    const chatMessages = [
      { role: 'user', parts: [{ text: `System: ${systemPrompt}` }] },
      ...history.map((h: any) => ({
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      })),
      { role: 'user', parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: chatMessages as any,
    });

    const reply = response.text || "I'm here to help you accelerate your tech career!";
    res.json({
      reply,
      suggestions: [
        'How do I bridge the React gap?',
        'Give me a mock interview question',
        'Review my today\'s study plan'
      ]
    });
  } catch (error: any) {
    console.error('Error in /api/gemini/ai-coach:', error);
    res.status(500).json({
      reply: "I'm having trouble connecting right now, but remember: consistency in DSA practice and showcasing deployed projects will keep your momentum high!",
      suggestions: ['Try again', 'View Practice Problems']
    });
  }
});

// 4. DSA Code Hint & Analysis
app.post('/api/gemini/code-hint', async (req: Request, res: Response) => {
  try {
    const { problemTitle, problemDescription, userCode, requestType = 'hint' } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        hint: `Hint for ${problemTitle}: Consider using a hash map to look up previous elements in O(1) time instead of nested loops (O(n²)). Check edge cases where duplicates or negative values exist!`,
        timeComplexity: 'O(N) optimal',
        spaceComplexity: 'O(N)'
      });
    }

    const ai = getGeminiClient();
    const prompt = `You are an expert DSA instructor.
Problem: ${problemTitle}
Description: ${problemDescription}
User's Current Code:
\`\`\`
${userCode}
\`\`\`

Request Type: ${requestType} (either 'hint', 'explain', 'optimize', or 'debug')

Provide:
1. A crisp, insightful progressive hint without immediately giving away the entire solution.
2. Time and space complexity breakdown of the optimal approach.
3. Edge cases to watch out for.

Format the response strictly as valid JSON with keys "hint" (string), "timeComplexity" (string), "spaceComplexity" (string), and "edgeCases" (array of strings).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error in /api/gemini/code-hint:', error);
    res.status(500).json({
      hint: 'Try tracing through the example step-by-step with two pointers or a frequency map.',
      timeComplexity: 'O(N)',
      spaceComplexity: 'O(1)'
    });
  }
});

// 5. Job Match Analysis
app.post('/api/gemini/match-analysis', async (req: Request, res: Response) => {
  try {
    const { jobTitle, company, profileSkills, userProjects } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        overallAdvice: `Your profile is strong for ${jobTitle} at ${company} with strong Python and backend fundamentals. To reach 95%+, complete a quick React assessment and deploy a full-stack demo with CI/CD.`,
        keyStrengths: ['Top 5% Python verified mastery', 'Demonstrated full-stack AI project delivery', 'Strong problem solving streak'],
        priorityAction: 'Complete React TypeScript module to eliminate the frontend skill gap.'
      });
    }

    const ai = getGeminiClient();
    const prompt = `Analyze applicant fit for:
Role: ${jobTitle} at ${company}
Applicant Skills: ${JSON.stringify(profileSkills)}
Applicant Projects: ${JSON.stringify(userProjects)}

Return JSON with:
- "overallAdvice": string (2 sentences)
- "keyStrengths": array of 3 strings
- "priorityAction": string (1 actionable next step)`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error in /api/gemini/match-analysis:', error);
    res.status(500).json({
      overallAdvice: 'Strong technical baseline with high potential.',
      keyStrengths: ['Python mastery', 'Active learning streak'],
      priorityAction: 'Build a frontend interface for your ML models.'
    });
  }
});

// 6. Mock Interview Evaluation
app.post('/api/gemini/interview-feedback', async (req: Request, res: Response) => {
  try {
    const { question, answer, role = 'Software Developer Intern' } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        score: 88,
        strengths: ['Clear structure and concise explanation', 'Good mention of technical trade-offs'],
        improvements: ['Quantify the impact with numbers (e.g., % speedup or users served)', 'Explicitly mention error handling strategies'],
        modelAnswer: 'A refined STAR answer highlighting the technical context, specific architectural choices, measurable results, and key learnings.'
      });
    }

    const ai = getGeminiClient();
    const prompt = `You are a Senior Technical Interviewer evaluating a candidate applying for ${role}.
Question: "${question}"
Candidate's Answer: "${answer}"

Evaluate the answer using the STAR method and technical precision:
1. Assign a score (0 to 100).
2. List 2 strengths.
3. List 2 specific improvements.
4. Provide a refined high-scoring example answer.

Return strictly JSON with keys: "score" (number), "strengths" (array of strings), "improvements" (array of strings), "modelAnswer" (string).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error in /api/gemini/interview-feedback:', error);
    res.status(500).json({
      score: 80,
      strengths: ['Good communication', 'Direct answer to question'],
      improvements: ['Add more quantified metrics'],
      modelAnswer: 'Great start! Focus on linking your architectural decisions directly to business outcomes.'
    });
  }
});

// Setup Vite middleware in dev, or serve static build in prod
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerForge Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
