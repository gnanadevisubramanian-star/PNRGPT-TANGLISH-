
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 p-4 border-b border-gray-700 shadow-lg">
      <h1 className="text-2xl font-bold text-center text-white tracking-wider">
        <span className="text-blue-400">PNR</span>GPT
      </h1>
      <p className="text-center text-sm text-gray-400">The Tanglish AI Companion</p>
    </header>
  );
};

export default Header;
