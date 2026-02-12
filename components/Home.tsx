
import React from 'react';
import { AppView, User, UserStats } from '../types';
import { Zap, Target, GitCompare, LogOut, User as UserIcon, Trophy, Award, Star } from 'lucide-react';
import Footer from './Footer';

interface HomeProps {
  user: User;
  stats: UserStats;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

const Home: React.FC<HomeProps> = ({ user, stats, onNavigate, onLogout }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white/80 backdrop-blur-md shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50 border-b border-blue-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-100">
            <Star className="text-white w-6 h-6 fill-white" />
          </div>
          <h2 className="text-xl font-black text-blue-900 hidden sm:block tracking-tighter uppercase">Redox Academy</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onNavigate(AppView.LEADERBOARD)}
            className="flex items-center gap-2 px-4 py-2 hover:bg-blue-50 text-blue-700 rounded-xl transition-all font-black uppercase text-[10px] tracking-[0.2em]"
          >
            <Trophy size={16} /> <span className="hidden md:inline">Bảng vàng</span>
          </button>
          <button 
            onClick={() => onNavigate(AppView.PROFILE)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl transition-all font-black uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-blue-100"
          >
            <UserIcon size={16} /> <span>Hồ sơ</span>
          </button>
          <button 
            onClick={onLogout}
            className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-colors ml-2"
            title="Đăng xuất"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="flex-grow container mx-auto max-w-6xl px-4 py-12">
        <div className="mb-16 text-center space-y-4">
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 tracking-tighter uppercase leading-none">
            Chinh phục <span className="text-blue-700">Electron</span>
          </h1>
          <p className="text-slate-500 font-bold max-w-2xl mx-auto uppercase tracking-widest text-xs">
            Học tập và rèn luyện kỹ năng cân bằng phản ứng oxi hóa khử cùng cô Hồng Anh
          </p>
          <div className="flex justify-center flex-wrap gap-4 pt-4">
            <div className="bg-white text-blue-800 px-6 py-3 rounded-2xl text-xs font-black uppercase flex items-center gap-2 border border-blue-100 shadow-sm">
              <Award size={16} className="text-amber-500" /> {stats.medals.length} Danh hiệu đạt được
            </div>
            <div className="bg-blue-700 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase flex items-center gap-2 shadow-lg shadow-blue-100">
              🔥 Chuỗi {stats.loginStreak} ngày học tập
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
          <MenuCard
            title="Vua Tốc Độ: Số Oxi Hóa"
            description="Phản xạ cực nhanh, quét sạch electron trong 10 giây để giành lấy ngôi vương."
            icon={<Zap className="w-10 h-10 fill-current" />}
            color="bg-blue-600"
            level="DỄ - TRUNG BÌNH"
            onClick={() => onNavigate(AppView.OXIDATION_GAME)}
          />
          <MenuCard
            title="Phân Biệt Địch - Ta"
            description="Vào vai thám tử hóa học tài ba: Truy tìm kẻ cho và người nhận electron bí ẩn."
            icon={<Target className="w-10 h-10" />}
            color="bg-blue-700"
            level="TRUNG BÌNH"
            onClick={() => onNavigate(AppView.REDOX_IDENTIFICATION)}
          />
          <MenuCard
            title="Cân Bằng Phản Ứng"
            description="Làm chủ nghệ thuật giả kim: Chinh phục các phương trình phức tạp nhất."
            icon={<GitCompare className="w-10 h-10" />}
            color="bg-blue-800"
            level="KHÓ - SIÊU CẤP"
            onClick={() => onNavigate(AppView.REDOX_BALANCING)}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
};

const MenuCard: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  level: string;
  onClick: () => void;
}> = ({ title, description, icon, color, level, onClick }) => (
  <button
    onClick={onClick}
    className="bg-white rounded-[48px] shadow-xl p-10 text-left hover:shadow-2xl transition-all transform hover:-translate-y-3 group border border-slate-100 relative overflow-hidden flex flex-col h-full ring-1 ring-slate-100"
  >
    <div className="absolute -top-10 -right-10 p-12 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110">
      {icon}
    </div>
    <div className={`${color} w-20 h-20 rounded-[28px] flex items-center justify-center text-white mb-8 group-hover:rotate-12 transition-transform shadow-xl shadow-blue-100`}>
      {icon}
    </div>
    <div className="text-[10px] font-black text-blue-500 mb-2 tracking-[0.3em] uppercase">{level}</div>
    <h3 className="text-2xl font-black text-slate-800 mb-4 group-hover:text-blue-700 transition-colors uppercase leading-tight tracking-tighter">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed mb-10 flex-grow">{description}</p>
    <div className="flex items-center gap-3 text-blue-700 font-black text-xs uppercase tracking-[0.2em] pt-4 border-t border-slate-50">
      Bắt đầu thử thách <Zap size={14} fill="currentColor" className="animate-pulse" />
    </div>
  </button>
);

export default Home;
