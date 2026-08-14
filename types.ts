export interface SkillItem {
  name: string;
  level: string;
  masteryPercentage: number;
  badge?: string;
  tags: { label: string; icon: string }[];
  colorTheme?: 'primary' | 'secondary' | 'tertiary';
}

export interface ProjectItem {
  id: string;
  title: string;
  badge: string;
  badgeType: 'ai' | 'fullstack' | 'frontend' | 'mobile';
  description: string;
  techStack: string[];
  githubUrl: string;
  liveDemoUrl?: string;
  imageUrl: string;
  highlights?: string[];
}

export interface MilestoneItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  colorType: 'tertiary' | 'primary' | 'secondary';
  date?: string;
}

export interface UserProfile {
  name: string;
  headline: string;
  subHeadline: string;
  college: string;
  degree: string;
  graduationYear: string;
  location: string;
  avatarUrl: string;
  isOpenToOpportunities: boolean;
  aboutMe: string;
  verifiedBadges: string[];
  skills: SkillItem[];
  projects: ProjectItem[];
  milestones: MilestoneItem[];
}

export interface Problem {
  id: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  companies: string[];
  category: 'Arrays' | 'Strings' | 'Dynamic Programming' | 'Graphs' | 'Trees' | 'Linked Lists';
  status: 'solved' | 'unsolved' | 'attempted';
  attemptedDate?: string;
  description: string;
  starterCode: string;
  solutionCode?: string;
  testCases: { input: string; expected: string }[];
  xp: number;
  acceptanceRate: string;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  logoUrl: string;
  matchScore: number;
  matchLevel: 'Strong Match' | 'Good Match' | 'Moderate Match';
  matchReason: string;
  aiCoachTasks: {
    id: string;
    title: string;
    description: string;
    icon: string;
    actionType: 'assessment' | 'practice' | 'project';
    completed?: boolean;
  }[];
  matchedSkills: string[];
  missingSkills: string[];
  experienceRating: 'Great' | 'Good' | 'Moderate';
  experienceNote: string;
  projectsRating: 'Great' | 'Good' | 'Needs Work';
  projectsNote: string;
  salaryRange?: string;
  jobType: string;
  description?: string;
}

export interface DailyPlanItem {
  id: string;
  title: string;
  subtext: string;
  duration: string;
  icon: string;
  color: 'primary' | 'secondary' | 'tertiary';
  completed: boolean;
}

export interface ReadinessCategory {
  name: string;
  weight: number;
  score: number;
  status: 'Excellent' | 'Good' | 'Fair' | 'Needs Work';
  statusColor: 'secondary' | 'tertiary' | 'error';
}

export interface ApplicationItem {
  id: string;
  role: string;
  company: string;
  logo: string;
  location: string;
  status: 'Saved' | 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Rejected';
  appliedDate: string;
  salary?: string;
  notes?: string;
  nextStep?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestions?: string[];
}
