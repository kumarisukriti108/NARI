import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { CyberThreatAnalysis } from '../../../types';
import { 
  MessageSquareWarning, 
  Send, 
  ShieldAlert, 
  ShieldCheck, 
  Copy, 
  Check, 
  Lock, 
  PhoneCall,
  History,
  Trash2,
  AlertTriangle,
  Scale,
  FileText,
  Search,
  ExternalLink,
  Sparkles
} from 'lucide-react';

export const CyberThreatModule: React.FC = () => {
  const { analyzeCyberMessage, uploadVaultFile, cyberAnalyses } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [senderInput, setSenderInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<CyberThreatAnalysis | null>(null);
  const [copiedFir, setCopiedFir] = useState(false);
  const [savedToVault, setSavedToVault] = useState(false);

  const handleRunAnalysis = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageInput.trim()) return;

    setIsAnalyzing(true);
    setSavedToVault(false);
    setCopiedFir(false);

    try {
      const result = await analyzeCyberMessage(messageInput, senderInput || 'Unknown Contact');
      setCurrentAnalysis(result);
    } catch (err) {
      console.error('[ANALYSIS FAILED]:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyFir = () => {
    if (!currentAnalysis) return;
    navigator.clipboard.writeText(currentAnalysis.firDraft);
    setCopiedFir(true);
    setTimeout(() => setCopiedFir(false), 2000);
  };

  const handleSaveToVault = async () => {
    if (!currentAnalysis) return;
    const formData = new FormData();
    formData.append('title', `Cyber Threat: ${currentAnalysis.classification.toUpperCase()}`);
    formData.append('category', 'message');
    formData.append('threatLevel', currentAnalysis.riskScore > 75 ? 'Critical' : 'Severe');
    formData.append('threatTag', `Cyber: ${currentAnalysis.classification}`);
    formData.append('notes', `Scanned Message: "${currentAnalysis.inputContent}"\n\nSender: ${currentAnalysis.senderInfo || 'Unknown'}\n\nFlags: ${currentAnalysis.detectedFlags.join(', ')}`);

    const blob = new Blob([
      `EVIDENCE DOSSIER: CYBER INTIMIDATION\n\n` +
      `Sender: ${currentAnalysis.senderInfo}\n` +
      `Date Analyzed: ${currentAnalysis.analyzedAt}\n` +
      `Threat Classification: ${currentAnalysis.classification.toUpperCase()}\n` +
      `Severity Score: ${currentAnalysis.riskScore}%\n\n` +
      `Raw Message Text:\n"${currentAnalysis.inputContent}"\n\n` +
      `Statutes Invoked:\n` + currentAnalysis.applicableLaws.map(l => `- ${l.section}: ${l.description}`).join('\n') + `\n\n` +
      `Formal Complaint Draft:\n${currentAnalysis.firDraft}`
    ], { type: 'text/plain' });

    formData.append('file', blob, `threat-${Date.now()}.txt`);

    await uploadVaultFile(formData);
    setSavedToVault(true);
  };

  return (
    <div className="space-y-5 animate-fade-in pb-16 max-w-5xl mx-auto">
      {/* 1. TOP HEADER BAR */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4 text-purple-600" />
            <span>Cyber Threat AI &bull; Harassment & Intimidation Detection</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Cyber Threat & Digital Forensic Analyzer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Parses threatening SMS, emails, social DMs, or suspicious links. Generates legal FIR drafts with IT Act citations.
          </p>
        </div>

        <a
          href="https://cybercrime.gov.in"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
          <span>National Cyber Cell (1930)</span>
        </a>
      </div>

      {/* 2. SCAN INPUT FORM */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
        <form onSubmit={handleRunAnalysis} className="space-y-3.5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="w-full sm:w-1/3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sender Info (Phone / Social Handle)</label>
              <input
                type="text"
                placeholder="e.g., +91 98765 00000 or @anonymous"
                value={senderInput}
                onChange={e => setSenderInput(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>

            <div className="flex-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harassing Message / Suspicious URL</label>
              <input
                type="text"
                placeholder="Paste message, email text, stalking note, or suspicious link..."
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Scale className="w-3.5 h-3.5 text-purple-600" />
              <span>Evaluated against IPC Sections 354D, 503, 506, 509 & IT Act 66E/67</span>
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || !messageInput.trim()}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs disabled:opacity-50 transition-all shadow-xs flex items-center gap-1.5"
            >
              {isAnalyzing ? (
                <span>Forensic Engine Running...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Analyze Threat & Draft FIR</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 3. ANALYSIS RESULTS */}
      {currentAnalysis && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4 animate-fade-in text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">Threat Assessment:</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                  currentAnalysis.riskScore > 70 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {currentAnalysis.classification} ({currentAnalysis.riskScore}% Severity)
                </span>
              </div>
              <span className="text-slate-500 text-[11px] mt-0.5 block">
                Sender: {currentAnalysis.senderInfo} &bull; Timestamp: {currentAnalysis.analyzedAt}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyFir}
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1 transition-colors"
              >
                {copiedFir ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFir ? 'FIR Copied' : 'Copy FIR Draft'}</span>
              </button>

              <button
                onClick={handleSaveToVault}
                disabled={savedToVault}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold flex items-center gap-1 transition-colors shadow-xs disabled:opacity-70"
              >
                {savedToVault ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{savedToVault ? 'Sealed in Vault' : 'Save to SHE-Vault'}</span>
              </button>
            </div>
          </div>

          {/* Applicable Legal Sections */}
          <div className="space-y-2">
            <span className="font-bold text-slate-800 block">Applicable Legal Statutes & Penalties:</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {currentAnalysis.applicableLaws.map((law, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-purple-700 text-xs">{law.section}</span>
                    <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                      {law.penalty}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{law.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FIR Draft Box */}
          <div className="space-y-1.5 pt-2">
            <span className="font-bold text-slate-800 block">Pre-Filled Formal Police FIR / Cyber Cell Complaint Draft:</span>
            <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
              {currentAnalysis.firDraft}
            </pre>
          </div>
        </div>
      )}

      {/* 4. PREVIOUS SCANS LIST / EMPTY STATE */}
      {!currentAnalysis && cyberAnalyses.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
          <MessageSquareWarning className="w-8 h-8 text-purple-400 mx-auto" />
          <h4 className="text-sm font-bold text-slate-800">Waiting for analysis.</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Paste any harassing message, stalking note, extortion threat, or suspicious link above. The forensic engine will evaluate legal statutes and draft an admissible FIR complaint.
          </p>
        </div>
      ) : cyberAnalyses.length > 0 && (
        <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-purple-600" />
              <h3 className="font-bold text-slate-900">Recent Forensic Scans ({cyberAnalyses.length})</h3>
            </div>
          </div>

          <div className="space-y-2">
            {cyberAnalyses.map(item => (
              <div
                key={item.id}
                onClick={() => setCurrentAnalysis(item)}
                className="p-3 rounded-xl bg-slate-50 hover:bg-purple-50/60 border border-slate-100 transition-colors cursor-pointer flex items-center justify-between"
              >
                <div className="truncate max-w-md">
                  <span className="font-semibold text-slate-800 block truncate">"{item.inputContent}"</span>
                  <span className="text-[10px] text-slate-400">Sender: {item.senderInfo} &bull; {item.analyzedAt}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  item.riskScore > 70 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {item.classification} ({item.riskScore}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
