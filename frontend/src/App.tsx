import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AudioLibraryPage } from './pages/AudioLibraryPage';
import { CollectiveJapPage } from './pages/CollectiveJapPage';
import { GranthLibraryPage } from './pages/GranthLibraryPage';
import { GranthReaderPage } from './pages/GranthReaderPage';
import { GranthSearchPage } from './pages/GranthSearchPage';
import { HomePage } from './pages/HomePage';
import { JournalPage } from './pages/JournalPage';
import { NaamJapPage } from './pages/NaamJapPage';
import { PanchangPage } from './pages/PanchangPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuizPage } from './pages/QuizPage';
import { RemindersPage } from './pages/RemindersPage';
import { SankalpPage } from './pages/SankalpPage';
import { useAppStore } from './stores/useAppStore';

export function App() {
  const hydrate = useAppStore((s) => s.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/jap" element={<NaamJapPage />} />
          <Route path="/granth" element={<GranthLibraryPage />} />
          <Route path="/granth/:id" element={<GranthReaderPage />} />
          <Route path="/ai" element={<AiAssistantPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/sankalp" element={<SankalpPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/audio" element={<AudioLibraryPage />} />
          <Route path="/panchang" element={<PanchangPage />} />
          <Route path="/groups" element={<CollectiveJapPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/search" element={<GranthSearchPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
