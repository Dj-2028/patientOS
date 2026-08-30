'use client';

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 max-w-[440px] w-full z-50 flex justify-around items-center px-4 py-2 bg-white border-t border-slate-200 shadow-lg">
      <button className="flex flex-col items-center justify-center text-slate-500 px-3 py-1 hover:text-blue-600 transition-colors">
        <span className="material-symbols-outlined text-xl">home</span>
        <span className="text-[10px] font-medium mt-0.5">Home</span>
      </button>

      <button className="flex flex-col items-center justify-center text-slate-500 px-3 py-1 hover:text-blue-600 transition-colors">
        <span className="material-symbols-outlined text-xl">group</span>
        <span className="text-[10px] font-medium mt-0.5">Patients</span>
      </button>

      <button className="flex flex-col items-center justify-center bg-blue-600 text-white rounded-full p-2 shadow-md hover:bg-blue-700 transition-transform scale-105">
        <span className="material-symbols-outlined text-xl">mic</span>
      </button>

      <button className="flex flex-col items-center justify-center text-slate-500 px-3 py-1 hover:text-blue-600 transition-colors">
        <span className="material-symbols-outlined text-xl">history</span>
        <span className="text-[10px] font-medium mt-0.5">Timeline</span>
      </button>

      <button className="flex flex-col items-center justify-center text-slate-500 px-3 py-1 hover:text-blue-600 transition-colors">
        <span className="material-symbols-outlined text-xl">settings</span>
        <span className="text-[10px] font-medium mt-0.5">Settings</span>
      </button>
    </nav>
  );
}
