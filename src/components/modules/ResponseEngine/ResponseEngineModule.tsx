import React from 'react';
import { useApp } from '../../../context/AppContext';
import { ModulePage, ModuleHeader } from '../../common/ModuleShell';
import { 
  GitBranch, 
  Play, 
  RotateCcw, 
  CheckCircle, 
  Radio, 
  ShieldAlert, 
  Send, 
  PhoneCall, 
  Lock, 
  MapPin, 
  CheckCircle2,
  Shield,
  Users
} from 'lucide-react';

export const ResponseEngineModule: React.FC = () => {
  const { 
    responseStages, 
    isWorkflowRunning, 
    startResponseWorkflow, 
    resetResponseWorkflow, 
    contacts,
    safeHavens 
  } = useApp();

  const getStageIcon = (key: string) => {
    switch (key) {
      case 'detect_risk': return Radio;
      case 'verify_safety': return ShieldAlert;
      case 'capture_telemetry': return MapPin;
      case 'notify_guardians': return Send;
      case 'escalate_emergency': return PhoneCall;
      case 'preserve_evidence': return Lock;
      default: return CheckCircle;
    }
  };

  return (
    <ModulePage rowsClass="lg:grid-rows-[auto_minmax(0,1fr)_auto]">
      {/* 1. COMPACT TOP HEADER BAR */}
      <ModuleHeader
        icon={<GitBranch className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
        eyebrow="Autonomous Emergency Protocol Engine"
        title="6-Stage Response Pipeline & Dispatch Matrix"
        subtitle="Deterministic state machine executed automatically upon threat threshold breach or manual SOS."
        actions={
          <>
            <button
              onClick={resetResponseWorkflow}
              className="px-3 py-1.5 sm:py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              onClick={startResponseWorkflow}
              disabled={isWorkflowRunning}
              className="px-3.5 py-1.5 sm:py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-xs disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isWorkflowRunning ? 'Executing Pipeline...' : 'Test Emergency Dispatch'}</span>
            </button>
          </>
        }
      />

      {/* 2. PIPELINE STAGE CARDS (2x3 Responsive Grid fitting 100vh) */}
      <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col gap-2 min-h-0 text-xs">
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 shrink-0">
          <h3 className="font-bold text-slate-900 text-xs sm:text-sm">Escalation Stages</h3>
          <span className="text-slate-400 text-[11px]">Autonomous Execution Sequence</span>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-2 content-stretch overflow-y-auto custom-scrollbar pr-0.5">
          {responseStages.map((stage) => {
            const Icon = getStageIcon(stage.key);
            const isCompleted = stage.status === 'completed';
            const isExecuting = stage.status === 'executing';

            return (
              <div
                key={stage.id}
                className={`p-2.5 sm:p-3 rounded-xl border transition-all flex items-center justify-between gap-3 min-w-0 ${
                  isExecuting
                    ? 'bg-purple-50/70 border-purple-500 ring-1 ring-purple-500 shadow-xs'
                    : isCompleted
                    ? 'bg-slate-50/80 border-slate-200/80'
                    : 'bg-white border-slate-100 opacity-70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                    isExecuting
                      ? 'bg-purple-600 text-white shadow-xs animate-pulse'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-900 text-xs truncate">{stage.name}</span>
                      <span className="text-[10px] text-slate-400 font-medium shrink-0">Stage {stage.id}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] leading-snug line-clamp-2 mt-0.5">{stage.description}</p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    isExecuting
                      ? 'bg-purple-100 text-purple-700 animate-pulse'
                      : isCompleted
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {stage.status}
                  </span>
                  {stage.elapsedTime && (
                    <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                      {stage.elapsedTime}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. MULTI-TIER ESCALATION MATRIX */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 xl:gap-2.5 text-xs shrink-0">
        <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 text-purple-700 font-bold">
            <Users className="w-4 h-4 text-purple-600 shrink-0" />
            <span>Tier 1: Trusted Circle</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-snug">
            Instant SMS broadcast with live tracking URL and automated phone dial to primary emergency contacts.
          </p>
          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between font-semibold">
            <span className="text-slate-600">Active Contacts:</span>
            <span className="text-slate-900">{contacts.length} Linked</span>
          </div>
        </div>

        <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 text-rose-700 font-bold">
            <PhoneCall className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Tier 2: ERSS 112 Dispatch</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-snug">
            Encrypted emergency packet transmitted to national 112 emergency response support system with GPS coordinates.
          </p>
          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between font-semibold">
            <span className="text-slate-600">Police Hotline:</span>
            <span className="text-rose-600">112 / 1091</span>
          </div>
        </div>

        <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft flex flex-col justify-between gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
            <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Tier 3: Safe Sanctuaries</span>
          </div>
          <p className="text-slate-500 text-[11px] leading-snug">
            Real-time route plotted toward nearest verified police station, all-women outpost, or 24/7 hospital.
          </p>
          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between font-semibold gap-2">
            <span className="text-slate-600 shrink-0">Proximity:</span>
            <span className="text-emerald-700 truncate">
              {safeHavens.length > 0 ? `${safeHavens[0].distance} (${safeHavens[0].name.split(',')[0]})` : 'No havens within 5km'}
            </span>
          </div>
        </div>
      </div>
    </ModulePage>
  );
};
