
import React, { useState, useEffect } from 'react';
import { AppView, User, UserStats, Medal } from './types';
import Login from './components/Login';
import Home from './components/Home';
import OxidationNumberGame from './components/OxidationNumberGame';
import RedoxIdentificationGame from './components/RedoxIdentificationGame';
import RedoxBalancingGame from './components/RedoxBalancingGame';
import Profile from './components/Profile';
import Leaderboard from './components/Leaderboard';
import { databaseService } from './services/database';
import confetti from 'canvas-confetti';

const MEDALS: Medal[] = [
  // Vua Tốc Độ (Số Oxi hóa) - 5 Cấp độ
  { id: 'speed_1', title: 'Tia Chớp Đồng 🥉', icon: '🥉', category: 'speed', level: 1, description: 'Đúng 5 chất liên tiếp', praise: 'Tốc độ khá lắm, em đã bắt đầu bắt kịp các electron!' },
  { id: 'speed_2', title: 'Tia Chớp Bạc 🥈', icon: '🥈', category: 'speed', level: 2, description: 'Đúng 10 chất liên tiếp', praise: 'Tuyệt vời! Em đang làm chủ cuộc đua số oxi hóa!' },
  { id: 'speed_3', title: 'Tia Chớp Vàng 🥇', icon: '🥇', category: 'speed', level: 3, description: 'Đúng 15 chất liên tiếp', praise: 'Quá nhanh quá nguy hiểm! Tốc độ của em là niềm mơ ước của bao người!' },
  { id: 'speed_4', title: 'Tia Chớp Kim Cương 💎', icon: '💎', category: 'speed', level: 3, description: 'Đúng 25 chất liên tiếp', praise: 'Cảnh giới tối cao của tốc độ! Không một chất nào làm khó được em!' },
  { id: 'speed_5', title: 'Vua Tốc Độ 👑', icon: '👑', category: 'speed', level: 3, description: 'Đúng 30 chất liên tiếp', praise: 'Em chính là huyền thoại! Một vị vua thực sự trong thế giới số oxi hóa!' },

  // Phân Biệt Địch Ta (Khử/Oxh) - 5 Cấp độ
  { id: 'id_1', title: 'Thám Tử Tập Sự 🥉', icon: '🕵️', category: 'id', level: 1, description: 'Hoàn thành 3 phản ứng', praise: 'Manh mối đầu tiên đã lộ diện! Em có tố chất của một thám tử đấy!' },
  { id: 'id_2', title: 'Cảnh Sát Trưởng 🥈', icon: '👮', category: 'id', level: 2, description: 'Hoàn thành 5 phản ứng', praise: 'Trật tự nguyên tử đã được thiết lập! Kẻ cho, người nhận không thể trốn thoát!' },
  { id: 'id_3', title: 'Thẩm Phán Tối Cao 🥇', icon: '⚖️', category: 'id', level: 3, description: 'Hoàn thành 8 phản ứng', praise: 'Phán quyết của em luôn công minh! Sự trao đổi electron đã rõ ràng!' },
  { id: 'id_4', title: 'Bao Công Tái Thế 💎', icon: '📜', category: 'id', level: 3, description: 'Hoàn thành 12 phản ứng', praise: 'Thiết diện vô tư! Tài phân xử Địch - Ta của em thật đáng khâm phục!' },
  { id: 'id_5', title: 'Thần Bài Hóa Học 👑', icon: '🃏', category: 'id', level: 3, description: 'Hoàn thành 15 phản ứng', praise: 'Mọi quân bài (electron) đều nằm trong tay em! Bậc thầy định danh thực thụ!' },

  // Cân Bằng Phản Ứng - 3 Cấp độ
  { id: 'balance_1', title: 'Kiến Trúc Sư 🥉', icon: '📐', category: 'balance', level: 1, description: 'Cân bằng đúng 5 phương trình cơ bản', praise: 'Em đã xây dựng nền móng cân bằng rất vững chắc!' },
  { id: 'balance_2', title: 'Người Giữ Cân Bằng 🥈', icon: '⚖️', category: 'balance', level: 2, description: 'Cân bằng đúng 20 phương trình nâng cao', praise: 'Thế giới hóa học luôn ở trạng thái cân bằng nhờ có em!' },
  { id: 'balance_3', title: 'Phù Thủy Giả Kim 💎', icon: '🔮', category: 'balance', level: 3, description: 'Cân bằng đúng 50 phương trình siêu cấp', praise: 'Em đã biến những con số phức tạp thành nghệ thuật giả kim!' },

  // Danh hiệu Đặc biệt
  { id: 'special_streak', title: 'Chú Ong Chăm Chỉ 🐝', icon: '🐝', category: 'special', level: 1, description: 'Đăng nhập 7 ngày liên tiếp', praise: 'Sự cần cù của em là tấm gương sáng cho cả lớp!' },
  { id: 'special_spirit', title: 'Tinh Thần Thép 🔩', icon: '🔩', category: 'special', level: 1, description: 'Thử lại > 5 lần sau khi sai', praise: 'Thất bại là mẹ thành công, cô rất thích sự kiên trì của em!' },
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.LOGIN);
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('redox_stats');
    return saved ? JSON.parse(saved) : {
      oxidationSpeedStreak: 0,
      oxidationSpeedMaxStreak: 0,
      oxidationSpeedTotal: 0,
      oxidationSpeedAvgTime: 0,
      identificationTotal: 0,
      identificationPerfectCount: 0,
      balancingTotal: 0,
      balancingComplexCount: 0,
      loginStreak: 0,
      lastLoginDate: '',
      retryCount: 0,
      medals: []
    };
  });
  const [newMedal, setNewMedal] = useState<Medal | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('redox_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setCurrentView(AppView.HOME);
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('redox_stats', JSON.stringify(stats));
      localStorage.setItem('redox_user', JSON.stringify(user));
    }
  }, [stats, user]);

  const unlockMedal = (id: string) => {
    if (!stats.medals.includes(id)) {
      const medal = MEDALS.find(m => m.id === id);
      if (medal && user) {
        setStats(prev => ({ ...prev, medals: [...prev.medals, id] }));
        setNewMedal(medal);
        
        // Ghi huy chương vào database
        databaseService.awardMedal(user.email, medal.id, medal.title, medal.praise);

        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#fbbf24', '#3b82f6', '#10b981', '#f43f5e']
        });
      }
    }
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentView(AppView.HOME);
    
    // Ghi login vào database
    databaseService.login(loggedInUser.email, loggedInUser.name);

    const today = new Date().toDateString();
    if (stats.lastLoginDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const isStreak = stats.lastLoginDate === yesterday.toDateString();
      const newStreak = isStreak ? stats.loginStreak + 1 : 1;
      
      setStats(prev => ({ ...prev, loginStreak: newStreak, lastLoginDate: today }));
      if (newStreak >= 7) unlockMedal('special_streak');
    }
  };

  const recordOxidationResult = (correct: boolean, timeUsed: number, formula: string = "Ẩn danh") => {
    if (!user) return;
    
    setStats(prev => {
      const newTotal = correct ? prev.oxidationSpeedTotal + 1 : prev.oxidationSpeedTotal;
      const newStreak = correct ? prev.oxidationSpeedStreak + 1 : 0;
      const newAvg = prev.oxidationSpeedTotal === 0 ? timeUsed : (prev.oxidationSpeedAvgTime * prev.oxidationSpeedTotal + timeUsed) / (prev.oxidationSpeedTotal + 1);
      
      return { 
        ...prev, 
        oxidationSpeedStreak: newStreak, 
        oxidationSpeedMaxStreak: Math.max(newStreak, prev.oxidationSpeedMaxStreak),
        oxidationSpeedTotal: newTotal,
        oxidationSpeedAvgTime: newAvg
      };
    });

    // Ghi kết quả vào database
    databaseService.recordSpeedGame(user.email, formula, timeUsed, correct, `Chuỗi hiện tại: ${stats.oxidationSpeedStreak + (correct ? 1 : 0)}`);

    if (correct) {
      const currentStreak = stats.oxidationSpeedStreak + 1;
      if (currentStreak >= 5) unlockMedal('speed_1');
      if (currentStreak >= 10) unlockMedal('speed_2');
      if (currentStreak >= 15) unlockMedal('speed_3');
      if (currentStreak >= 25) unlockMedal('speed_4');
      if (currentStreak >= 30) unlockMedal('speed_5');
    }
  };

  const recordIdentificationResult = (perfect: boolean, reaction: string = "Ẩn danh", errorCount: number = 0) => {
    if (!user) return;

    setStats(prev => ({ 
      ...prev, 
      identificationTotal: prev.identificationTotal + 1,
      identificationPerfectCount: perfect ? prev.identificationPerfectCount + 1 : prev.identificationPerfectCount
    }));

    // Ghi vào database
    databaseService.recordIdGame(user.email, reaction, perfect, errorCount);

    const total = stats.identificationTotal + 1;
    if (total >= 3) unlockMedal('id_1');
    if (total >= 5) unlockMedal('id_2');
    if (total >= 8) unlockMedal('id_3');
    if (total >= 12) unlockMedal('id_4');
    if (total >= 15) unlockMedal('id_5');
  };

  const recordBalancingResult = (complex: boolean, reaction: string = "Ẩn danh", status: string = "Hoàn thành", failedStep: string = "Không", retries: number = 0) => {
    if (!user) return;

    setStats(prev => ({
      ...prev,
      balancingTotal: prev.balancingTotal + 1,
      balancingComplexCount: complex ? prev.balancingComplexCount + 1 : prev.balancingComplexCount
    }));

    // Ghi vào database
    databaseService.recordBalanceGame(user.email, reaction, status, failedStep, retries);

    const total = stats.balancingTotal + 1;
    if (total >= 5) unlockMedal('balance_1');
    if (total >= 20) unlockMedal('balance_2');
    if (total >= 50) unlockMedal('balance_3');
  };

  const recordRetry = () => {
    setStats(prev => {
      const newRetry = prev.retryCount + 1;
      if (newRetry >= 5) unlockMedal('special_spirit');
      return { ...prev, retryCount: newRetry };
    });
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('redox_user');
    setCurrentView(AppView.LOGIN);
  };

  const renderView = () => {
    if (currentView === AppView.LOGIN || !user) {
      return <Login onLogin={handleLogin} />;
    }

    switch (currentView) {
      case AppView.HOME:
        return <Home user={user} stats={stats} onNavigate={setCurrentView} onLogout={handleLogout} />;
      case AppView.OXIDATION_GAME:
        return <OxidationNumberGame onBack={() => setCurrentView(AppView.HOME)} onResult={recordOxidationResult} />;
      case AppView.REDOX_IDENTIFICATION:
        return <RedoxIdentificationGame onBack={() => setCurrentView(AppView.HOME)} onResult={recordIdentificationResult} />;
      case AppView.REDOX_BALANCING:
        return <RedoxBalancingGame onBack={() => setCurrentView(AppView.HOME)} onResult={recordBalancingResult} onRetry={recordRetry} />;
      case AppView.PROFILE:
        return <Profile user={user} stats={stats} medals={MEDALS} onBack={() => setCurrentView(AppView.HOME)} />;
      case AppView.LEADERBOARD:
        return <Leaderboard onBack={() => setCurrentView(AppView.HOME)} />;
      default:
        return <Home user={user} stats={stats} onNavigate={setCurrentView} onLogout={handleLogout} />;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-50">
      {renderView()}

      {/* Achievement Popup */}
      {newMedal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] p-10 max-w-sm w-full text-center shadow-2xl animate-float border-4 border-amber-400">
            <div className="text-8xl mb-6">{newMedal.icon}</div>
            <h2 className="text-sm font-black text-amber-600 uppercase tracking-[0.2em] mb-2">Danh hiệu mới!</h2>
            <h1 className="text-3xl font-black text-slate-800 mb-4 uppercase leading-tight">{newMedal.title}</h1>
            <p className="text-slate-600 mb-8 italic text-lg leading-relaxed">"{newMedal.praise}"</p>
            <button 
              onClick={() => setNewMedal(null)}
              className="w-full bg-slate-900 text-white py-5 rounded-3xl font-bold shadow-xl hover:bg-black transition-all active:scale-95 text-lg"
            >
              TIẾP TỤC CHIẾN ĐẤU
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
