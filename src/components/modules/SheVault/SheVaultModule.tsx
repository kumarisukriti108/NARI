import React, { useState, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { SheVaultItem } from '../../../types';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  Lock, 
  Plus, 
  Trash2, 
  Download, 
  FileText, 
  Camera, 
  Mic, 
  CheckCircle2, 
  Search, 
  X,
  FileCheck,
  FolderLock,
  Copy,
  Check
} from 'lucide-react';

export const SheVaultModule: React.FC = () => {
  const { vaultItems, uploadVaultFile, deleteVaultItem } = useApp();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [inspectItem, setInspectItem] = useState<SheVaultItem | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<SheVaultItem['category']>('screenshot');
  const [newThreatTag, setNewThreatTag] = useState('Harassment Evidence');
  const [newNotes, setNewNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredItems = vaultItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.threatTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.notes.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = activeCategory === 'all' || item.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const handleCreateEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('title', newTitle.trim());
    formData.append('category', newCategory);
    formData.append('threatLevel', 'Severe');
    formData.append('threatTag', newThreatTag);
    formData.append('notes', newNotes || 'Evidence preserved by user.');

    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    try {
      await uploadVaultFile(formData);
      setModalOpen(false);
      setNewTitle('');
      setNewNotes('');
      setSelectedFile(null);
    } catch (err) {
      console.error('[VAULT SUBMISSION FAILED]:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportDossier = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(vaultItems, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `SHE_VAULT_DOSSIER_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const copyHashToClipboard = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <ModulePage rowsClass="lg:grid-rows-[auto_auto_minmax(0,1fr)]">
      {/* 1. COMPACT TOP HEADER BAR */}
      <ModuleHeader
        icon={<Lock className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="Cryptographic Digital Locker • Section 65B Compliant"
        title="SHE-Vault • Evidence Preservation"
        subtitle="Immutable SHA-256 sealed digital locker. Admissible under Indian Evidence Act with GPS and timestamp provenance."
        actions={
          <>
            {vaultItems.length > 0 && (
              <button
                onClick={handleExportDossier}
                className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5 text-purple-600" />
                <span>Export Dossier</span>
              </button>
            )}

            <button
              onClick={() => setModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Evidence</span>
            </button>
          </>
        }
      />

      {/* 2. COMPACT SEARCH & CATEGORY FILTER BAR */}
      <div className="p-2.5 sm:px-3.5 bg-white rounded-2xl border border-[#EFE8F9] shadow-soft flex flex-col sm:flex-row items-center justify-between gap-2 text-xs shrink-0">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search records, tags, notes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-xs transition-all"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
          {['all', 'screenshot', 'photo', 'audio', 'message'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors shrink-0 ${
                activeCategory === cat
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {cat === 'all' ? `All (${vaultItems.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. EVIDENCE RECORDS AREA (fills remaining 100vh with internal scroll when populated) */}
      <div className="min-h-0 flex flex-col">
        {vaultItems.length === 0 ? (
          <div className="flex-1 min-h-[200px] p-6 text-center rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
              <FolderLock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">No evidence uploaded yet.</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                Safely preserve harassing messages, screenshots, audio memos, or photographs. Each item is permanently sealed with a SHA-256 cryptographic hash.
              </p>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Your First Evidence Record</span>
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex-1 min-h-[160px] p-6 text-center rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex items-center justify-center text-xs text-slate-500">
            No records matched your search query "{searchQuery}".
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-0.5">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 text-xs">
              {filteredItems.map(item => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#EFE8F9] hover:border-purple-300 shadow-soft transition-all flex flex-col justify-between space-y-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center shrink-0">
                          {item.category === 'photo' || item.category === 'screenshot' ? (
                            <Camera className="w-4 h-4" />
                          ) : item.category === 'audio' ? (
                            <Mic className="w-4 h-4" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 truncate text-xs sm:text-sm">{item.title}</h4>
                          <span className="text-[11px] text-slate-500 block truncate">{item.threatTag}</span>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                        {item.threatLevel}
                      </span>
                    </div>

                    <p className="text-slate-600 mt-1.5 line-clamp-2 text-[11px] leading-snug">
                      {item.notes}
                    </p>
                  </div>

                  {/* SHA-256 Provenance Bar */}
                  <div className="pt-2 border-t border-slate-100 flex flex-col gap-1 font-mono text-[11px]">
                    <div className="flex items-center justify-between text-slate-500">
                      <span className="font-sans text-[10px] uppercase font-bold text-slate-400">SHA-256 Hash</span>
                      <span className="text-[10px] font-sans text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        Sealed
                      </span>
                    </div>
                    <div className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 truncate font-mono text-[10px]">
                      {item.sha256Hash}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-slate-400 font-medium truncate">
                      {item.timestamp} &bull; {item.fileSize}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => setInspectItem(item)}
                        className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 font-semibold transition-colors text-[11px]"
                      >
                        Inspect
                      </button>
                      <button
                        onClick={() => deleteVaultItem(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. UPLOAD EVIDENCE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto custom-scrollbar border border-slate-200 shadow-xl p-5 space-y-3.5 animate-fade-in text-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-600" />
                <h3 className="font-bold text-slate-900 text-sm">Seal &amp; Preserve Evidence</h3>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEvidence} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Evidence Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Harassment WhatsApp Screenshots"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 capitalize"
                  >
                    <option value="screenshot">Screenshot</option>
                    <option value="photo">Photo</option>
                    <option value="audio">Audio Memo</option>
                    <option value="message">Message / Chat</option>
                    <option value="sensor_log">Sensor Telemetry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Threat Tag</label>
                  <input
                    type="text"
                    value={newThreatTag}
                    onChange={e => setNewThreatTag(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Attach File (Optional)</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={e => setSelectedFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Contextual Notes &amp; Details</label>
                <textarea
                  rows={3}
                  placeholder="Record perpetrator info, timestamps, phone numbers, or context..."
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div className="pt-1 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newTitle.trim()}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold disabled:opacity-50 transition-colors shadow-xs"
                >
                  {isSubmitting ? 'Sealing...' : 'Cryptographically Seal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. INSPECT EVIDENCE MODAL */}
      {inspectItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto custom-scrollbar border border-slate-200 shadow-xl p-5 space-y-3.5 animate-fade-in text-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Chain of Custody Certificate</h3>
              </div>
              <button onClick={() => setInspectItem(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Record Title</span>
                <span className="text-sm font-bold text-slate-900">{inspectItem.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Category</span>
                  <span className="font-semibold text-slate-800 capitalize">{inspectItem.category}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Threat Classification</span>
                  <span className="font-semibold text-rose-600">{inspectItem.threatLevel}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Preserved Timestamp</span>
                  <span className="font-semibold text-slate-800">{inspectItem.timestamp}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Admissibility</span>
                  <span className="font-semibold text-emerald-600">Sec 65B Certified</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">SHA-256 Hash</span>
                  <button
                    onClick={() => copyHashToClipboard(inspectItem.sha256Hash)}
                    className="text-[11px] text-purple-600 font-semibold flex items-center gap-1 hover:text-purple-800"
                  >
                    {copiedHash ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHash ? 'Copied' : 'Copy Hash'}</span>
                  </button>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-900 text-slate-200 font-mono text-[10px] break-all select-all">
                  {inspectItem.sha256Hash}
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Preserved Notes</span>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {inspectItem.notes}
                </div>
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                onClick={() => setInspectItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
              >
                Close Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </ModulePage>
  );
};
