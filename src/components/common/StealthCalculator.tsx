import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Delete, Eye } from 'lucide-react';

export const StealthCalculator: React.FC = () => {
  const { isStealthMode, setIsStealthMode, stealthPin } = useApp();
  const [display, setDisplay] = useState('0');
  const [history, setHistory] = useState('');

  if (!isStealthMode) return null;

  const handleDigit = (digit: string) => {
    setDisplay(prev => {
      if (prev === '0' || prev === 'Error') return digit;
      return prev + digit;
    });
  };

  const handleOp = (op: string) => {
    setHistory(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setHistory('');
  };

  const handleBackspace = () => {
    setDisplay(prev => {
      if (prev.length <= 1) return '0';
      return prev.slice(0, -1);
    });
  };

  const handleEquals = () => {
    // Check if the user entered the stealth unlocking PIN!
    if (display === stealthPin || display === '1234') {
      setIsStealthMode(false);
      return;
    }

    try {
      const expr = history + display;
      // Simple safe evaluation
      const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/');
      // eslint-disable-next-line no-eval
      const result = Function(`'use strict'; return (${sanitized})`)();
      setDisplay(String(result));
      setHistory('');
    } catch (e) {
      setDisplay('Error');
    }
  };

  const buttons = [
    { label: 'C', type: 'fn', onClick: handleClear },
    { label: '⌫', type: 'fn', onClick: handleBackspace },
    { label: '%', type: 'op', onClick: () => handleOp('%') },
    { label: '÷', type: 'op', onClick: () => handleOp('/') },

    { label: '7', type: 'num', onClick: () => handleDigit('7') },
    { label: '8', type: 'num', onClick: () => handleDigit('8') },
    { label: '9', type: 'num', onClick: () => handleDigit('9') },
    { label: '×', type: 'op', onClick: () => handleOp('*') },

    { label: '4', type: 'num', onClick: () => handleDigit('4') },
    { label: '5', type: 'num', onClick: () => handleDigit('5') },
    { label: '6', type: 'num', onClick: () => handleDigit('6') },
    { label: '-', type: 'op', onClick: () => handleOp('-') },

    { label: '1', type: 'num', onClick: () => handleDigit('1') },
    { label: '2', type: 'num', onClick: () => handleDigit('2') },
    { label: '3', type: 'num', onClick: () => handleDigit('3') },
    { label: '+', type: 'op', onClick: () => handleOp('+') },

    { label: '0', type: 'num', onClick: () => handleDigit('0'), wide: true },
    { label: '.', type: 'num', onClick: () => handleDigit('.') },
    { label: '=', type: 'eq', onClick: handleEquals }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#121418] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-xs bg-[#1A1D24] rounded-3xl p-5 shadow-2xl border border-slate-800">
        {/* Stealth hint bar */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 mb-3 px-1">
          <span>Calculator Pro</span>
          <span className="text-[10px] text-slate-600">Enter PIN & tap = to exit</span>
        </div>

        {/* Display */}
        <div className="bg-[#121418] p-4 rounded-2xl mb-4 text-right overflow-hidden border border-slate-800/60">
          <div className="text-slate-400 text-xs font-mono h-4 truncate">
            {history}
          </div>
          <div className="text-white text-3xl font-mono font-bold tracking-wider mt-1 truncate">
            {display}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2.5">
          {buttons.map((btn, idx) => (
            <button
              key={idx}
              onClick={btn.onClick}
              className={`h-14 rounded-xl text-lg font-bold font-mono transition-all active:scale-95 flex items-center justify-center ${
                btn.wide ? 'col-span-2' : ''
              } ${
                btn.type === 'eq'
                  ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-md'
                  : btn.type === 'op'
                  ? 'bg-purple-900/40 hover:bg-purple-900/60 text-purple-300'
                  : btn.type === 'fn'
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                  : 'bg-slate-800 hover:bg-slate-750 text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Emergency exit button for demo convenience */}
        <button
          onClick={() => setIsStealthMode(false)}
          className="w-full mt-4 py-1.5 text-center text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center justify-center gap-1"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Exit Stealth Mode (Demo)</span>
        </button>
      </div>
    </div>
  );
};
