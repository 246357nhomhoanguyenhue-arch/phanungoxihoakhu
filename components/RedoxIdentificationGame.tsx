
import React, { useState } from 'react';
import { ArrowLeft, CheckCircle, AlertCircle, Info, Target, FlaskConical, Move, RefreshCw, Star } from 'lucide-react';
import { chemistryService } from '../services/gemini';
import { RedoxPart1Data, RedoxPart2Data } from '../types';

interface Props {
  onBack: () => void;
  onResult: (perfect: boolean, reaction: string, errorCount: number) => void;
}

const RedoxIdentificationGame: React.FC<Props> = ({ onBack, onResult }) => {
  const [inputReaction, setInputReaction] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ part1: RedoxPart1Data; part2: RedoxPart2Data } | null>(null);
  
  const [answersPart1, setAnswersPart1] = useState<(string | null)[]>([]);
  const [answersPart2, setAnswersPart2] = useState<(string | null)[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleStart = async () => {
    if (!inputReaction) return;
    setLoading(true);
    try {
      const response = await chemistryService.getRedoxIdentification(inputReaction);
      setData(response);
      setAnswersPart1(new Array(response.part1.reactants.length).fill(null));
      setAnswersPart2(new Array(response.part2.halfReactions.length).fill(null));
      setShowResults(false);
    } catch (error) {
      alert("Lỗi khi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  const handleDropPart1 = (index: number, type: string) => {
    if (showResults) return;
    const newAnswers = [...answersPart1];
    newAnswers.forEach((ans, i) => { if (ans === type) newAnswers[i] = null; });
    newAnswers[index] = type;
    setAnswersPart1(newAnswers);
  };

  const handleDropPart2 = (index: number, type: string) => {
    if (showResults) return;
    const newAnswers = [...answersPart2];
    newAnswers.forEach((ans, i) => { if (ans === type) newAnswers[i] = null; });
    newAnswers[index] = type;
    setAnswersPart2(newAnswers);
  };

  const checkResults = () => {
    if (!data) return;
    
    let errorCount = 0;
    answersPart1.forEach((ans, i) => {
      const target = data.part1.reactants[i].type;
      if (target !== 'none' && ans !== target) errorCount++;
      if (target === 'none' && ans !== null) errorCount++;
    });
    answersPart2.forEach((ans, i) => {
      if (ans !== data.part2.halfReactions[i].type) errorCount++;
    });

    const isAllCorrect = errorCount === 0;
    
    onResult(isAllCorrect, inputReaction, errorCount);
    setShowResults(true);
  };

  const formatFormula = (formula: string) => {
    return formula.split('').map((char, i) => (
      isNaN(parseInt(char)) || i === 0 ? <span key={i}>{char}</span> : <sub key={i} className="text-[0.7em]">{char}</sub>
    ));
  };

  if (!data) {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-12 bg-white rounded-[48px] shadow-2xl border border-blue-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Target size={160} className="text-blue-700" />
        </div>
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-blue-700 mb-10 transition-colors font-black uppercase text-[10px] tracking-widest">
          <ArrowLeft size={16} /> Quay lại trang chủ
        </button>
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-50 rounded-[32px] mb-8 shadow-inner ring-8 ring-blue-50/50">
            <Target size={48} className="text-blue-700" />
          </div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase leading-none">Phân Biệt Địch - Ta</h2>
          <div className="mt-4 inline-block">
            <p className="text-blue-700 font-black italic text-xl tracking-widest bg-blue-50 py-3 px-10 rounded-full border-2 border-blue-100 shadow-sm">"Khử cho - O nhận"</p>
          </div>
        </div>
        <div className="space-y-8 relative z-10">
          <div className="bg-slate-50 p-10 rounded-[40px] border-2 border-dashed border-blue-200 shadow-inner">
            <label className="block font-black text-slate-500 mb-6 uppercase text-[10px] tracking-widest">Nhập phản ứng oxi hóa khử:</label>
            <input
              type="text"
              className="w-full p-6 border-2 border-slate-100 rounded-3xl text-2xl font-mono focus:border-blue-700 focus:ring-8 focus:ring-blue-50 outline-none transition-all font-black text-center text-blue-900 bg-white"
              placeholder="Vd: Zn + HCl -> ZnCl2 + H2"
              value={inputReaction}
              onChange={(e) => setInputReaction(e.target.value)}
            />
          </div>
          <button onClick={handleStart} disabled={loading || !inputReaction} className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-7 rounded-[32px] transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-4 active:scale-[0.98] disabled:opacity-50 uppercase tracking-[0.2em] text-lg">
            {loading ? <RefreshCw className="animate-spin" /> : <FlaskConical size={28} />}
            {loading ? "Đang phân tích..." : "BẮT ĐẦU TRÒ CHƠI"}
          </button>
        </div>
      </div>
    );
  }

  const isAllCorrect = 
    answersPart1.every((ans, i) => {
      const target = data.part1.reactants[i].type;
      if (target === 'none') return ans === null;
      return ans === target;
    }) && 
    answersPart2.every((ans, i) => ans === data.part2.halfReactions[i].type);

  return (
    <div className="max-w-6xl mx-auto mt-8 p-12 bg-white rounded-[56px] shadow-2xl space-y-20 border border-blue-50 relative overflow-hidden">
      <div className="text-center space-y-8">
        <div className="inline-block bg-slate-900 text-white px-12 py-8 rounded-[40px] font-mono text-4xl font-black shadow-2xl border-b-[12px] border-slate-700">
          {inputReaction}
        </div>
        <div className="block">
           <div className="text-3xl font-black text-blue-700 italic tracking-[0.2em] bg-blue-50 py-4 px-16 rounded-full inline-block border-2 border-blue-100 shadow-lg shadow-blue-50">
            "Khử cho - O nhận"
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center -mb-12">
        <button onClick={() => setData(null)} className="text-slate-400 hover:text-blue-700 font-black uppercase text-[10px] tracking-widest transition-colors flex items-center gap-3 bg-slate-50 px-6 py-3 rounded-2xl">
          <ArrowLeft size={16} /> Thử phản ứng khác
        </button>
        {!showResults && (
          <p className="text-slate-400 text-xs italic font-bold flex items-center gap-3 bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm">
            <Move size={16} className="text-blue-500" /> Kéo thả nhãn vào đúng vị trí của nó!
          </p>
        )}
      </div>

      <section className="space-y-12">
        <div className="flex items-center gap-6 border-l-[12px] border-blue-700 pl-8 py-3 bg-blue-50/30 rounded-r-3xl">
          <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Phần 1: Vai trò các chất</h3>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-16 py-16 bg-blue-50/50 rounded-[56px] border-4 border-dashed border-blue-100 shadow-inner">
          {data.part1.reactants.map((reactant, idx) => (
            <div key={idx} className="flex flex-col items-center gap-10">
              <div className="text-5xl font-black text-slate-800 bg-white px-12 py-8 rounded-[36px] shadow-xl border border-slate-100 min-w-[160px] text-center transform hover:scale-105 transition-transform">
                {formatFormula(reactant.formula)}
              </div>
              <div 
                draggable={!!answersPart1[idx] && !showResults} 
                onDragOver={(e) => e.preventDefault()} 
                onDrop={(e) => handleDropPart1(idx, e.dataTransfer.getData('text'))} 
                className={`w-56 h-20 border-4 border-dashed rounded-[28px] flex items-center justify-center transition-all cursor-pointer select-none group relative shadow-inner ${answersPart1[idx] ? (showResults ? (answersPart1[idx] === reactant.type ? 'bg-green-500 border-green-600 text-white shadow-xl scale-110' : 'bg-red-500 border-red-600 text-white shadow-xl scale-110') : 'bg-blue-700 border-blue-800 text-white shadow-2xl scale-110 rotate-2') : 'bg-white/90 border-blue-100 text-blue-200 hover:border-blue-400 hover:bg-white'}`} 
              >
                {answersPart1[idx] ? <span className="font-black uppercase tracking-tight text-lg">{answersPart1[idx] === 'reductant' ? 'Chất khử' : 'Chất oxi hóa'}</span> : <span className="text-xs font-black uppercase tracking-widest opacity-40">Thả vào đây</span>}
              </div>
            </div>
          ))}
        </div>
        {!showResults && (
          <div className="flex justify-center gap-10 p-8 bg-slate-900 rounded-[40px] shadow-2xl">
            <div className="flex items-center gap-8">
              <span className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">Nhãn chất phản ứng:</span>
              {!answersPart1.includes('reductant') && <DraggableLabel type="reductant" text="Chất khử" color="bg-blue-600" />}
              {!answersPart1.includes('oxidant') && <DraggableLabel type="oxidant" text="Chất oxi hóa" color="bg-blue-800" />}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-12">
        <div className="flex items-center gap-6 border-l-[12px] border-slate-800 pl-8 py-3 bg-slate-100 rounded-r-3xl">
          <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Phần 2: Các quá trình</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {data.part2.halfReactions.map((hr, idx) => (
            <div key={idx} className="bg-slate-50 p-14 rounded-[56px] border-2 border-slate-100 flex flex-col items-center gap-12 group hover:border-blue-200 transition-all hover:shadow-2xl hover:-translate-y-2">
              <div className="text-3xl font-mono font-black text-blue-900 bg-white px-12 py-8 rounded-[32px] shadow-md border border-slate-100 w-full text-center">{hr.equation}</div>
              <div 
                draggable={!!answersPart2[idx] && !showResults} 
                onDragOver={(e) => e.preventDefault()} 
                onDrop={(e) => handleDropPart2(idx, e.dataTransfer.getData('text'))} 
                className={`w-72 h-20 border-4 border-dashed rounded-[28px] flex items-center justify-center transition-all cursor-pointer select-none group relative shadow-inner ${answersPart2[idx] ? (showResults ? (answersPart2[idx] === hr.type ? 'bg-green-500 border-green-600 text-white shadow-xl scale-110' : 'bg-red-500 border-red-600 text-white shadow-xl scale-110') : 'bg-slate-900 border-black text-white shadow-2xl scale-110 -rotate-2') : 'bg-white/80 border-slate-200 text-slate-200 hover:border-blue-400'}`} 
              >
                {answersPart2[idx] ? <span className="font-black uppercase tracking-tight text-lg">{answersPart2[idx] === 'oxidation' ? 'QT Oxi hóa' : 'Quá trình khử'}</span> : <span className="text-xs font-black uppercase tracking-widest opacity-40">Thả quá trình</span>}
              </div>
            </div>
          ))}
        </div>
        {!showResults && (
          <div className="flex justify-center gap-10 p-8 bg-slate-900 rounded-[40px] shadow-2xl">
            <div className="flex items-center gap-8">
              <span className="text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">Nhãn quá trình:</span>
              {!answersPart2.includes('oxidation') && <DraggableLabel type="oxidation" text="QT Oxi hóa" color="bg-blue-600" />}
              {!answersPart2.includes('reduction') && <DraggableLabel type="reduction" text="Quá trình khử" color="bg-blue-800" />}
            </div>
          </div>
        )}
      </section>

      <div className="pt-16 border-t-8 border-slate-50">
        {!showResults ? (
          <button onClick={checkResults} className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-10 rounded-[48px] shadow-2xl shadow-blue-200 transition-all text-3xl uppercase tracking-[0.2em] active:scale-[0.98]">XÁC NHẬN KẾT QUẢ</button>
        ) : (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <div className={`p-16 rounded-[64px] border-8 shadow-3xl ${isAllCorrect ? 'bg-green-50 border-green-200 text-green-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
              <div className="flex items-center gap-8 mb-12">
                <div className={`p-6 rounded-[36px] shadow-2xl ${isAllCorrect ? 'bg-green-500 text-white shadow-green-200' : 'bg-red-500 text-white shadow-red-200'}`}>
                  {isAllCorrect ? <Star size={48} fill="white" /> : <AlertCircle size={48} />}
                </div>
                <div>
                  <h4 className="font-black text-5xl uppercase tracking-tighter leading-none mb-4">{isAllCorrect ? "Thiên tài Hóa học!" : "Gần chính xác rồi!"}</h4>
                  <p className="text-2xl opacity-70 font-bold italic">{isAllCorrect ? "Em đã làm chủ hoàn toàn các vai trò!" : "Hãy xem kỹ bảng hướng dẫn để rút kinh nghiệm nhé!"}</p>
                </div>
              </div>
              {!isAllCorrect && (
                <div className="mt-12 bg-white/80 p-12 rounded-[48px] backdrop-blur-md border border-white space-y-12 shadow-sm">
                  <h5 className="font-black text-blue-900 uppercase text-sm tracking-[0.4em] pb-6 border-b-2 border-blue-50 flex items-center gap-3"><Info size={24} className="text-blue-700" /> Bảng hướng dẫn chi tiết:</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <p className="font-black text-slate-400 uppercase text-[10px] tracking-[0.3em] ml-4">Phân tích chất phản ứng:</p>
                      {data.part1.reactants.filter(r => r.type !== 'none').map((r, i) => (
                        <div key={i} className="flex items-center justify-between bg-white p-6 rounded-[28px] border-2 border-slate-50 shadow-md transform hover:scale-[1.02] transition-transform">
                           <span className="font-black text-3xl text-slate-800">{r.formula}</span>
                           <span className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest ${r.type === 'reductant' ? 'bg-blue-100 text-blue-700' : 'bg-blue-700 text-white'}`}>{r.type === 'reductant' ? 'Chất khử' : 'Chất oxi hóa'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-6">
                      <p className="font-black text-slate-400 uppercase text-[10px] tracking-[0.3em] ml-4">Phân tích các quá trình:</p>
                      {data.part2.halfReactions.map((hr, i) => (
                        <div key={i} className="flex flex-col gap-4 bg-white p-6 rounded-[28px] border-2 border-slate-50 shadow-md transform hover:scale-[1.02] transition-transform">
                           <span className="font-mono font-black text-2xl text-slate-800 border-b-2 border-slate-50 pb-4 mb-2">{hr.equation}</span>
                           <span className={`text-[10px] font-black uppercase tracking-widest ${hr.type === 'oxidation' ? 'text-blue-600' : 'text-blue-900'}`}>{hr.type === 'oxidation' ? 'Quá trình oxi hóa' : 'Quá trình khử'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <button onClick={() => { setData(null); setAnswersPart1([]); setAnswersPart2([]); setShowResults(false); }} className="bg-blue-700 text-white font-black py-8 rounded-[40px] hover:bg-blue-800 transition-all text-2xl shadow-2xl shadow-blue-100 uppercase tracking-widest">THỬ PHẢN ỨNG MỚI</button>
              <button onClick={onBack} className="bg-white border-4 border-slate-100 text-slate-400 font-black py-8 rounded-[40px] hover:bg-slate-50 transition-all text-2xl uppercase tracking-widest">VỀ TRANG CHỦ</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DraggableLabel: React.FC<{ type: string; text: string; color: string }> = ({ type, text, color }) => (
  <div draggable onDragStart={(e) => { e.dataTransfer.setData('text', type); }} className={`${color} text-white px-10 py-4 rounded-2xl cursor-grab active:cursor-grabbing shadow-xl font-black text-sm uppercase tracking-widest hover:scale-110 transition-all border-b-[6px] border-black/20 flex items-center gap-4 active:scale-95 group ring-4 ring-white/5`}>
    <Move size={20} className="text-white/40 group-hover:text-white transition-colors" /> {text}
  </div>
);

export default RedoxIdentificationGame;
