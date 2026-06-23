import React from 'react'

export default function SideBar({NAV_ITEMS,navigate}) {
  return (
    
      <aside className="w-48 min-w-[192px] bg-[#1a1030] flex flex-col">
        <div className="px-4 py-4 border-b border-white/10">
          <div className="flex items-center gap-0.5">
            <span className="text-base font-medium text-purple-400">Buzz</span>
            <span className="text-base font-medium text-orange-500">Tix</span>
          </div>
          <span className="text-[10px] text-white/30 tracking-widest">ADMIN</span>
        </div>

        <nav className="flex-1 py-3">
          {NAV_ITEMS.map(({ icon, label, path, active }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left border-r-2 transition-colors ${
                active
                  ? "text-white bg-purple-700/30 border-purple-500"
                  : "text-white/40 border-transparent hover:text-white/70"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-[10px] text-white font-medium">
              AD
            </div>
            <div>
              <p className="text-xs text-white leading-none">Admin</p>
              <p className="text-[10px] text-white/40 mt-0.5">admin@buzz.io</p>
            </div>
          </div>
        </div>
      </aside>
    
  )
}
