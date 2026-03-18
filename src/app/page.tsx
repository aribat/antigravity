import Dashboard from '@/components/Dashboard';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-900 text-white font-sans selection:bg-purple-500/30">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      
      {/* Glossy Header Effect */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-blue-900/40 to-transparent pointer-events-none"></div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        <header className="mb-12 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-4">
            Market <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">Pulse</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto">
            Real-time insights for your top tech stocks. Track live movements of NVIDIA and Microsoft.
          </p>
        </header>

        <section>
          <Dashboard />
        </section>
      </div>
    </main>
  );
}
