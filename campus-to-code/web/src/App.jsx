import { HashRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/lib/theme';
import { ProgressProvider } from '@/lib/store';
import Shell from '@/components/Shell';
import Today from '@/pages/Today';
import Skills from '@/pages/Skills';
import Cards from '@/pages/Cards';
import Progress from '@/pages/Progress';
import Plan from '@/pages/Plan';
import Library from '@/pages/Library';
import News from '@/pages/News';
import Account from '@/pages/Account';
import Welcome from '@/pages/Welcome';
import Learn from '@/pages/Learn';
import Subject from '@/pages/Subject';
import Topic from '@/pages/Topic';
import Roadmap from '@/pages/Roadmap';
import Careers from '@/pages/Careers';
import Practice from './pages/Practice';
import CodeLab from './pages/CodeLab';
import Quests from './pages/Quests';
import ScrollTop from '@/components/ScrollTop';

// Hash routes keep deep links working on any static host, including GitHub Pages.
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ProgressProvider>
          <HashRouter>
            <ScrollTop />
            <Shell>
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
                <Route path="*" element={<Today />} />
              </Routes>
            </Shell>
          </HashRouter>
        </ProgressProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
