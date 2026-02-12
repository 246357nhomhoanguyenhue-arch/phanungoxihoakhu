
import React, { useState } from 'react';
import { User } from '../types';
import { LogIn, Beaker } from 'lucide-react';
import Footer from './Footer';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      onLogin({ name, email });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-blue-200 p-4">
      <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl p-10 mb-8 border border-blue-100 ring-8 ring-white/50">
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-blue-700 rounded-[28px] flex items-center justify-center mb-6 shadow-xl shadow-blue-200 rotate-3">
            <Beaker className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter text-center leading-tight">Phản ứng<br/>oxi hóa khử</h1>
          <p className="text-blue-600 font-bold text-xs tracking-[0.3em] uppercase mt-3 bg-blue-50 px-4 py-1 rounded-full border border-blue-100">Học viện Hóa học</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Tên đăng nhập</label>
            <input
              type="text"
              required
              className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-700 focus:bg-white outline-none transition-all font-bold text-slate-700"
              placeholder="Nhập họ và tên..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Email học sinh</label>
            <input
              type="email"
              required
              className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-700 focus:bg-white outline-none transition-all font-bold text-slate-700"
              placeholder="Nhập email học sinh..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-200 active:scale-[0.98] uppercase tracking-widest text-sm"
          >
            <LogIn size={20} />
            ĐĂNG NHẬP NGAY
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default Login;
