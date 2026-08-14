/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { ProfileView } from './components/ProfileView';
import { PracticeView } from './components/PracticeView';
import { AnalyticsView } from './components/AnalyticsView';
import { JobsView } from './components/JobsView';
import { HomeDashboardView } from './components/HomeDashboardView';
import { RoadmapView } from './components/RoadmapView';
import { LearnView } from './components/LearnView';
import { ApplicationsView } from './components/ApplicationsView';
import { ResumeView } from './components/ResumeView';
import { InterviewView } from './components/InterviewView';
import { AICoachDrawer } from './components/AICoachDrawer';
import { ProblemSolverModal } from './components/ProblemSolverModal';
import { EditProfileModal } from './components/EditProfileModal';
import { ProjectDetailsModal } from './components/ProjectDetailsModal';

import {
  initialProfile,
  practiceProblems,
  moreJobListings,
  readinessCategories,
  todayPlanItems,
} from './data/mockData';

import { Problem, ProjectItem, UserProfile, JobListing, DailyPlanItem } from './types';

export default function App() {
  // App state
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [problems, setProblems] = useState<Problem[]>(practiceProblems);
  const [jobs, setJobs] = useState<JobListing[]>(moreJobListings);
  const [selectedJobId, setSelectedJobId] = useState<string>(moreJobListings[0].id);
  const [todayPlan, setTodayPlan] = useState<DailyPlanItem[]>(todayPlanItems);

  // Modals & Drawers state
  const [isAICoachOpen, setIsAICoachOpen] = useState<boolean>(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState<boolean>(false);
  const [activeProblem, setActiveProblem] = useState<Problem | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  // Handlers
  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const handleTogglePlanItem = (id: string) => {
    setTodayPlan((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleProblemSolved = (problemId: string) => {
    setProblems((prev) =>
      prev.map((p) =>
        p.id === problemId ? { ...p, status: 'solved' } : p
      )
    );
  };

  const handleApplyJob = (job: JobListing) => {
    // Add or update application status
    console.log('Applied to job:', job.company);
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col font-['Inter',sans-serif] selection:bg-[#1f108e] selection:text-white">
      {/* Top Header */}
      <Header
        title="CareerForge"
        onOpenAICoach={() => setIsAICoachOpen(true)}
        onOpenProfile={() => setActiveTab('profile')}
        readinessScore={68}
      />

      {/* Main Content Area */}
      <main className="flex-1 pt-18 pb-20 overflow-x-hidden">
        {activeTab === 'home' && (
          <HomeDashboardView
            profile={profile}
            problems={problems}
            jobs={jobs}
            todayPlan={todayPlan}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenProblem={(p) => setActiveProblem(p)}
            onOpenAICoach={() => setIsAICoachOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onOpenEditModal={() => setIsEditProfileOpen(true)}
            onOpenProjectModal={(p) => setActiveProject(p)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            problems={problems}
            onOpenProblem={(p) => setActiveProblem(p)}
            onOpenAICoach={() => setIsAICoachOpen(true)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            categories={readinessCategories}
            todayPlan={todayPlan}
            onTogglePlanItem={handleTogglePlanItem}
            onOpenAICoach={() => setIsAICoachOpen(true)}
          />
        )}

        {activeTab === 'jobs' && (
          <JobsView
            jobs={jobs}
            selectedJobId={selectedJobId}
            onSelectJob={(id) => setSelectedJobId(id)}
            onOpenAICoach={() => setIsAICoachOpen(true)}
            onApplyJob={handleApplyJob}
          />
        )}

        {activeTab === 'roadmap' && <RoadmapView />}

        {activeTab === 'learn' && <LearnView />}

        {activeTab === 'projects' && (
          <div className="px-4 pb-8 max-w-xl mx-auto flex flex-col gap-4">
            <div className="pt-2">
              <h1 className="text-3xl font-extrabold text-[#0b1c30] tracking-tight">Portfolio Projects</h1>
              <p className="text-sm text-[#464553]">Production architectures and full-stack implementations.</p>
            </div>
            {profile.projects.map((proj) => (
              <div
                key={proj.id}
                onClick={() => setActiveProject(proj)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#e5eeff] cursor-pointer hover:border-[#1f108e]/30 transition-all"
              >
                <div
                  className="h-36 bg-cover bg-center relative"
                  style={{ backgroundImage: `url('${proj.imageUrl}')` }}
                >
                  <span className="absolute bottom-3 left-3 bg-[#1f108e] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {proj.badge}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-2">
                  <h3 className="text-base font-bold text-[#0b1c30]">{proj.title}</h3>
                  <p className="text-xs text-[#464553]">{proj.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {proj.techStack.map((t, i) => (
                      <span key={i} className="text-[10px] font-medium bg-[#e5eeff] text-[#1f108e] px-2 py-0.5 rounded">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'applications' && <ApplicationsView />}

        {activeTab === 'resume' && <ResumeView profile={profile} />}

        {activeTab === 'interviews' && <InterviewView />}
      </main>

      {/* Persistent Bottom Navigation */}
      <BottomNav activeTab={activeTab} onSelectTab={(tab) => setActiveTab(tab)} />

      {/* AI Coach Drawer */}
      <AICoachDrawer
        isOpen={isAICoachOpen}
        onClose={() => setIsAICoachOpen(false)}
        profile={profile}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        profile={profile}
        onSave={handleUpdateProfile}
      />

      {/* Interactive LeetCode-style Problem Solver Modal */}
      <ProblemSolverModal
        problem={activeProblem}
        onClose={() => setActiveProblem(null)}
        onSolveSuccess={handleProblemSolved}
      />

      {/* Project Details Modal */}
      <ProjectDetailsModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </div>
  );
}
