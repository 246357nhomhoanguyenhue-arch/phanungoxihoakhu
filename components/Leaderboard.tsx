
import React from 'react';
import { ArrowLeft, Trophy, Award, Zap, Star } from 'lucide-react';

const MOCK_RANKING = [
  { name: 'Trần Minh Quân', score: 28, email: 'quan.tm10a1@gmail.com', avatar: '🦁', title: 'Thần Bài Hóa Học 👑' },
  { name: 'Nguyễn Diệu Linh', score: 25, email: 'linh.nd10a2@yahoo.com', avatar: '🦊', title: 'Vua Tốc Độ 👑' },
  { name: 'Phạm Hải Đăng', score: 22, email: 'dang.ph11b1@outlook.com', avatar: '🐼', title: 'Phù Thủy Giả Kim 💎' },
  { name: 'Lê Hoàng Yến', score: 19, email: 'yen.lh10a1@school.edu.vn', avatar: '🐨', title: 'Bao Công Tái Thế 💎' },
  { name: 'Vũ Quốc Khánh', score: 18, email: 'khanh.vq10a3@gmail.com', avatar: '🐯', title: 'Tia Chớp Kim Cương 💎' },
];

interface Props {
  onBack: () => void;
}

const Leaderboard: React.FC<Props> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto mt-12 px-4 pb-20">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-blue-700 mb-10 font-black transition-all group uppercase text-xs tracking-[0.2em]">
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform text-blue-700" /> Quay lại trang chủ
      </button>

      <div className="bg-white rounded-[50px] shadow-2xl overflow-hidden border border-blue-50">
        <div className="bg-blue-800 p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none scale-150">
            <Trophy size={160} className="text-white rotate-12" />
          </div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/10 backdrop-blur-md rounded-[32px] mb-8 text-white shadow-2xl border border-white/20">
            <Trophy size={48} className="text-blue-100" />
          </div>
          <h1 className="text-5xl font-black text-white uppercase tracking-tight mb-2">Bảng Vàng Danh Dự</h1>
          <p className="text-blue-200 text-xs font-black tracking-[0.4em] uppercase opacity-70">Top 5 Chiến binh xuất sắc nhất</p>
        </div>

        <div className="p-6 sm:p-12">
          <div className="flex flex-col gap-6">
            {MOCK_RANKING.map((player, idx) => (
              <div 
                key={idx} 
                className={`group flex items-center justify-between p-6 rounded-[36px] transition-all hover:scale-[1.02] border-2 shadow-sm ${
                  idx === 0 ? 'bg-blue-50 border-blue-200 shadow-blue-100' : 
                  idx === 1 ? 'bg-slate-50 border-slate-100' : 
                  idx === 2 ? 'bg-slate-50 border-slate-100' : 'bg-white border-transparent hover:border-blue-50'
                }`}
              >
                <div className="flex items-center gap-4 sm:gap-8">
                  <div className={`w-14 h-14 flex items-center justify-center font-black text-2xl rounded-2xl shadow-inner ${
                    idx === 0 ? 'bg-blue-700 text-white' : 
                    idx === 1 ? 'bg-slate-300 text-slate-600' : 
                    idx === 2 ? 'bg-slate-200 text-slate-500' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="w-16 h-16 text-5xl flex items-center justify-center bg-white rounded-3xl shadow-md border border-slate-50 group-hover:rotate-12 transition-transform">
                    {player.avatar}
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-black text-slate-800 uppercase text-lg sm:text-xl tracking-tight leading-none truncate mb-2">
                      {player.name}
                    </h3>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <span className="text-[10px] text-blue-600 font-black tracking-widest bg-blue-50/50 px-3 py-1 rounded-full border border-blue-100/50 truncate max-w-[140px] sm:max-w-none">
                        {player.email}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold italic tracking-tight uppercase">
                        {player.title}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-1">Huy chương</p>
                    <p className="font-black text-blue-800 text-2xl leading-none">{player.score}</p>
                  </div>
                  <div className={`p-4 rounded-[20px] shadow-lg ${
                    idx === 0 ? 'bg-blue-700 text-white animate-pulse' : 
                    idx === 1 ? 'bg-slate-400 text-white' : 
                    idx === 2 ? 'bg-slate-300 text-white' : 'bg-slate-100 text-slate-300'
                  }`}>
                    <Award size={24} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 p-10 bg-blue-50 rounded-[50px] border-4 border-dashed border-blue-100 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
            <p className="text-sm font-black text-blue-800 flex items-center justify-center gap-4 uppercase tracking-widest">
              <Star size={20} className="text-blue-400 fill-blue-400 animate-spin-slow" /> 
              Thành tích được cập nhật theo thời gian thực
              <Star size={20} className="text-blue-400 fill-blue-400 animate-spin-slow" />
            </p>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.3em] mt-4 max-w-sm mx-auto leading-relaxed">
              Cô Hồng Anh luôn tự hào về sự nỗ lực không ngừng nghỉ của mỗi em học sinh
            </p>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Leaderboard;