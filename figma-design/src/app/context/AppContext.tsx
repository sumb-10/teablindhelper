import { createContext, useContext, useState, ReactNode } from 'react';
import { MOCK_KITS, INITIAL_SUBMISSIONS, Kit, Submission } from '../data/mockData';

interface User {
  email: string;
  nickname: string;
}

interface AppContextType {
  user: User | null;
  login: () => void;
  logout: () => void;
  updateNickname: (nickname: string) => void;
  registeredKitIds: string[];
  registerKit: (kitId: string) => void;
  submissions: Submission[];
  addSubmission: (submission: Submission) => void;
  kits: Kit[];
  authenticatedCreatorSlugs: string[];
  authenticateCreatorSlug: (slug: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>({
    email: 'user@gmail.com',
    nickname: 'daramtea',
  });
  const [registeredKitIds, setRegisteredKitIds] = useState<string[]>(['spring2026', 'ethiopia']);
  const [submissions, setSubmissions] = useState<Submission[]>(INITIAL_SUBMISSIONS);
  const [authenticatedCreatorSlugs, setAuthenticatedCreatorSlugs] = useState<string[]>([]);

  const login = () => setUser({ email: 'user@gmail.com', nickname: 'daramtea' });
  const logout = () => setUser(null);
  const updateNickname = (nickname: string) =>
    setUser(prev => (prev ? { ...prev, nickname } : null));

  const registerKit = (kitId: string) => {
    if (!registeredKitIds.includes(kitId)) {
      setRegisteredKitIds(prev => [...prev, kitId]);
    }
  };

  const addSubmission = (submission: Submission) => {
    setSubmissions(prev => {
      const idx = prev.findIndex(s => s.code === submission.code);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = submission;
        return next;
      }
      return [...prev, submission];
    });
  };

  const authenticateCreatorSlug = (slug: string) => {
    setAuthenticatedCreatorSlugs(prev =>
      prev.includes(slug) ? prev : [...prev, slug]
    );
  };

  return (
    <AppContext.Provider
      value={{
        user, login, logout, updateNickname,
        registeredKitIds, registerKit,
        submissions, addSubmission,
        kits: MOCK_KITS,
        authenticatedCreatorSlugs, authenticateCreatorSlug,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
