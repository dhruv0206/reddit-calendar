// Global state management using Zustand
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Default sample data
const defaultCompany = {
  name: 'Slideforge',
  website: 'slideforge.ai',
  description: 'Slideforge is an AI-powered presentation and storytelling tool that turns outlines or rough notes into polished slide decks.',
  subreddits: ['r/PowerPoint', 'r/ClaudeAI', 'r/Canva'],
  postsPerWeek: 3,
};

const defaultPersonas = [
  {
    id: '1',
    username: 'riley_ops',
    info: 'I am Riley Hart, the head of operations at a SaaS startup that has grown fast. I spend a lot of time making presentations for investors and team updates.',
  },
  {
    id: '2',
    username: 'jordan_consults',
    info: 'I am Jordan Brooks, an independent consultant who works mostly with early-stage startups. I create pitch decks and strategy presentations weekly.',
  },
  {
    id: '3',
    username: 'emily_econ',
    info: 'I am Emily Chen, a senior majoring in economics at a big state university. I make presentations for classes and my part-time research assistant job.',
  },
  {
    id: '4',
    username: 'alex_sells',
    info: 'I am Alex Ramirez, the head of sales at a mid-market SaaS company. I create sales decks and training materials for my team.',
  },
  {
    id: '5',
    username: 'priya_pm',
    info: 'I am Priya Nandakumar, a product manager at a tech company where prioritization and stakeholder communication are key.',
  },
];

const defaultKeywords = [
  { id: 'K1', keyword: 'best ai presentation maker' },
  { id: 'K2', keyword: 'ai slide deck tool' },
  { id: 'K3', keyword: 'pitch deck generator' },
  { id: 'K4', keyword: 'alternatives to PowerPoint' },
  { id: 'K5', keyword: 'how to make slides faster' },
  { id: 'K6', keyword: 'design help for slides' },
  { id: 'K7', keyword: 'Canva alternative for presentations' },
  { id: 'K8', keyword: 'Claude vs Slideforge' },
  { id: 'K9', keyword: 'best tool for business decks' },
  { id: 'K10', keyword: 'automate my presentations' },
  { id: 'K11', keyword: 'need help with pitch deck' },
  { id: 'K12', keyword: 'tools for consultants' },
  { id: 'K13', keyword: 'tools for startups' },
  { id: 'K14', keyword: 'best ai design tool' },
  { id: 'K15', keyword: 'Google Slides alternative' },
  { id: 'K16', keyword: 'best storytelling tool' },
];

export const useStore = create(
  persist(
    (set, get) => ({
      // API Settings
      geminiApiKey: '',
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),

      // Company data
      company: defaultCompany,
      setCompany: (company) => set({ company }),
      updateCompany: (updates) => set((state) => ({ company: { ...state.company, ...updates } })),

      // Personas
      personas: defaultPersonas,
      setPersonas: (personas) => set({ personas }),
      addPersona: (persona) =>
        set((state) => ({
          personas: [...state.personas, { ...persona, id: Date.now().toString() }],
        })),
      updatePersona: (id, updates) =>
        set((state) => ({
          personas: state.personas.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        })),
      removePersona: (id) =>
        set((state) => ({
          personas: state.personas.filter((p) => p.id !== id),
        })),

      // Keywords
      keywords: defaultKeywords,
      setKeywords: (keywords) => set({ keywords }),
      addKeyword: (keyword) =>
        set((state) => ({
          keywords: [...state.keywords, { id: `K${state.keywords.length + 1}`, keyword }],
        })),
      removeKeyword: (id) =>
        set((state) => ({
          keywords: state.keywords.filter((k) => k.id !== id),
        })),

      // Generated calendars
      calendars: [],
      addCalendar: (calendar) =>
        set((state) => ({
          calendars: [...state.calendars, calendar],
        })),
      clearCalendars: () => set({ calendars: [] }),
      setCalendars: (calendars) => set({ calendars }),

      // UI State
      currentWeekIndex: 0,
      setCurrentWeekIndex: (index) => set({ currentWeekIndex: index }),
      isGenerating: false,
      setIsGenerating: (val) => set({ isGenerating: val }),
      generationProgress: null,
      setGenerationProgress: (progress) => set({ generationProgress: progress }),

      // Settings
      useAI: true,
      setUseAI: (val) => set({ useAI: val }),

      // Reset to defaults
      resetToDefaults: () =>
        set({
          company: defaultCompany,
          personas: defaultPersonas,
          keywords: defaultKeywords,
          calendars: [],
          currentWeekIndex: 0,
        }),
    }),
    {
      name: 'reddit-calendar-storage',
      partialize: (state) => ({
        geminiApiKey: state.geminiApiKey,
        company: state.company,
        personas: state.personas,
        keywords: state.keywords,
        useAI: state.useAI,
      }),
    }
  )
);

export default useStore;
