
import React from 'react';
import { User, UserStats, Medal } from '../types';
import { ArrowLeft, User as UserIcon, Award, Zap, Target, GitCompare, Star, TrendingUp, Calendar, RefreshCcw, ShieldCheck } from 'lucide-react';

interface Props {
  user: User;
  stats: UserStats;
  medals: Medal[];
  onBack: () => void;
}

const Profile: React.FC<Props> = ({ user, stats, medals, onBack }) => {
  const earnedMedals = medals.filter(m => stats.medals.includes(m.id));

  // Phân loại huy chương để hiển thị có tổ chức
  const speedMedals = medals.filter(m => m.category === 'speed');
  const idMedals = medals.filter(m => m.category === 'id');
  const balanceMedals = medals.filter(m => m.category === 'balance');
  const specialMedals = medals.filter(m => m.category === 'special');

  return (
    <div className="max-w-6xl mx-auto mt-8 px-4 pb-20">
      <button 
        onClick={onBack} 
        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-8 font-bold transition-all group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> 
        Quay lại trang chủ
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Cột trái: Avatar Áo Blouse & Thông tin cơ bản */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-[40px] p-8 shadow-xl text-center border-b-8 border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-indigo-500 to-purple-500 opacity-10"></div>
            
            <div className="relative inline-block mb-6 mt-4">
              {/* Áo Blouse Avatar */}
              <div className="w-48 h-48 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center shadow-2xl relative overflow-hidden ring-8 ring-indigo-50/50">
                <svg viewBox="0 0 100 100" className="w-full h-full scale-110">
                  <defs>
                    <linearGradient id="blouseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#ffffff' }} />
                      <stop offset="100%" style={{ stopColor: '#f8fafc' }} />
                    </linearGradient>
                  </defs>
                  <path d="M30 100 L30 45 L50 25 L70 45 L70 100 Z" fill="url(#blouseGrad)" stroke="#e2e8f0" strokeWidth="1.5" />
                  <path d="M50 25 L35 40 M50 25 L65 40" stroke="#e2e8f0" strokeWidth="1.5" />
                  <path d="M50 25 V100" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
                  <rect x="58" y="55" width="10" height="12" rx="1" fill="white" stroke="#e2e8f0" strokeWidth="1" />
                </svg>
                
                {/* Các huy chương đạt được sẽ ghim lên áo */}
                <div className="absolute inset-0 z-20">
                   {earnedMedals.slice(0, 10).map((m, i) => (
                     <div 
                        key={m.id} 
                        className="absolute text-2xl animate-float drop-shadow-md" 
                        style={{ 
                          top: `${30 + (i % 5) * 14}%`, 
                          left: `${20 + (i >= 5 ? 35 : 0)}%`,
                          animationDelay: `${i * 0.3}s`
                        }}
                        title={m.title}
                      >
                       {m.icon}
                     </div>
                   ))}
                </div>
                
                <UserIcon size={40} className="absolute text-slate-300 z-10 bottom-8 left-1/2 -translate-x-1/2 opacity-20" />
              </div>
              
              <div className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-900 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border-4 border-white font-black text-xl">
                {earnedMedals.length}
              </div>
            </div>
            
            <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase leading-tight">{user.name}</h2>
            <p className="text-slate-400 text-xs font-bold truncate mb-8">{user.email}</p>
            
            <div className="grid grid-cols-2 gap-3 text-[10px] font-black uppercase tracking-wider">
              <div className="bg-indigo-50 text-indigo-700 p-4 rounded-3xl border border-indigo-100/50">
                <TrendingUp size={16} className="mx-auto mb-2" />
                <span className="block text-xl mb-1">{stats.oxidationSpeedMaxStreak}</span>
                Chuỗi đúng
              </div>
              <div className="bg-amber-50 text-amber-700 p-4 rounded-3xl border border-amber-100/50">
                <Calendar size={16} className="mx-auto mb-2" />
                <span className="block text-xl mb-1">{stats.loginStreak}</span>
                Ngày học
              </div>
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-[32px] p-8 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Star size={64} />
            </div>
            <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-8 flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-400" /> Bảng Thành Tích
            </h3>
            <div className="space-y-5">
              <StatRow 
                icon={<Zap size={14} className="text-amber-400" />} 
                label="Vua Tốc Độ (Câu)" 
                value={stats.oxidationSpeedTotal} 
              />
              <StatRow 
                icon={<TimerIcon size={14} className="text-blue-400" />} 
                label="Thời gian TB" 
                value={`${stats.oxidationSpeedAvgTime.toFixed(1)}s`} 
              />
              <StatRow 
                icon={<Target size={14} className="text-emerald-400" />} 
                label="Địch-Ta (Pư)" 
                value={stats.identificationTotal} 
              />
              <StatRow 
                icon={<GitCompare size={14} className="text-indigo-400" />} 
                label="Cân Bằng (Pư)" 
                value={stats.balancingTotal} 
              />
            </div>
          </div>
        </div>

        {/* Cột phải: Danh sách huy chương theo phân hệ */}
        <div className="lg:col-span-3 space-y-8">
          <div className="flex items-center justify-between bg-white px-8 py-6 rounded-[32px] shadow-sm border border-slate-100">
            <div>
              <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-3">
                <Award className="text-amber-500" /> Bộ Sưu Tập Huy Chương
              </h2>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Hoàn thành thử thách để thăng cấp</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="text-xs font-black text-slate-500 uppercase">
                {earnedMedals.length} / {medals.length} Danh hiệu
              </span>
              <div className="h-3 w-40 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div 
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-1000" 
                  style={{ width: `${(earnedMedals.length / medals.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Render từng phân hệ */}
          <MedalSection 
            title="Vua Tốc Độ: Số Oxi Hóa" 
            medals={speedMedals} 
            earnedIds={stats.medals} 
            icon={<Zap className="text-amber-500" />} 
          />
          <MedalSection 
            title="Phân Biệt Địch - Ta (Khử/Oxh)" 
            medals={idMedals} 
            earnedIds={stats.medals} 
            icon={<Target className="text-emerald-500" />} 
          />
          <MedalSection 
            title="Cân Bằng Phản Ứng" 
            medals={balanceMedals} 
            earnedIds={stats.medals} 
            icon={<GitCompare className="text-indigo-500" />} 
          />
          <MedalSection 
            title="Chăm Chỉ & Kiên Trì" 
            medals={specialMedals} 
            earnedIds={stats.medals} 
            icon={<Star className="text-rose-500" />} 
          />
        </div>
      </div>
      
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(5deg); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const MedalSection = ({ title, medals, earnedIds, icon }: { title: string, medals: Medal[], earnedIds: string[], icon: React.ReactNode }) => (
  <div className="bg-white rounded-[40px] p-8 shadow-lg border border-slate-100 relative overflow-hidden">
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-slate-50 rounded-full opacity-50 group-hover:scale-110 transition-transform"></div>
    <div className="flex items-center gap-3 mb-8 relative z-10">
      <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">{title}</h3>
    </div>
    
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 relative z-10">
      {medals.map(medal => {
        const isEarned = earnedIds.includes(medal.id);
        return (
          <div 
            key={medal.id} 
            className={`group/card relative p-5 rounded-[28px] border-2 transition-all duration-500 ${
              isEarned 
                ? 'bg-white border-slate-100 shadow-md hover:shadow-xl hover:-translate-y-1' 
                : 'bg-slate-50 border-transparent opacity-30 grayscale cursor-not-allowed'
            }`}
          >
            <div className={`text-4xl mb-3 transition-all duration-500 ${isEarned ? 'group-hover/card:scale-125' : ''}`}>
              {medal.icon}
            </div>
            <h4 className="font-black text-slate-800 text-[11px] uppercase mb-1 tracking-tight leading-tight">
              {medal.title}
            </h4>
            <p className="text-[9px] text-slate-400 leading-tight uppercase font-bold tracking-tighter">
              {medal.description}
            </p>
            
            {isEarned && (
              <div className="mt-3 pt-3 border-t border-slate-50">
                <p className="text-[10px] italic text-indigo-500 font-medium leading-relaxed opacity-0 group-hover/card:opacity-100 transition-opacity">
                  "{medal.praise}"
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const StatRow = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) => (
  <div className="flex justify-between items-center group/row">
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center group-hover/row:bg-white/10 transition-colors">
        {icon}
      </div>
      <span className="text-sm text-slate-400 font-medium">{label}</span>
    </div>
    <span className="font-mono font-black text-slate-100 text-lg">{value}</span>
  </div>
);

const TimerIcon = ({ className, size = 14 }: { className?: string, size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export default Profile;
