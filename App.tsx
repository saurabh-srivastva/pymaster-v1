
import React, { useState, useEffect, useMemo } from 'react';
import { CHALLENGES, CATEGORY_COLORS } from './constants';
import { Category, Challenge, UserStats } from './types';
import { runPythonCode, getPyodide } from './services/pyodideService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { 
  Terminal, 
  Code, 
  CheckCircle2, 
  Circle, 
  LayoutDashboard, 
  Play, 
  Search, 
  Menu, 
  X, 
  BookOpen, 
  Trophy,
  Loader2,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'challenges' | 'editor'>('dashboard');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [stats, setStats] = useState<UserStats>({ solvedIds: [], lastActive: '', totalTimeSeconds: 0 });
  const [isPyodideLoading, setIsPyodideLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Load progress
  useEffect(() => {
    const saved = localStorage.getItem('py_master_progress');
    if (saved) {
      setStats(JSON.parse(saved));
    }
    
    getPyodide().then(() => setIsPyodideLoading(false));
  }, []);

  const saveProgress = (challengeId: string) => {
    if (!stats.solvedIds.includes(challengeId)) {
      const newStats = {
        ...stats,
        solvedIds: [...stats.solvedIds, challengeId],
        lastActive: new Date().toISOString()
      };
      setStats(newStats);
      localStorage.setItem('py_master_progress', JSON.stringify(newStats));
    }
  };

  const handleRunCode = async () => {
    setIsExecuting(true);
    setError("");
    setOutput("Executing...");
    const result = await runPythonCode(code);
    setIsExecuting(false);
    if (result.error) {
      setError(result.error);
      setOutput("");
    } else {
      setOutput(result.output || "Program finished with no output.");
      if (selectedChallenge) {
        saveProgress(selectedChallenge.id);
      }
    }
  };

  const selectChallenge = (ch: Challenge) => {
    setSelectedChallenge(ch);
    setCode(ch.initialCode || "");
    setOutput("");
    setError("");
    setActiveTab('editor');
    setIsSidebarOpen(false);
  };

  const filteredChallenges = useMemo(() => {
    return CHALLENGES.filter(c => 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const dashboardStats = useMemo(() => {
    const categoryCounts: Record<string, number> = {};
    const solvedCounts: Record<string, number> = {};
    
    Object.values(Category).forEach(cat => {
      categoryCounts[cat] = CHALLENGES.filter(c => c.category === cat).length;
      solvedCounts[cat] = CHALLENGES.filter(c => c.category === cat && stats.solvedIds.includes(c.id)).length;
    });

    const data = Object.keys(categoryCounts).map(cat => ({
      name: cat,
      total: categoryCounts[cat],
      solved: solvedCounts[cat],
      color: CATEGORY_COLORS[cat as Category]
    }));

    return data;
  }, [stats]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-slate-900 text-slate-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-200 ease-in-out z-50 flex flex-col shadow-xl`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Code size={24} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">PyMaster</h1>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setIsSidebarOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('challenges')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'challenges' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <BookOpen size={20} />
            <span className="font-medium">Challenges</span>
          </button>
          <button 
            onClick={() => {
              if (selectedChallenge) setActiveTab('editor');
              else alert("Select a challenge first!");
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeTab === 'editor' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <div className="flex items-center space-x-3">
              <Terminal size={20} />
              <span className="font-medium">Editor</span>
            </div>
            {isPyodideLoading && <Loader2 size={16} className="animate-spin opacity-50" />}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Global Progress</span>
              <span className="text-xs font-bold text-blue-400">{Math.round((stats.solvedIds.length / CHALLENGES.length) * 100)}%</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-500 ease-out"
                style={{ width: `${(stats.solvedIds.length / CHALLENGES.length) * 100}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-slate-500">{stats.solvedIds.length} / {CHALLENGES.length} Completed</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white overflow-hidden relative">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            <button className="lg:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-bold text-slate-800 capitalize">
              {activeTab === 'editor' && selectedChallenge ? selectedChallenge.title : activeTab}
            </h2>
          </div>

          <div className="flex items-center space-x-4">
            {activeTab === 'challenges' && (
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search challenges..."
                  className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500 w-48 md:w-64 transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
            <div className="hidden sm:flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-full">
              <Trophy size={16} className="text-amber-500" />
              <span className="text-sm font-bold text-slate-700">{stats.solvedIds.length} pts</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-100 rounded-2xl">
                      <TrendingUp className="text-blue-600" size={24} />
                    </div>
                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">+12% from last week</span>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-sm font-medium">Challenges Solved</h3>
                    <p className="text-3xl font-black text-slate-900 mt-1">{stats.solvedIds.length}</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                   <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-indigo-100 rounded-2xl">
                      <BookOpen className="text-indigo-600" size={24} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-sm font-medium">Remaining Topics</h3>
                    <p className="text-3xl font-black text-slate-900 mt-1">
                      {dashboardStats.filter(s => s.solved < s.total).length}
                    </p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                   <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-purple-100 rounded-2xl">
                      <Trophy className="text-purple-600" size={24} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-sm font-medium">Current Mastery</h3>
                    <p className="text-3xl font-black text-slate-900 mt-1">
                      {Math.floor((stats.solvedIds.length / CHALLENGES.length) * 100)}%
                    </p>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-6">Topic Breakdown</h3>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dashboardStats} layout="vertical">
                        <XAxis type="number" hide />
                        <YAxis 
                          type="category" 
                          dataKey="name" 
                          width={140} 
                          tick={{ fontSize: 11, fill: '#64748b' }} 
                        />
                        <Tooltip 
                          cursor={{ fill: 'transparent' }} 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="solved" stackId="a" barSize={12} radius={[0, 4, 4, 0]}>
                          {dashboardStats.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill="#3b82f6" />
                          ))}
                        </Bar>
                        <Bar dataKey="total" stackId="a" barSize={12} fill="#e2e8f0" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Category Completion</h3>
                  <p className="text-sm text-slate-500 mb-6">Visual representation of your coding path</p>
                  <div className="h-[300px] w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={dashboardStats}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="solved"
                          nameKey="name"
                        >
                           {dashboardStats.map((entry, index) => (
                            <Cell key={`cell-pie-${index}`} fill={["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444"][index % 5]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Challenges List Tab */}
          {activeTab === 'challenges' && (
            <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Python Learning Path</h3>
                  <p className="text-slate-500">Master Python step-by-step through 500+ hands-on exercises.</p>
                </div>
                <div className="flex items-center space-x-2 text-sm text-slate-500 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>500+ Challenges Loaded</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-12">
                {filteredChallenges.map(ch => (
                  <button 
                    key={ch.id}
                    onClick={() => selectChallenge(ch)}
                    className="group bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all text-left flex flex-col justify-between h-48 relative overflow-hidden"
                  >
                    {stats.solvedIds.includes(ch.id) && (
                      <div className="absolute top-2 right-2 text-green-500">
                        <CheckCircle2 size={24} fill="currentColor" className="text-green-50" />
                      </div>
                    )}
                    <div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md mb-3 inline-block border ${CATEGORY_COLORS[ch.category]}`}>
                        {ch.category}
                      </span>
                      <h4 className="text-slate-800 font-bold leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                        {ch.title}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center space-x-2 text-xs text-slate-400">
                        <Code size={14} />
                        <span>Basic Python</span>
                      </div>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                ))}
                {filteredChallenges.length === 0 && (
                  <div className="col-span-full py-20 text-center">
                    <Search size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-slate-500 font-medium">No challenges found matching "{searchQuery}"</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Editor Tab */}
          {activeTab === 'editor' && selectedChallenge && (
            <div className="h-full flex flex-col lg:flex-row gap-6 animate-in fade-in zoom-in-95 duration-300">
              {/* Challenge Details Panel */}
              <div className="lg:w-1/3 flex flex-col space-y-4">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex-1 overflow-y-auto">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md mb-4 inline-block border ${CATEGORY_COLORS[selectedChallenge.category]}`}>
                    {selectedChallenge.category}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mb-4">{selectedChallenge.title}</h3>
                  <div className="prose prose-slate prose-sm mb-6">
                    <p className="text-slate-600 leading-relaxed">{selectedChallenge.description}</p>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="flex items-center space-x-2 mb-2">
                      <BookOpen size={14} className="text-blue-500" />
                      <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">Hint</span>
                    </div>
                    <p className="text-xs text-slate-600 italic">
                      {selectedChallenge.hint || "Try to implement a clean function that takes an input and returns the expected result."}
                    </p>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-bold text-slate-800 flex items-center space-x-2">
                      <Terminal size={18} className="text-slate-400" />
                      <span>Input Output</span>
                    </h4>
                  </div>
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-900 rounded-xl font-mono text-xs text-slate-300">
                      <span className="text-slate-500 font-bold mr-2">INPUT:</span> "test string"
                    </div>
                    <div className="p-3 bg-slate-900 rounded-xl font-mono text-xs text-slate-300">
                      <span className="text-green-500 font-bold mr-2">EXPECTED:</span> "STRING TEST"
                    </div>
                  </div>
                </div>
              </div>

              {/* Code Editor Panel */}
              <div className="lg:w-2/3 flex flex-col space-y-4 h-full min-h-[500px]">
                <div className="flex-1 bg-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-slate-800">
                  <div className="flex items-center justify-between px-6 py-4 bg-slate-800/50 border-b border-slate-800">
                    <div className="flex items-center space-x-4">
                      <div className="flex space-x-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/50" />
                        <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                        <div className="w-3 h-3 rounded-full bg-green-500/50" />
                      </div>
                      <span className="text-xs font-mono text-slate-400">solution.py</span>
                    </div>
                    <button 
                      onClick={handleRunCode}
                      disabled={isExecuting || isPyodideLoading}
                      className="flex items-center space-x-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-full text-sm font-bold transition-all shadow-lg active:scale-95"
                    >
                      {isExecuting ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} fill="currentColor" />}
                      <span>{isExecuting ? 'Running...' : 'Run Code'}</span>
                    </button>
                  </div>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="flex-1 p-6 bg-slate-900 text-slate-200 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/20 leading-relaxed"
                    placeholder="# Python code goes here..."
                    spellCheck={false}
                  />
                </div>

                <div className="h-1/3 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
                   <div className="flex items-center justify-between px-6 py-3 border-b border-slate-50 bg-slate-50/50">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Console Output</h4>
                    <button onClick={() => {setOutput(""); setError("");}} className="text-[10px] text-slate-400 hover:text-slate-600">Clear</button>
                  </div>
                  <div className="flex-1 p-4 font-mono text-sm overflow-y-auto bg-slate-50/30">
                    {error && <div className="text-red-500 bg-red-50 p-4 rounded-xl border border-red-100 mb-2">{error}</div>}
                    {output && <div className="text-slate-700 whitespace-pre-wrap">{output}</div>}
                    {!output && !error && <div className="text-slate-400 italic">Run your code to see output...</div>}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default App;
