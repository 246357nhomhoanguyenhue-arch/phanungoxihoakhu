
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full py-8 mt-auto text-center border-t border-blue-50 bg-white">
      <p className="text-blue-900 font-black uppercase tracking-widest text-sm mb-1">Cô Nguyễn Thị Hồng Anh</p>
      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Giáo viên Hóa – Trường THPT Nguyễn Huệ - BRVT</p>
      <div className="mt-4 flex justify-center gap-4">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-200"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
      </div>
    </footer>
  );
};

export default Footer;