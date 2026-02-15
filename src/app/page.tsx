'use client';

import { useState, useEffect, useMemo } from 'react';
import { CommitCard } from '@/components/CommitCard';
import { FileUpload } from '@/components/FileUpload';
import { StatsView } from '@/components/StatsView';
import { Toast } from '@/components/Toast';
import { askAI } from '@/lib/ai';
import { cn, exportToCSV } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Settings, 
  GitCommit, 
  Search, 
  Trash2, 
  Download, 
  Plus, 
  Loader2,
  User,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export interface Commit {
  id: string;
  hash: string;
  message: string;
  author: string;
  date: string;
  filesChanged: number;
  linesAdded: number;
  linesDeleted: number;
  category: 'Feature' | 'Bug' | 'Tech Debt' | 'Uncategorized';
  confidenceScore: number;
  timeSpent: number;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'settings'>('home');
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'category' | 'confidence'>('date');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [userName, setUserName] = useState('Developer');
  const [darkMode, setDarkMode] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ message: '', author: '', hash: '' });
  const [formErrors, setFormErrors] = useState({ message: '', author: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const initialCommits: Commit[] = [
      {
        id: '1',
        hash: '8f3d2a1b',
        message: 'Implement neural network optimization layer for real-time processing of sensor data streams',
        author: 'Sarah Chen',
        date: '2024-03-15T14:30:00Z',
        filesChanged: 12,
        linesAdded: 450,
        linesDeleted: 120,
        category: 'Feature',
        confidenceScore: 0.94,
        timeSpent: 240
      },
      {
        id: '2',
        hash: '9e4f3b2c',
        message: 'Fix critical memory leak in async handler causing crashes under high load conditions',
        author: 'Marcus Johnson',
        date: '2024-03-14T09:15:00Z',
        filesChanged: 3,
        linesAdded: 45,
        linesDeleted: 89,
        category: 'Bug',
        confidenceScore: 0.98,
        timeSpent: 120
      },
      {
        id: '3',
        hash: '7d2e1a9f',
        message: 'Refactor legacy authentication module to use modern JWT patterns and remove deprecated methods',
        author: 'Alex Rivera',
        date: '2024-03-13T16:45:00Z',
        filesChanged: 8,
        linesAdded: 320,
        linesDeleted: 410,
        category: 'Tech Debt',
        confidenceScore: 0.91,
        timeSpent: 180
      },
      {
        id: '4',
        hash: '6c1d9e8a',
        message: 'Add comprehensive dark mode toggle with system preference detection and theme persistence',
        author: 'Priya Patel',
        date: '2024-03-12T11:20:00Z',
        filesChanged: 15,
        linesAdded: 280,
        linesDeleted: 45,
        category: 'Feature',
        confidenceScore: 0.89,
        timeSpent: 200
      },
      {
        id: '5',
        hash: '5b0c8d7e',
        message: 'Resolve race condition in database write operations affecting concurrent user sessions',
        author: 'James Wilson',
        date: '2024-03-11T14:00:00Z',
        filesChanged: 4,
        linesAdded: 67,
        linesDeleted: 23,
        category: 'Bug',
        confidenceScore: 0.95,
        timeSpent: 150
      },
      {
        id: '6',
        hash: '4a9b7c6d',
        message: 'Update third-party dependencies and remove deprecated API calls from core modules',
        author: 'Elena Kowalski',
        date: '2024-03-10T09:30:00Z',
        filesChanged: 2,
        linesAdded: 45,
        linesDeleted: 120,
        category: 'Tech Debt',
        confidenceScore: 0.87,
        timeSpent: 90
      },
      {
        id: '7',
        hash: '3f8a6b5c',
        message: 'Implement WebSocket connection manager for live data streaming and real-time updates',
        author: 'David Kim',
        date: '2024-03-09T13:15:00Z',
        filesChanged: 9,
        linesAdded: 520,
        linesDeleted: 80,
        category: 'Feature',
        confidenceScore: 0.92,
        timeSpent: 300
      },
      {
        id: '8',
        hash: '2e79a4b3',
        message: 'Fix responsive layout issues on mobile viewports causing horizontal overflow',
        author: 'Olivia Martinez',
        date: '2024-03-08T10:45:00Z',
        filesChanged: 6,
        linesAdded: 89,
        linesDeleted: 134,
        category: 'Bug',
        confidenceScore: 0.88,
        timeSpent: 110
      },
      {
        id: '9',
        hash: '1d6892a1',
        message: 'Extract reusable dashboard components from monolithic view to improve maintainability',
        author: 'Ryan Thompson',
        date: '2024-03-07T15:30:00Z',
        filesChanged: 11,
        linesAdded: 340,
        linesDeleted: 290,
        category: 'Tech Debt',
        confidenceScore: 0.90,
        timeSpent: 210
      },
      {
        id: '10',
        hash: '9c5781f9',
        message: 'Add export functionality for generating CSV and PDF reports from commit history',
        author: 'Sophie Anderson',
        date: '2024-03-06T11:00:00Z',
        filesChanged: 7,
        linesAdded: 256,
        linesDeleted: 40,
        category: 'Feature',
        confidenceScore: 0.93,
        timeSpent: 180
      },
      {
        id: '11',
        hash: '8b4670e8',
        message: 'Correct calculation error in time tracking algorithm that was underestimating durations',
        author: 'Michael Chang',
        date: '2024-03-05T09:45:00Z',
        filesChanged: 3,
        linesAdded: 34,
        linesDeleted: 56,
        category: 'Bug',
        confidenceScore: 0.96,
        timeSpent: 130
      },
      {
        id: '12',
        hash: '7a3569d7',
        message: 'Optimize database queries with proper indexing for faster analytics generation',
        author: 'Emma Davis',
        date: '2024-03-04T14:20:00Z',
        filesChanged: 5,
        linesAdded: 78,
        linesDeleted: 23,
        category: 'Tech Debt',
        confidenceScore: 0.85,
        timeSpent: 160
      }
    ];

    const saved = localStorage.getItem('commits');
    const savedUser = localStorage.getItem('userName');
    const savedDark = localStorage.getItem('darkMode');
    
    if (saved) {
      try {
        setCommits(JSON.parse(saved));
      } catch {
        setCommits(initialCommits);
      }
    } else {
      setCommits(initialCommits);
    }
    
    if (savedUser) setUserName(savedUser);
    if (savedDark) setDarkMode(savedDark === 'true');
    
    setTimeout(() => setLoading(false), 500);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('commits', JSON.stringify(commits));
    }
  }, [commits, loading]);

  useEffect(() => {
    localStorage.setItem('userName', userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const parseGitLog = (content: string): Partial<Commit>[] => {
    const commits: Partial<Commit>[] = [];
    const lines = content.split('\n');
    let currentCommit: Partial<Commit> | null = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith('commit ')) {
        if (currentCommit) commits.push(currentCommit);
        currentCommit = {
          id: Math.random().toString(36).substr(2, 9),
          hash: line.split(' ')[1].substring(0, 8),
          category: 'Uncategorized',
          confidenceScore: 0,
          timeSpent: 60
        };
      } else if (line.startsWith('Author: ') && currentCommit) {
        currentCommit.author = line.replace('Author: ', '').split('<')[0].trim();
      } else if (line.startsWith('Date: ') && currentCommit) {
        currentCommit.date = new Date(line.replace('Date: ', '').trim()).toISOString();
      } else if (line.trim() && !line.startsWith('diff ') && !line.startsWith('index ') && !line.startsWith('---') && !line.startsWith('+++') && !line.startsWith('@@') && currentCommit && !currentCommit.message) {
        currentCommit.message = line.trim();
      } else if (line.match(/^\d+\s+\d+\s+/) && currentCommit) {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 3) {
          const added = parseInt(parts[0]) || 0;
          const deleted = parseInt(parts[1]) || 0;
          currentCommit.linesAdded = (currentCommit.linesAdded || 0) + added;
          currentCommit.linesDeleted = (currentCommit.linesDeleted || 0) + deleted;
          currentCommit.filesChanged = (currentCommit.filesChanged || 0) + 1;
        }
      }
    }
    
    if (currentCommit) commits.push(currentCommit);
    return commits;
  };

  const handleAnalyze = async () => {
    const uncategorized = commits.filter(c => c.category === 'Uncategorized');
    if (uncategorized.length === 0) {
      setToast({ message: 'No uncategorized commits to analyze', type: 'error' });
      return;
    }
    
    setAnalyzing(true);
    try {
      const systemPrompt = 'You are a commit classifier. Analyze the git commit message and classify it as exactly one of: Feature, Bug, or Tech Debt. Respond with only the category name and a confidence score from 0.0 to 1.0 separated by a pipe symbol, like "Feature|0.95". Be concise.';
      
      const updatedCommits = await Promise.all(commits.map(async (commit) => {
        if (commit.category !== 'Uncategorized') return commit;
        
        try {
          const result = await askAI(`Commit message: "${commit.message}"`, systemPrompt);
          const [category, score] = result.split('|');
          const validCategory = ['Feature', 'Bug', 'Tech Debt'].includes(category?.trim()) 
            ? category.trim() as 'Feature' | 'Bug' | 'Tech Debt'
            : 'Uncategorized';
          const confidence = parseFloat(score) || 0.5;
          
          return {
            ...commit,
            category: validCategory,
            confidenceScore: confidence
          };
        } catch {
          return commit;
        }
      }));
      
      setCommits(updatedCommits);
      setToast({ message: `Analyzed ${uncategorized.length} commits successfully`, type: 'success' });
    } catch (error) {
      setToast({ message: 'Analysis failed. Please try again.', type: 'error' });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileUpload = (content: string) => {
    try {
      const parsed = parseGitLog(content);
      if (parsed.length === 0) {
        setToast({ message: 'No commits found in file', type: 'error' });
        return;
      }
      
      const newCommits = parsed.map(c => ({
        ...c,
        id: c.id || Math.random().toString(36).substr(2, 9),
        category: 'Uncategorized' as const,
        confidenceScore: 0,
        timeSpent: 60
      })) as Commit[];
      
      setCommits(prev => [...newCommits, ...prev]);
      setToast({ message: `Imported ${newCommits.length} commits`, type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to parse git log', type: 'error' });
    }
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      setCommits(prev => prev.filter(c => c.id !== id));
      setDeletingId(null);
      setToast({ message: 'Commit removed', type: 'success' });
    }, 300);
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all commits?')) {
      setCommits([]);
      setToast({ message: 'All commits cleared', type: 'success' });
    }
  };

  const validateForm = () => {
    const errors = { message: '', author: '' };
    if (!formData.message.trim()) errors.message = 'Message is required';
    if (!formData.author.trim()) errors.author = 'Author is required';
    setFormErrors(errors);
    return !errors.message && !errors.author;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setTimeout(() => {
      const newCommit: Commit = {
        id: Math.random().toString(36).substr(2, 9),
        hash: formData.hash || Math.random().toString(16).substr(2, 8),
        message: formData.message,
        author: formData.author,
        date: new Date().toISOString(),
        filesChanged: 1,
        linesAdded: 10,
        linesDeleted: 0,
        category: 'Uncategorized',
        confidenceScore: 0,
        timeSpent: 60
      };
      setCommits(prev => [newCommit, ...prev]);
      setFormData({ message: '', author: '', hash: '' });
      setShowForm(false);
      setIsSubmitting(false);
      setToast({ message: 'Commit added successfully', type: 'success' });
    }, 500);
  };

  const handleExportCSV = () => {
    if (commits.length === 0) {
      setToast({ message: 'No data to export', type: 'error' });
      return;
    }
    exportToCSV(commits, `commits-${new Date().toISOString().split('T')[0]}.csv`);
    setToast({ message: 'CSV exported successfully', type: 'success' });
  };

  const handleExportJSON = () => {
    if (commits.length === 0) {
      setToast({ message: 'No data to export', type: 'error' });
      return;
    }
    const dataStr = JSON.stringify(commits, null, 2);
    navigator.clipboard.writeText(dataStr);
    setToast({ message: 'JSON copied to clipboard', type: 'success' });
  };

  const filteredCommits = useMemo(() => {
    let filtered = commits.filter(c => 
      c.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.hash.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    return filtered.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'category') return a.category.localeCompare(b.category);
      if (sortBy === 'confidence') return b.confidenceScore - a.confidenceScore;
      return 0;
    });
  }, [commits, searchQuery, sortBy]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="space-y-4 w-64">
          <div className="h-8 bg-cyan-500/20 rounded animate-pulse" />
          <div className="h-32 bg-cyan-500/10 rounded animate-pulse" />
          <div className="h-32 bg-cyan-500/10 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex">
      <aside className="w-60 bg-gray-900/80 border-r border-cyan-500/30 flex-shrink-0 flex flex-col">
        <div className="h-12 flex items-center px-4 border-b border-cyan-500/30">
          <GitCommit className="w-5 h-5 text-cyan-400 mr-2" />
          <span className="font-bold text-cyan-50 text-sm tracking-tight">CommitCategorizer</span>
        </div>
        
        <nav className="flex-1 py-4 px-3 space-y-1">
          <button
            onClick={() => setActiveTab('home')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'home' 
                ? 'bg-cyan-500/10 text-cyan-400' 
                : 'text-cyan-600 hover:bg-cyan-500/5 hover:text-cyan-400'
            )}
          >
            <GitCommit className="w-4 h-4" />
            Commits
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'dashboard' 
                ? 'bg-cyan-500/10 text-cyan-400' 
                : 'text-cyan-600 hover:bg-cyan-500/5 hover:text-cyan-400'
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'settings' 
                ? 'bg-cyan-500/10 text-cyan-400' 
                : 'text-cyan-600 hover:bg-cyan-500/5 hover:text-cyan-400'
            )}
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </nav>
        
        <div className="p-4 border-t border-cyan-500/30">
          <div className="flex items-center gap-3 text-xs text-cyan-600">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
              {userName[0]?.toUpperCase() || 'D'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-cyan-50 font-medium truncate">{userName}</p>
              <p className="truncate">Developer</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-12 border-b border-cyan-500/30 flex items-center justify-between px-6 bg-gray-900/50">
          <h1 className="text-sm font-medium text-cyan-50">
            {activeTab === 'home' && 'Commit History'}
            {activeTab === 'dashboard' && 'Analytics Dashboard'}
            {activeTab === 'settings' && 'Settings'}
          </h1>
          
          <div className="flex items-center gap-3">
            {activeTab === 'home' && (
              <>
                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded hover:bg-cyan-500/30 transition-colors disabled:opacity-50"
                >
                  {analyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                  {analyzing ? 'Analyzing...' : 'AI Classify'}
                </button>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded hover:bg-cyan-500/30 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  Add
                </button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {activeTab === 'home' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <FileUpload onUpload={handleFileUpload} />
              
              {showForm && (
                <form onSubmit={handleSubmit} className="bg-gray-900/80 border border-cyan-500/30 rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-cyan-400 mb-1.5">Commit Message *</label>
                      <input
                        type="text"
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        placeholder="e.g., Fix authentication bug in login flow"
                        className={cn(
                          'w-full h-8 px-3 text-sm bg-black border rounded-md focus:outline-none transition-colors',
                          formErrors.message 
                            ? 'border-pink-500 focus:border-pink-500' 
                            : 'border-cyan-500/30 focus:border-cyan-400'
                        )}
                      />
                      {formErrors.message && (
                        <p className="mt-1 text-xs text-pink-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {formErrors.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-cyan-400 mb-1.5">Author *</label>
                      <input
                        type="text"
                        value={formData.author}
                        onChange={(e) => setFormData({...formData, author: e.target.value})}
                        placeholder="e.g., Sarah Chen"
                        className={cn(
                          'w-full h-8 px-3 text-sm bg-black border rounded-md focus:outline-none transition-colors',
                          formErrors.author 
                            ? 'border-pink-500 focus:border-pink-500' 
                            : 'border-cyan-500/30 focus:border-cyan-400'
                        )}
                      />
                      {formErrors.author && (
                        <p className="mt-1 text-xs text-pink-400 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {formErrors.author}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-4 py-2 text-xs font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-4 py-2 text-xs font-medium bg-cyan-500 text-black rounded hover:bg-cyan-400 transition-colors disabled:opacity-50"
                    >
                      {isSubmitting ? 'Adding...' : 'Add Commit'}
                    </button>
                  </div>
                </form>
              )}
              
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="relative w-full sm:w-96">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-600" />
                  <input
                    type="text"
                    placeholder="Search commits..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-8 pl-9 pr-3 text-sm bg-gray-900/50 border border-cyan-500/30 rounded-md focus:border-cyan-400 focus:outline-none transition-colors text-cyan-50 placeholder:text-cyan-700"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-cyan-600">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="h-8 px-2 text-xs bg-gray-900/50 border border-cyan-500/30 rounded-md focus:border-cyan-400 focus:outline-none text-cyan-50"
                  >
                    <option value="date">Date</option>
                    <option value="category">Category</option>
                    <option value="confidence">Confidence</option>
                  </select>
                  <button
                    onClick={handleClearAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-pink-400 hover:bg-pink-500/10 rounded transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                </div>
              </div>
              
              {filteredCommits.length === 0 ? (
                <div className="text-center py-16 bg-gray-900/30 border border-cyan-500/20 rounded-lg border-dashed">
                  <GitCommit className="w-12 h-12 text-cyan-800 mx-auto mb-3" />
                  <p className="text-sm text-cyan-400 mb-1">No commits found</p>
                  <p className="text-xs text-cyan-600">Upload a git log file or add commits manually to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredCommits.map((commit) => (
                    <CommitCard
                      key={commit.id}
                      commit={commit}
                      onDelete={handleDelete}
                      isDeleting={deletingId === commit.id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto">
              <StatsView commits={commits} />
            </div>
          )}
          
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-gray-900/80 border border-cyan-500/30 rounded-lg p-6">
                <h2 className="text-sm font-medium text-cyan-50 mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-cyan-400" />
                  Profile Settings
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-cyan-400 mb-1.5">Display Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full h-8 px-3 text-sm bg-black border border-cyan-500/30 rounded-md focus:border-cyan-400 focus:outline-none transition-colors text-cyan-50"
                    />
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm text-cyan-50">Dark Mode</p>
                      <p className="text-xs text-cyan-600">Toggle between dark and light themes</p>
                    </div>
                    <button
                      onClick={() => setDarkMode(!darkMode)}
                      className={cn(
                        'w-11 h-6 rounded-full transition-colors relative',
                        darkMode ? 'bg-cyan-500' : 'bg-gray-700'
                      )}
                    >
                      <div className={cn(
                        'absolute top-1 left-1 w-4 h-4 rounded-full bg-black transition-transform',
                        darkMode ? 'translate-x-5' : 'translate-x-0'
                      )} />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/80 border border-cyan-500/30 rounded-lg p-6">
                <h2 className="text-sm font-medium text-cyan-50 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  Data Export
                </h2>
                <div className="space-y-3">
                  <button
                    onClick={handleExportCSV}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm bg-black border border-cyan-500/30 rounded-md hover:border-cyan-500/50 transition-colors group"
                  >
                    <span className="text-cyan-300">Export as CSV</span>
                    <Download className="w-4 h-4 text-cyan-600 group-hover:text-cyan-400" />
                  </button>
                  <button
                    onClick={handleExportJSON}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm bg-black border border-cyan-500/30 rounded-md hover:border-cyan-500/50 transition-colors group"
                  >
                    <span className="text-cyan-300">Copy JSON to Clipboard</span>
                    <Download className="w-4 h-4 text-cyan-600 group-hover:text-cyan-400" />
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-900/80 border border-cyan-500/30 rounded-lg p-6">
                <h2 className="text-sm font-medium text-cyan-50 mb-2">About</h2>
                <p className="text-xs text-cyan-600 leading-relaxed">
                  CommitCategorizer uses AI to analyze your git history and classify commits into Features, Bugs, and Tech Debt. 
                  Generate accurate time reports for client billing and productivity analytics.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
      
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}