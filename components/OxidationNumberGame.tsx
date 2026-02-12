
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  CheckCircle, 
  RefreshCw, 
  AlertCircle, 
  Timer, 
  Zap, 
  FlaskConical, 
  Atom, 
  Sparkles
} from 'lucide-react';
import { chemistryService } from '../services/gemini';
import { OxidationGameData } from '../types';

interface Props {
  onBack: () => void;
  onResult: (correct: boolean, timeUsed: number, formula: string) => void;
}

const OxidationNumberGame: React.FC<Props> = ({ onBack, onResult }) => {
  const [inputFormula, setInputFormula] = useState('');
  const [loading, setLoading] = useState(false);
  const [gameData, setGameData] = useState<OxidationGameData | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isGameOver, setIsGameOver] = useState(false);
  const [results, setResults] = useState<{ isCorrect: boolean; message: string } | null>(null);
  const startTimeRef = useRef<number>(0);

  const handleStart = async () => {
    if (!inputFormula) return;
    setLoading(true);
    try {
      const data = await chemistryService.getOxidationData(inputFormula);
      setGameData(data);
      setUserAnswers(new Array(data.elements.length).fill(''));
      setTimeLeft(10);
      setIsGameOver(false);
      setResults(null);
      startTimeRef.current = Date.now();
    } catch (error) {
      alert("Lỗi khi tải dữ liệu. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let timer: number;
    if (gameData && timeLeft > 0 && !isGameOver && !results) {
      timer = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && !isGameOver && !results) {
      handleCheck();
    }
    return () => clearInterval(timer);
  }, [gameData, timeLeft, isGameOver, results]);

  const handleCheck = () => {
    if (!gameData) return;
    const isCorrect = gameData.elements.every((el, idx) => {
      if (!el.isHidden) return true;
      const normalizedInput = userAnswers[idx].trim().replace(/^0+/, '');
      const normalizedTarget = el.oxidationState.trim();
      return normalizedInput === normalizedTarget || 
             (normalizedTarget === "0" && (normalizedInput === "0" || normalizedInput === ""));
    });
    
    const timeUsed = (Date.now() - startTimeRef.current) / 1000;
    onResult(isCorrect, timeUsed, gameData.formula);

    setResults({
      isCorrect,
      message: isCorrect ? "Tuyệt vời! Em làm giỏi lắm 🌟" : "Cố gắng hơn nhé! Hãy xem kỹ giải thích bên dưới 👇"
    });
    setIsGameOver(true);
  };

  const formatFormula = (formula: string) => {
    return formula.split('').map((char, i) => (
      isNaN(parseInt(char)) ? <span key={i}>{char}</span> : <sub key={i} className="text-[0.6em] bottom-[-0.2em] relative">{char}</sub>
    ));
  };

  if (!gameData) {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-10 bg-white rounded-[48px] shadow-2xl border border-blue-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <FlaskConical size={160} className="text-blue-700 rotate-12" />
        </div>
        
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-blue-700 mb-10 transition-colors group font-black uppercase text-[10px] tracking-widest">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
          Trở về Trang chủ
        </button>

        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-50 rounded-[32px] mb-8 shadow-inner ring-8 ring-blue-50/50">
            <Zap className="text-blue-700 w-12 h-12 fill-blue-700" />
          </div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase leading-none">Vua Tốc Độ</h2>
          <p className="text-blue-600 font-black uppercase tracking-[0.4em] text-[10px] mt-4 opacity-70">Đấu trường Số Oxi Hóa</p>
        </div>

        <div className="space-y-8 relative z-10">
          <div className="bg-slate-50 p-10 rounded-[40px] border-2 border-dashed border-blue-200">
            <label className="block font-black text-slate-500 mb-6 flex items-center gap-2 uppercase text-[10px] tracking-widest">
              <Atom size={16} className="text-blue-700" />
              Nhập công thức hóa học:
            </label>
            <input
              type="text"
              className="w-full p-6 border-2 border-slate-100 rounded-3xl text-4xl font-mono focus:border-blue-700 focus:ring-8 focus:ring-blue-50 outline-none transition-all text-center placeholder:text-slate-200 font-black text-blue-900 bg-white shadow-inner"
              placeholder="Vd: KMnO4"
              value={inputFormula}
              onChange={(e) => setInputFormula(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleStart()}
            />
          </div>

          <button
            onClick={handleStart}
            disabled={loading || !inputFormula}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-7 rounded-[32px] transition-all disabled:opacity-50 shadow-2xl shadow-blue-100 flex items-center justify-center gap-4 active:scale-[0.98] text-xl tracking-[0.2em] uppercase"
          >
            {loading ? (
              <RefreshCw className="animate-spin" />
            ) : (
              <>
                <Sparkles size={24} className="text-blue-300" />
                BẮT ĐẦU CHIẾN ĐẤU
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-12 p-12 bg-white rounded-[56px] shadow-2xl relative overflow-hidden border border-blue-50">
      {!isGameOver && (
        <div className="absolute top-0 left-0 right-0 h-4 bg-slate-50">
          <div 
            className={`h-full transition-all duration-1000 ease-linear ${timeLeft < 4 ? 'bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'bg-blue-700 shadow-[0_0_20px_rgba(29,78,216,0.5)]'}`} 
            style={{ width: `${(timeLeft / 10) * 100}%` }} 
          />
        </div>
      )}
      
      <div className="flex justify-between items-center mb-20">
        <button 
          onClick={() => setGameData(null)} 
          className="flex items-center gap-2 text-slate-400 hover:text-blue-700 font-black uppercase text-[10px] tracking-widest transition-colors bg-slate-50 px-6 py-3 rounded-2xl"
        >
          <ArrowLeft size={16} /> Đổi chất khác
        </button>
        <div className={`flex items-center gap-4 font-black text-6xl transition-colors ${timeLeft < 4 ? 'text-red-500 animate-pulse' : 'text-blue-800'}`}>
          <Timer size={48} className={timeLeft < 4 ? 'animate-bounce' : ''} /> {timeLeft}s
        </div>
      </div>

      <div className="text-center mb-24 relative">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 text-blue-50 opacity-20 select-none scale-150">
          <Atom size={320} />
        </div>
        
        <div className="flex flex-wrap justify-center items-end gap-6 md:gap-10 relative z-10">
          {gameData.elements.map((el, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="h-20 mb-10 flex items-center justify-center">
                {el.isHidden ? (
                  <input
                    type="text"
                    autoFocus={idx === gameData.elements.findIndex(e => e.isHidden)}
                    disabled={isGameOver}
                    className={`w-20 h-20 text-center border-4 rounded-[28px] text-3xl font-black shadow-inner transition-all ${
                      isGameOver 
                        ? (userAnswers[idx] === el.oxidationState ? 'bg-green-50 border-green-500 text-green-600' : 'bg-red-50 border-red-500 text-red-600')
                        : 'border-blue-100 bg-blue-50 focus:bg-white focus:border-blue-700 focus:ring-8 focus:ring-blue-100 outline-none'
                    }`}
                    value={userAnswers[idx]}
                    placeholder="?"
                    onChange={(e) => {
                      const newAnswers = [...userAnswers];
                      newAnswers[idx] = e.target.value;
                      setUserAnswers(newAnswers);
                    }}
                  />
                ) : (
                  <div className="w-20 h-20 flex items-center justify-center bg-slate-50 rounded-[28px] text-slate-400 font-black text-2xl border-2 border-slate-100">
                    {el.oxidationState}
                  </div>
                )}
              </div>
              <div className="flex flex-col items-center">
                <span className="text-8xl font-black text-slate-800 tracking-tighter drop-shadow-lg">
                  {el.symbol}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-20 flex flex-col items-center gap-4">
           <p className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px] opacity-70">Phân tử mục tiêu:</p>
           <div className="text-5xl font-mono font-black text-blue-700 bg-blue-50 px-16 py-6 rounded-[40px] border border-blue-100 shadow-xl shadow-blue-50">
             {formatFormula(gameData.formula)}
           </div>
        </div>
      </div>

      {results && (
        <div className={`p-12 rounded-[48px] mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 border-4 ${results.isCorrect ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
          <div className="flex items-center gap-6 mb-8">
            <div className={`p-5 rounded-[28px] ${results.isCorrect ? 'bg-green-500 text-white shadow-xl shadow-green-200' : 'bg-red-500 text-white shadow-xl shadow-red-200'}`}>
              {results.isCorrect ? <CheckCircle size={40} /> : <AlertCircle size={40} />}
            </div>
            <h3 className={`text-4xl font-black leading-tight tracking-tighter ${results.isCorrect ? 'text-green-900' : 'text-red-900'}`}>
              {results.message}
            </h3>
          </div>
          <div className="bg-white/60 p-10 rounded-[40px] backdrop-blur-md border border-white shadow-sm">
            <p className="text-slate-700 leading-relaxed text-xl">
              <span className="font-black text-blue-800 uppercase text-xs tracking-[0.3em] block mb-4 underline decoration-blue-200 underline-offset-8">Phân tích từ Cô Hồng Anh:</span> 
              {gameData.explanation}
            </p>
          </div>
        </div>
      )}

      {!isGameOver ? (
        <button
          onClick={handleCheck}
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-8 rounded-[40px] transition-all shadow-2xl shadow-blue-200 active:scale-[0.98] text-2xl uppercase tracking-[0.2em]"
        >
          XÁC NHẬN KẾT QUẢ
        </button>
      ) : (
        <button
          onClick={() => setGameData(null)}
          className="w-full bg-slate-900 hover:bg-black text-white font-black py-8 rounded-[40px] transition-all flex items-center justify-center gap-6 text-2xl active:scale-[0.98] uppercase tracking-[0.2em] shadow-2xl shadow-slate-200"
        >
          <RefreshCw size={32} /> THỬ THÁCH MỚI
        </button>
      )}
    </div>
  );
};

export default OxidationNumberGame;
