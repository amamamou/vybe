import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 mt-auto py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-white">VYBE</span>
            <span className="text-xs text-slate-500 ml-2">Next-Gen Event Discovery & Management</span>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 inline" /> for Academic & Enterprise Evaluation
          </div>

          <div className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} VYBE Platform. PostgreSQL 17 &bull; Docker &bull; K8s &bull; AWS EC2.
          </div>
        </div>
      </div>
    </footer>
  );
};
