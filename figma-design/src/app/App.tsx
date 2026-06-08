import { ReactNode } from 'react';
import { HashRouter, Routes, Route } from 'react-router';
import { AppProvider } from './context/AppContext';
import { BottomNav } from './components/BottomNav';
import { HomePage } from './components/pages/HomePage';
import { KitRegistrationPage } from './components/pages/KitRegistrationPage';
import { PreEvalPage } from './components/pages/PreEvalPage';
import { EvalFormPage } from './components/pages/EvalFormPage';
import { SubmitCompletePage } from './components/pages/SubmitCompletePage';
import { HistoryPage } from './components/pages/HistoryPage';
import { KitDetailPage } from './components/pages/KitDetailPage';
import { FullHistoryPage } from './components/pages/FullHistoryPage';
import { RequestPage } from './components/pages/RequestPage';
import { MyPage } from './components/pages/MyPage';
import { CreatorResultAuthPage } from './components/pages/CreatorResultAuthPage';
import { CreatorResultPage } from './components/pages/CreatorResultPage';
import { AdminPage } from './components/pages/AdminPage';

function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="size-full bg-white">
      {children}
      <BottomNav />
    </div>
  );
}

function NoNavLayout({ children }: { children: ReactNode }) {
  return (
    <div className="size-full bg-white">
      {children}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          {/* Pages with bottom navigation */}
          <Route path="/" element={<AppLayout><HomePage /></AppLayout>} />
          <Route path="/request" element={<AppLayout><RequestPage /></AppLayout>} />
          <Route path="/history" element={<AppLayout><HistoryPage /></AppLayout>} />
          <Route path="/history/kit/:kitId" element={<AppLayout><KitDetailPage /></AppLayout>} />
          <Route path="/history/all" element={<AppLayout><FullHistoryPage /></AppLayout>} />
          <Route path="/mypage" element={<AppLayout><MyPage /></AppLayout>} />

          {/* Pages without bottom navigation */}
          <Route path="/kit/register" element={<NoNavLayout><KitRegistrationPage /></NoNavLayout>} />
          <Route path="/eval/pre/:code" element={<NoNavLayout><PreEvalPage /></NoNavLayout>} />
          <Route path="/eval/form/:code" element={<NoNavLayout><EvalFormPage /></NoNavLayout>} />
          <Route path="/eval/complete/:code" element={<NoNavLayout><SubmitCompletePage /></NoNavLayout>} />
          <Route path="/creator/result/:slug/auth" element={<NoNavLayout><CreatorResultAuthPage /></NoNavLayout>} />
          <Route path="/creator/result/:slug" element={<NoNavLayout><CreatorResultPage /></NoNavLayout>} />
          <Route path="/admin" element={<NoNavLayout><AdminPage /></NoNavLayout>} />
        </Routes>
      </HashRouter>
    </AppProvider>
  );
}
