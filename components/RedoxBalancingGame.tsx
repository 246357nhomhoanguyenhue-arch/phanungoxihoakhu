
import React, { useState } from 'react';
import { ArrowLeft, CheckCircle, AlertCircle, RefreshCw, ChevronRight, Atom, Sparkles, Star } from 'lucide-react';
import { chemistryService } from '../services/gemini';

interface Props {
  onBack: () => void;
  onResult: (complex: boolean, reaction: string, status: string, failedStep: string, retries: number) => void;
  onRetry: () => void;
}

const RedoxBalancingGame: React.FC<Props> = ({ onBack, onResult, onRetry }) => {
  const [inputReaction, setInputReaction] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [data, setData] = useState<any>(null);
  const [retries, setRetries] = useState(0);
  
  const [step1Answers, setStep1Answers] = useState<string[]>([]);
  const [step1Feedback, setStep1Feedback] = useState<any>(null);
  const [step2Inputs, setStep2Inputs] = useState({ oxidant: '', reductant: '', oxidation: '', reduction: '' });
  const [step2Feedback, setStep2Feedback] = useState<any>(null);
  const [step3Inputs, setStep3Inputs] = useState({ oxFactor: '', redFactor: '' });
  const [step3Feedback, setStep3Feedback] = useState<any>(null);
  const [step4Coeffs, setStep4Coeffs] = useState<string[]>([]);
  const [step4Feedback, setStep4Feedback] = useState<any>(null);

  const handleStart = async () => {
    if (!inputReaction) return;
    setLoading(true);
    setRetries(0);
    try {
      const result = await chemistryService.getBalancingSteps(inputReaction);
      setData(result);
      setStep1Answers(result.step1.equationParts.filter((p: any) => p.hasInput).map(() => ''));
      setStep4Coeffs(new Array(result.step4.coefficients.length).fill(''));
      setActiveStep(1);
    } catch (error) {
      alert("Lỗi khi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = (isCorrect: boolean, successMsg: string, failMsg: string, feedbackSetter: any, extra?: any) => {
    if (!isCorrect) {
      setRetries(prev => prev + 1);
      onRetry();
    }
    feedbackSetter({ isCorrect, message: isCorrect ? successMsg : failMsg, ...extra });
  };

  const checkStep1 = () => {
    const correctAnswers = data.step1.equationParts.filter((p: any) => p.hasInput).map((p: any) => p.correctValue);
    const isCorrect = step1Answers.every((ans, idx) => ans.trim() === correctAnswers[idx].trim());
    handleFeedback(isCorrect, "Em làm giỏi lắm!", "Cố gắng hơn nhé!", setStep1Feedback, { explanation: data.step1.explanation });
  };

  const checkStep2 = () => {
    handleFeedback(true, "Tuyệt vời, tiếp tục nào!", "Cố gắng hơn nhé!", setStep2Feedback, { answer: data.step2 });
  };

  const checkStep3 = () => {
    const isCorrect = parseInt(step3Inputs.oxFactor) === data.step3.oxidationFactor && 
                      parseInt(step3Inputs.redFactor) === data.step3.reductionFactor;
    handleFeedback(isCorrect, "Rất chính xác!", "Hãy kiểm tra lại bội chung nhé!", setStep3Feedback, { explanation: data.step3.explanation });
  };

  const checkStep4 = () => {
    const isCorrect = step4Coeffs.every((c, i) => {
      const target = data.step4.coefficients[i].toString();
      const userValue = c.trim();
      return target === '1' ? (userValue === '' || userValue === '1') : (userValue === target);
    });
    
    const status = isCorrect ? "Hoàn thành" : "Thất bại";
    const failedStep = isCorrect ? "Không" : `Bước ${activeStep}`;
    onResult(inputReaction.length > 20, inputReaction, status, failedStep, retries);
    
    handleFeedback(isCorrect, "Em đã hoàn thành xuất sắc!", "Cố gắng hơn một chút nữa nhé!", setStep4Feedback, { 
      explanation: data.step4.explanation || `Hệ số đúng là: ${data.step4.coefficients.join(', ')}` 
    });
  };

  const formatFormula = (formula: string) => {
    return formula.split('').map((char, i) => (
      isNaN(parseInt(char)) || i === 0 ? <span key={i}>{char}</span> : <sub key={i} className="text-[0.7em]">{char}</sub>
    ));
  };

  if (activeStep === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-12 p-12 bg-white rounded-[48px] shadow-2xl border border-blue-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Atom size={160} className="text-blue-700 rotate-12" />
        </div>
        <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-blue-700 mb-10 transition-colors font-black uppercase text-[10px] tracking-widest group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Trang chủ
        </button>
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="w-24 h-24 bg-blue-50 rounded-[32px] flex items-center justify-center mb-8 shadow-inner ring-8 ring-blue-50/50">
            <Atom className="text-blue-700 w-14 h-14" />
          </div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase leading-none">Cân Bằng Phản Ứng</h2>
          <p className="text-blue-600 font-black uppercase tracking-[0.4em] text-[10px] mt-4 opacity-70">Nghệ thuật thăng bằng Electron</p>
        </div>
        <div className="space-y-8 relative z-10">
          <div className="bg-slate-50 p-10 rounded-[40px] border-2 border-dashed border-blue-200 shadow-inner">
            <label className="block font-black text-slate-500 mb-6 uppercase text-[10px] tracking-widest">Phương trình hóa học:</label>
            <input 
              type="text" 
              className="w-full p-6 border-2 border-slate-100 rounded-3xl text-2xl font-mono focus:border-blue-700 focus:ring-8 focus:ring-blue-50 outline-none transition-all font-black text-center text-blue-900 bg-white" 
              placeholder="Vd: Cu + HNO3 -> Cu(NO3)2 + NO + H2O" 
              value={inputReaction} 
              onChange={(e) => setInputReaction(e.target.value)} 
            />
          </div>
          <button 
            onClick={handleStart} 
            disabled={loading || !inputReaction} 
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-7 rounded-[32px] transition-all shadow-2xl shadow-blue-100 flex items-center justify-center gap-4 active:scale-[0.98] disabled:opacity-50 uppercase tracking-[0.2em] text-lg"
          >
            {loading ? <RefreshCw className="animate-spin" /> : <Sparkles size={28} />}
            {loading ? "Đang phân tích..." : "BẮT ĐẦU CÂN BẰNG"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto mt-8 p-12 bg-white rounded-[64px] shadow-2xl border border-blue-50 space-y-16 mb-20 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10 border-b-8 border-slate-50 pb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center text-white font-black text-sm">{activeStep}</div>
             <span className="text-blue-700 font-black text-xs uppercase tracking-[0.4em]">Giai đoạn {activeStep} / 4</span>
          </div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase leading-tight">
            {activeStep === 1 ? 'Xác định Số oxi hóa' : activeStep === 2 ? 'Xác định Chất & Quá trình' : activeStep === 3 ? 'Xác định Hệ số tỉ lệ' : 'Hoàn thành Hệ số cân bằng'}
          </h2>
        </div>
        <div className="bg-slate-900 px-12 py-8 rounded-[40px] border-b-[12px] border-slate-700 text-white font-mono font-black text-3xl shadow-2xl shadow-slate-200">
          {inputReaction}
        </div>
      </div>

      {activeStep === 1 && (
        <div className="space-y-16 animate-in fade-in duration-700">
          <p className="text-slate-400 font-black uppercase text-[10px] tracking-[0.4em] text-center opacity-70">Nhập số oxi hóa vào các ô trống phía trên nguyên tố:</p>
          <div className="flex flex-wrap items-end justify-center gap-x-4 gap-y-24 p-16 bg-blue-50/50 rounded-[56px] border-4 border-dashed border-blue-100 min-h-[300px] shadow-inner">
            {data.step1.equationParts.map((part: any, idx: number) => {
              const inputIdx = data.step1.equationParts.slice(0, idx).filter((p: any) => p.hasInput).length;
              return (
                <div key={idx} className="relative flex flex-col items-center">
                  {part.hasInput && (
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 scale-125">
                      <input 
                        type="text" 
                        className={`w-16 h-14 text-center text-2xl font-black border-4 rounded-2xl transition-all ${step1Feedback ? (step1Answers[inputIdx].trim() === part.correctValue.trim() ? 'bg-green-500 border-green-600 text-white' : 'bg-red-500 border-red-600 text-white') : 'bg-white border-blue-200 text-blue-900 focus:border-blue-700 focus:ring-8 focus:ring-blue-100 outline-none shadow-lg shadow-blue-50'}`} 
                        value={step1Answers[inputIdx]} 
                        onChange={(e) => { const next = [...step1Answers]; next[inputIdx] = e.target.value; setStep1Answers(next); }} 
                        placeholder="?" 
                        disabled={!!step1Feedback} 
                      />
                    </div>
                  )}
                  <span className={`text-6xl font-black font-mono tracking-tighter ${part.hasInput ? 'text-blue-900' : 'text-slate-300'}`}>{part.text}</span>
                </div>
              );
            })}
          </div>
          {step1Feedback && (
            <div className={`p-12 rounded-[56px] border-8 animate-in slide-in-from-bottom-8 ${step1Feedback.isCorrect ? 'bg-green-50 border-green-100 text-green-900 shadow-xl' : 'bg-red-50 border-red-100 text-red-900 shadow-xl'}`}>
              <div className="flex items-center gap-6 mb-8 font-black text-4xl uppercase tracking-tighter">{step1Feedback.isCorrect ? <CheckCircle className="text-green-500" size={48} /> : <AlertCircle className="text-red-500" size={48} />}{step1Feedback.message}</div>
              {!step1Feedback.isCorrect && <div className="text-slate-800 bg-white/70 p-10 rounded-[40px] border border-white mt-6 text-xl leading-relaxed shadow-sm"><strong className="text-blue-900 block mb-4 uppercase text-xs tracking-[0.3em]">Hướng dẫn từ cô:</strong> {step1Feedback.explanation}</div>}
            </div>
          )}
          {!step1Feedback ? (
            <button onClick={checkStep1} className="w-full bg-blue-700 text-white py-8 rounded-[40px] font-black text-3xl shadow-2xl shadow-blue-200 uppercase tracking-[0.2em] active:scale-[0.98]">XÁC NHẬN</button>
          ) : (
            <button onClick={() => setActiveStep(2)} className="w-full bg-slate-900 text-white py-8 rounded-[40px] font-black text-3xl flex items-center justify-center gap-6 uppercase tracking-[0.2em] shadow-2xl shadow-slate-100 transition-all hover:bg-black">TIẾP THEO <ChevronRight size={32} /></button>
          )}
        </div>
      )}

      {activeStep === 2 && (
        <div className="space-y-16 animate-in fade-in duration-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="bg-blue-50/50 p-12 rounded-[48px] border-4 border-blue-100 shadow-inner group hover:bg-white transition-colors">
              <label className="block text-xs font-black text-blue-600 mb-6 uppercase tracking-[0.4em]">Chất khử:</label>
              <input type="text" className="w-full p-6 border-2 rounded-3xl font-black text-3xl border-blue-50 bg-white focus:border-blue-700 focus:ring-8 focus:ring-blue-100 outline-none transition-all text-blue-900" value={step2Inputs.reductant} onChange={e => setStep2Inputs({...step2Inputs, reductant: e.target.value})} disabled={!!step2Feedback} />
            </div>
            <div className="bg-blue-50/50 p-12 rounded-[48px] border-4 border-blue-100 shadow-inner group hover:bg-white transition-colors">
              <label className="block text-xs font-black text-blue-600 mb-6 uppercase tracking-[0.4em]">Chất oxi hóa:</label>
              <input type="text" className="w-full p-6 border-2 rounded-3xl font-black text-3xl border-blue-50 bg-white focus:border-blue-700 focus:ring-8 focus:ring-blue-100 outline-none transition-all text-blue-900" value={step2Inputs.oxidant} onChange={e => setStep2Inputs({...step2Inputs, oxidant: e.target.value})} disabled={!!step2Feedback} />
            </div>
            <div className="lg:col-span-2 bg-slate-50 p-12 rounded-[48px] border-4 border-slate-100 shadow-inner group hover:bg-white transition-colors">
              <label className="block text-xs font-black text-slate-400 mb-6 uppercase tracking-[0.4em]">Quá trình oxi hóa:</label>
              <input type="text" className="w-full p-8 border-2 rounded-3xl font-mono font-black text-4xl border-slate-50 bg-white focus:border-blue-700 focus:ring-8 focus:ring-blue-100 outline-none transition-all text-blue-900" value={step2Inputs.oxidation} onChange={e => setStep2Inputs({...step2Inputs, oxidation: e.target.value})} disabled={!!step2Feedback} />
            </div>
            <div className="lg:col-span-2 bg-slate-50 p-12 rounded-[48px] border-4 border-slate-100 shadow-inner group hover:bg-white transition-colors">
              <label className="block text-xs font-black text-slate-400 mb-6 uppercase tracking-[0.4em]">Quá trình khử:</label>
              <input type="text" className="w-full p-8 border-2 rounded-3xl font-mono font-black text-4xl border-slate-50 bg-white focus:border-blue-700 focus:ring-8 focus:ring-blue-100 outline-none transition-all text-blue-900" value={step2Inputs.reduction} onChange={e => setStep2Inputs({...step2Inputs, reduction: e.target.value})} disabled={!!step2Feedback} />
            </div>
          </div>
          {step2Feedback && (
            <div className="p-16 rounded-[64px] bg-blue-900 border-[12px] border-blue-800 text-white shadow-3xl">
              <div className="flex items-center gap-8 mb-12 font-black text-5xl uppercase tracking-tighter"><CheckCircle className="text-blue-400" size={56} />{step2Feedback.message}</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-blue-100 bg-white/5 p-12 rounded-[48px] border border-white/10 backdrop-blur-sm">
                <div className="space-y-3"><p className="text-xs uppercase font-black tracking-[0.3em] text-blue-400">Chất khử:</p><p className="text-4xl font-black text-white">{data.step2.reductant}</p></div>
                <div className="space-y-3"><p className="text-xs uppercase font-black tracking-[0.3em] text-blue-400">Chất oxi hóa:</p><p className="text-4xl font-black text-white">{data.step2.oxidant}</p></div>
                <div className="md:col-span-2 space-y-3 pt-10 border-t border-white/10"><p className="text-xs uppercase font-black tracking-[0.3em] text-blue-400">Quá trình oxi hóa:</p><p className="text-4xl font-mono font-black text-white">{data.step2.oxidationProcess}</p></div>
                <div className="md:col-span-2 space-y-3 pt-10 border-t border-white/10"><p className="text-xs uppercase font-black tracking-[0.3em] text-blue-400">Quá trình khử:</p><p className="text-4xl font-mono font-black text-white">{data.step2.reductionProcess}</p></div>
              </div>
            </div>
          )}
          {!step2Feedback ? <button onClick={checkStep2} className="w-full bg-blue-700 text-white py-8 rounded-[40px] font-black text-3xl shadow-2xl shadow-blue-200 uppercase tracking-[0.2em] active:scale-[0.98]">KIỂM TRA ĐÁP ÁN</button> : <button onClick={() => setActiveStep(3)} className="w-full bg-slate-900 text-white py-8 rounded-[40px] font-black text-3xl flex items-center justify-center gap-6 uppercase tracking-[0.2em] shadow-2xl transition-all hover:bg-black">TIẾP THEO <ChevronRight size={32} /></button>}
        </div>
      )}

      {activeStep === 3 && (
        <div className="space-y-16 text-center animate-in fade-in duration-700">
          <p className="text-slate-400 font-black uppercase text-[10px] tracking-[0.4em] opacity-70">Sử dụng quy tắc nhân chéo để bảo toàn số Electron:</p>
          <div className="flex flex-col md:flex-row items-center justify-center gap-16 bg-blue-50/50 p-20 rounded-[64px] border-4 border-blue-100 shadow-inner">
            <div className="flex flex-col items-center">
              <span className="text-xs font-black mb-8 text-blue-700 uppercase tracking-[0.3em]">Hệ số QT Oxi hóa</span>
              <input type="text" className="w-32 h-32 text-center text-6xl font-black border-8 rounded-[48px] border-blue-100 bg-white text-blue-900 focus:border-blue-700 focus:ring-[16px] focus:ring-blue-100 outline-none transition-all shadow-2xl" value={step3Inputs.oxFactor} onChange={e => setStep3Inputs({...step3Inputs, oxFactor: e.target.value})} disabled={!!step3Feedback} />
            </div>
            <div className="text-9xl font-black text-blue-200 select-none">×</div>
            <div className="flex flex-col items-center">
              <span className="text-xs font-black mb-8 text-blue-900 uppercase tracking-[0.3em]">Hệ số QT Khử</span>
              <input type="text" className="w-32 h-32 text-center text-6xl font-black border-8 rounded-[48px] border-blue-100 bg-white text-blue-900 focus:border-blue-700 focus:ring-[16px] focus:ring-blue-100 outline-none transition-all shadow-2xl" value={step3Inputs.redFactor} onChange={e => setStep3Inputs({...step3Inputs, redFactor: e.target.value})} disabled={!!step3Feedback} />
            </div>
          </div>
          {step3Feedback && (
            <div className={`p-16 rounded-[64px] border-8 animate-in zoom-in-95 duration-500 ${step3Feedback.isCorrect ? 'bg-green-50 border-green-100 text-green-900 shadow-xl' : 'bg-red-50 border-red-100 text-red-900 shadow-xl'}`}>
              <div className="font-black text-4xl mb-8 flex items-center justify-center gap-6 uppercase tracking-tighter">{step3Feedback.isCorrect ? <CheckCircle size={48} /> : <AlertCircle size={48} />}{step3Feedback.message}</div>
              <div className="text-slate-700 bg-white/70 p-10 rounded-[40px] border border-white inline-block text-2xl leading-relaxed shadow-sm"><strong className="text-blue-900 block mb-4 uppercase text-xs tracking-[0.3em]">Giải thích chi tiết:</strong> {step3Feedback.explanation}</div>
            </div>
          )}
          {!step3Feedback ? <button onClick={checkStep3} className="w-full bg-blue-700 text-white py-8 rounded-[40px] font-black text-3xl shadow-2xl shadow-blue-200 uppercase tracking-[0.2em] active:scale-[0.98]">XÁC NHẬN HỆ SỐ</button> : <button onClick={() => setActiveStep(4)} className="w-full bg-slate-900 text-white py-8 rounded-[40px] font-black text-3xl flex items-center justify-center gap-6 uppercase tracking-[0.2em] transition-all hover:bg-black">TIẾP THEO <ChevronRight size={32} /></button>}
        </div>
      )}

      {activeStep === 4 && (
        <div className="space-y-16 animate-in fade-in duration-700">
          <p className="text-slate-400 font-black uppercase text-[10px] tracking-[0.4em] text-center opacity-70">Bước cuối: Điền các hệ số cân bằng vào phương trình (Hệ số 1 có thể để trống):</p>
          <div className="p-16 bg-slate-900 border-b-[16px] border-slate-700 rounded-[64px] flex flex-wrap items-center justify-center gap-y-24 gap-x-10 text-4xl font-mono shadow-3xl">
            {inputReaction.split(/(\s+)/).filter(p => p.trim() !== '').map((part, i) => {
               const isChemical = /[A-Z]/.test(part);
               if (isChemical) {
                  const chemicalParts = inputReaction.split(/(\s+)/).filter(p => p.trim() !== '' && /[A-Z]/.test(p));
                  const coeffIndex = chemicalParts.indexOf(part);
                  return (
                    <div key={i} className="flex items-center gap-6">
                      <input 
                        type="text" 
                        className={`w-20 h-20 border-[6px] text-center text-3xl font-black rounded-[28px] shadow-2xl transition-all ${step4Feedback ? (step4Coeffs[coeffIndex].trim() === data.step4.coefficients[coeffIndex].toString() || (data.step4.coefficients[coeffIndex].toString() === '1' && step4Coeffs[coeffIndex].trim() === '') ? 'bg-green-500 border-green-600 text-white' : 'bg-red-500 border-red-600 text-white') : 'bg-slate-800 border-slate-700 text-white focus:bg-white focus:text-slate-900 focus:border-blue-700 focus:ring-[12px] focus:ring-blue-100 outline-none'}`} 
                        value={step4Coeffs[coeffIndex] || ''} 
                        onChange={(e) => { const next = [...step4Coeffs]; next[coeffIndex] = e.target.value; setStep4Coeffs(next); }} 
                        placeholder="1" 
                        disabled={!!step4Feedback} 
                      />
                      <span className="font-black text-blue-200 tracking-tighter text-5xl">{formatFormula(part)}</span>
                    </div>
                  );
               }
               return <span key={i} className={`text-slate-500 font-black text-6xl ${part === '->' ? 'text-white mx-10' : ''}`}>{part}</span>;
            })}
          </div>
          {step4Feedback && (
            <div className={`p-16 rounded-[72px] border-[10px] animate-in slide-in-from-bottom-12 duration-1000 ${step4Feedback.isCorrect ? 'bg-green-50 border-green-100 text-green-900 shadow-2xl shadow-green-100' : 'bg-red-50 border-red-100 text-red-900 shadow-2xl shadow-red-100'}`}>
              <div className="flex items-center gap-8 font-black text-5xl mb-12 leading-none">{step4Feedback.isCorrect ? <Star className="text-green-500" size={64} fill="currentColor" /> : <AlertCircle className="text-red-500" size={64} />}{step4Feedback.message}</div>
              <div className="bg-white/90 p-14 rounded-[56px] border-4 border-white shadow-xl shadow-slate-100">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-800 mb-8 pb-4 border-b-2 border-blue-50">Phương trình hoàn chỉnh:</p>
                <p className="font-mono text-5xl font-black text-blue-900 tracking-tighter leading-tight break-words">{data.step4.balancedEquation}</p>
                {!step4Feedback.isCorrect && <div className="mt-12 pt-12 text-slate-700 border-t-4 border-dashed border-slate-100 text-2xl leading-relaxed"><strong>Giải thích chi tiết:</strong> {step4Feedback.explanation}</div>}
              </div>
            </div>
          )}
          {!step4Feedback ? (
            <button onClick={checkStep4} className="w-full bg-blue-700 text-white py-10 rounded-[48px] font-black text-3xl shadow-2xl shadow-blue-200 active:scale-[0.98] uppercase tracking-[0.3em]">HOÀN TẤT CÂN BẰNG</button>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <button onClick={() => { setActiveStep(0); setData(null); setInputReaction(''); }} className="bg-slate-900 text-white py-8 rounded-[40px] font-black text-2xl flex items-center justify-center gap-6 shadow-2xl transition-all hover:bg-black uppercase tracking-widest">THỬ PHƯƠNG TRÌNH KHÁC</button>
              <button onClick={onBack} className="bg-white border-4 border-slate-100 text-slate-400 py-8 rounded-[40px] font-black text-2xl uppercase tracking-widest shadow-sm hover:bg-slate-50">VỀ TRANG CHỦ</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RedoxBalancingGame;
