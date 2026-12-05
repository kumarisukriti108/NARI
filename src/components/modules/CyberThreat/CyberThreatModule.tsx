import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { CyberThreatAnalysis } from '../../../types';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  MessageSquareWarning, 
  Send, 
  ShieldAlert, 
  Copy, 
  Check, 
  Lock, 
  History,
  Scale,
  ExternalLink
} from 'lucide-react';

export const CyberThreatModule: React.FC = () => {
  const { analyzeCyberMessage, uploadVaultFile, cyberAnalyses } = useApp();

  const [messageInput, setMessageInput] = useState('');
  const [senderInput, setSenderInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<CyberThreatAnalysis | null>(null);
  const [copiedFir, setCopiedFir] = useState(false);
  const [savedToVault, setSavedToVault] = useState(false);
  const [resultTab, setResultTab] = useState<'laws' | 'fir'>('laws');

  const handleRunAnalysis = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageInput.trim()) return;

    setIsAnalyzing(true);
    setSavedToVault(false);
    setCopiedFir(false);

    try {
      const result = await analyzeCyberMessage(messageInput, senderInput || 'Unknown Contact');
      setCurrentAnalysis(result);
      setResultTab('laws');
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
    <ModulePage>
      {/* 1. COMPACT TOP HEADER BAR */}
      <ModuleHeader
        icon={<ShieldAlert className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="Cyber Threat AI • Harassment & Intimidation Detection"
        title="Cyber Threat & Digital Forensic Analyzer"
        subtitle="Parses threatening SMS, emails, social DMs, or suspicious links. Generates legal FIR drafts with IT Act citations."
        actions={
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
            <span>National Cyber Cell (1930)</span>
          </a>
        }
      />

      {/* 2. SINGLE-SCREEN TWO-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 xl:gap-2.5 min-h-0">
        {/* Left Column: Scan Input Form + Recent Scans */}
        <div className="lg:col-span-5 flex flex-col gap-2 xl:gap-2.5 min-h-0 min-w-0">
          {/* Scan Input Form */}
          <div className="p-3 sm:p-4 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft shrink-0">
            <form onSubmit={handleRunAnalysis} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Sender Info (Phone / Social Handle)
                </label>
                <input
                  type="text"
                  placeholder="e.g., +91 98765 00000 or @anonymous"
                  value={senderInput}
                  onChange={e => setSenderInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Harassing Message / Suspicious URL
                </label>
                <textarea
                  rows={3}
                  placeholder="Paste message, email text, stalking note, or suspicious link..."
                  value={messageInput}
                  onChange={e => setMessageInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 min-w-0">
                  <Scale className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span className="truncate">IPC 354D, 503, 506, 509 &amp; IT Act 66E/67</span>
                </div>

                <button
                  type="submit"
                  disabled={isAnalyzing || !messageInput.trim()}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs disabled:opacity-50 transition-all shadow-xs flex items-center justify-center gap-1.5 shrink-0"
                >
                  {isAnalyzing ? (
                    <span>Forensic Engine Running...</span>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Analyze Threat &amp; Draft FIR</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Previous Scans List */}
          <div className="flex-1 min-h-[140px] lg:min-h-0 p-3 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-1.5">
                <History className="w-4 h-4 text-purple-600 shrink-0" />
                <h3 className="font-bold text-slate-900">Recent Forensic Scans ({cyberAnalyses.length})</h3>
              </div>
            </div>

            {cyberAnalyses.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                <MessageSquareWarning className="w-6 h-6 text-purple-400" />
                <p className="font-semibold text-slate-700 text-xs">No forensic scans logged yet.</p>
                <p className="text-[11px] text-slate-400 max-w-xs">
                  Analyzed threats appear here for instant review or vault preservation.
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar space-y-1.5 pr-0.5">
                {cyberAnalyses.map(item => (
                  <div
                    key={item.id}
                    onClick={() => setCurrentAnalysis(item)}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      currentAnalysis?.id === item.id
                        ? 'bg-purple-50 border-purple-300'
                        : 'bg-slate-50 hover:bg-purple-50/60 border-slate-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-800 block truncate">"{item.inputContent}"</span>
                      <span className="text-[10px] text-slate-400 block truncate">Sender: {item.senderInfo} &bull; {item.analyzedAt}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      item.riskScore > 70 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {item.classification} ({item.riskScore}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Analysis Results / Waiting Preview */}
        <div className="lg:col-span-7 p-3 sm:p-4 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2.5 min-h-[240px] lg:min-h-0 min-w-0 text-xs">
          {!currentAnalysis ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 rounded-xl bg-slate-50/70 border border-slate-100 space-y-2.5">
              <MessageSquareWarning className="w-9 h-9 text-purple-400" />
              <h4 className="text-sm font-bold text-slate-800">Waiting for analysis.</h4>
              <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                Paste any harassing message, stalking note, extortion threat, or suspicious link on the left. The forensic engine will evaluate legal statutes and draft an admissible FIR complaint.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 max-w-md w-full text-left text-[11px]">
                <div className="p-2.5 rounded-xl bg-white border border-[#EFE8F9]">
                  <span className="font-bold text-purple-700 block">IPC 354D &amp; 509</span>
                  <span className="text-slate-500">Cyber stalking &amp; verbal/digital outrage of modesty</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#EFE8F9]">
                  <span className="font-bold text-purple-700 block">IT Act 66E / 67</span>
                  <span className="text-slate-500">Privacy violation &amp; obscene electronic transmission</span>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Assessment Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 shrink-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-slate-900 text-sm">Threat Assessment:</span>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      currentAnalysis.riskScore > 70 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {currentAnalysis.classification} ({currentAnalysis.riskScore}% Severity)
                    </span>
                  </div>
                  <span className="text-slate-500 text-[11px] mt-0.5 block truncate">
                    Sender: {currentAnalysis.senderInfo} &bull; Timestamp: {currentAnalysis.analyzedAt}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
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

              {/* Compact Tabs for Legal Statutes vs FIR Draft */}
              <div className="flex items-center bg-[#FAF5FF] p-0.5 rounded-xl border border-[#EFE8F9] text-[11px] font-bold shrink-0">
                <button
                  type="button"
                  onClick={() => setResultTab('laws')}
                  className={`flex-1 py-1.5 px-3 rounded-lg transition-all ${
                    resultTab === 'laws'
                      ? 'bg-white text-[#260E45] shadow-xs border border-[#E9D5FF]'
                      : 'text-[#6D4A94] hover:text-[#260E45]'
                  }`}
                >
                  Applicable Legal Statutes ({currentAnalysis.applicableLaws.length})
                </button>
                <button
                  type="button"
                  onClick={() => setResultTab('fir')}
                  className={`flex-1 py-1.5 px-3 rounded-lg transition-all ${
                    resultTab === 'fir'
                      ? 'bg-white text-[#260E45] shadow-xs border border-[#E9D5FF]'
                      : 'text-[#6D4A94] hover:text-[#260E45]'
                  }`}
                >
                  Formal Police FIR / Cyber Cell Draft
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
                {resultTab === 'laws' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {currentAnalysis.applicableLaws.map((law, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-purple-700 text-xs">{law.section}</span>
                          <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded shrink-0">
                            {law.penalty}
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px] leading-relaxed">{law.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                    {currentAnalysis.firDraft}
                  </pre>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </ModulePage>
  );
};
