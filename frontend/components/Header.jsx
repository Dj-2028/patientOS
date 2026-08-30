'use client';

export default function Header({ patientName = "Mrs. Anita Sharma", patientId = "#PAT-84920", activeTab, setActiveTab }) {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
      <div className="flex justify-between items-center px-4 h-16">
        <button className="text-blue-600 hover:bg-slate-100 p-2 rounded-full active:scale-95 transition-transform">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="text-center">
          <h1 className="font-semibold text-base text-slate-900 leading-tight">{patientName}</h1>
          <p className="text-[11px] text-slate-400 font-medium">{patientId}</p>
        </div>
        <button className="text-blue-600 hover:bg-slate-100 p-2 rounded-full active:scale-95 transition-transform">
          <span className="material-symbols-outlined">more_vert</span>
        </button>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex border-t border-slate-100 text-xs bg-slate-50">
        <button
          onClick={() => setActiveTab('copilot')}
          className={`flex-1 py-2 font-semibold transition-all border-b-2 ${
            activeTab === 'copilot'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          🎙️ Consultation Copilot
        </button>
        <button
          onClick={() => setActiveTab('ocr')}
          className={`flex-1 py-2 font-semibold transition-all border-b-2 ${
            activeTab === 'ocr'
              ? 'border-blue-600 text-blue-600 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          📄 OCR Records
        </button>
      </div>
    </header>
  );
}
