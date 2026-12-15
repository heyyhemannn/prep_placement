import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/lib/theme';
import { ProgressProvider } from '@/lib/store';
import Shell from '@/components/Shell';
import Today from '@/pages/Today';
const Skills = lazy(() => import('@/pages/Skills'));
const Cards = lazy(() => import('@/pages/Cards'));
const Progress = lazy(() => import('@/pages/Progress'));
const Plan = lazy(() => import('@/pages/Plan'));
const Library = lazy(() => import('@/pages/Library'));
const News = lazy(() => import('@/pages/News'));
const Account = lazy(() => import('@/pages/Account'));
const Welcome = lazy(() => import('@/pages/Welcome'));
const Learn = lazy(() => import('@/pages/Learn'));
const Subject = lazy(() => import('@/pages/Subject'));
const Topic = lazy(() => import('@/pages/Topic'));
const Roadmap = lazy(() => import('@/pages/Roadmap'));
const Careers = lazy(() => import('@/pages/Careers'));
const Practice = lazy(() => import('./pages/Practice'));
const CodeLab = lazy(() => import('./pages/CodeLab'));
const Quests = lazy(() => import('./pages/Quests'));
import ScrollTop from '@/components/ScrollTop';
const Module = lazy(() => import('@/pages/Module'));
const StudyTopic = lazy(() => import('@/pages/StudyTopic'));
const Reviews = lazy(() => import('@/pages/Reviews'));
const Problems = lazy(() => import('@/pages/Problems'));
const Problem = lazy(() => import('@/pages/Problem'));
const Mock = lazy(() => import('@/pages/Mock'));
const Leaderboard = lazy(() => import('@/pages/Leaderboard'));
const Live = lazy(() => import('@/pages/Live'));
const Exams = lazy(() => import('@/pages/Exams'));
const ExamMock = lazy(() => import('@/pages/ExamMock'));
const DailyMix = lazy(() => import('@/pages/DailyMix'));

// Hash routes keep deep links working on any static host, including GitHub Pages.
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ProgressProvider>
          <HashRouter>
            <ScrollTop />
            <Shell>
              <Suspense fallback={<div className="page" aria-busy="true"><div className="card skeleton" style={{ height: 220 }} /></div>}>
              <Routes>
                <Route path="/" element={<Today />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/cards" element={<Cards />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/plan" element={<Plan />} />
                <Route path="/library" element={<Library />} />
                <Route path="/news" element={<News />} />
                <Route path="/account" element={<Account />} />
                <Route path="/welcome" element={<Welcome />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="/learn/:key" element={<Subject />} />
                <Route path="/topic/:track/:i" element={<Topic />} />
                <Route path="/roadmap/:track" element={<Roadmap />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/practice" element={<Practice />} />
                <Route path="/code" element={<CodeLab />} />
                <Route path="/code/:i" element={<CodeLab />} />
                <Route path="/quests" element={<Quests />} />
                <Route path="/quests/:area" element={<Quests />} />
                <Route path="/quests/m/:id" element={<Quests />} />
                <Route path="/quests/c/:cid" element={<Quests />} />
                <Route path="/m/:id" element={<Module />} />
                <Route path="/m/:id/:topic" element={<StudyTopic />} />
                <Route path="/review" element={<Reviews />} />
                <Route path="/problems" element={<Problems />} />
                <Route path="/problems/:id" element={<Problem />} />
                <Route path="/mock" element={<Mock />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/live" element={<Live />} />
                <Route path="/exams" element={<Exams />} />
                <Route path="/exams/:id" element={<Exams />} />
                <Route path="/exams/:id/mock/:part" element={<ExamMock />} />
                <Route path="/daily" element={<DailyMix />} />
                <Route path="/drill/:key" element={<DailyMix />} />
                <Route path="*" element={<Today />} />
              </Routes>
              </Suspense>
            </Shell>
          </HashRouter>
        </ProgressProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
