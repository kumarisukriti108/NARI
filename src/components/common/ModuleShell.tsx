import React from 'react';

interface ModulePageProps {
  children: React.ReactNode;
  rowsClass?: string;
  className?: string;
}

/**
 * Global single-screen (100vh) page shell shared by all modules.
 * On lg+ screens, sizes strictly to remaining viewport height with minmax(0,1fr)
 * so primary content fills the screen without page-level vertical scrolling.
 */
export const ModulePage: React.FC<ModulePageProps> = ({
  children,
  rowsClass = 'lg:grid-rows-[auto_minmax(0,1fr)]',
  className = '',
}) => {
  return (
    <div
      className={`w-full lg:h-full min-h-0 flex flex-col lg:grid ${rowsClass} gap-2 xl:gap-2.5 animate-fade-in ${className}`}
    >
      {children}
    </div>
  );
};

interface ModuleHeaderProps {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle?: string;
  eyebrowClassName?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Compact consistent header bar for all modules, preserving Lavender Dream styling.
 */
export const ModuleHeader: React.FC<ModuleHeaderProps> = ({
  icon,
  eyebrow,
  title,
  subtitle,
  eyebrowClassName = 'text-purple-700',
  actions,
  children,
}) => {
  return (
    <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#EFE8F9] shadow-soft shrink-0 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <div className={`flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider mb-0.5 ${eyebrowClassName}`}>
            {icon}
            <span className="truncate">{eyebrow}</span>
          </div>
          <h1 className="text-base sm:text-lg xl:text-xl font-bold text-[#260E45] tracking-tight leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-[#6D4A94] mt-0.5 leading-snug line-clamp-1">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {actions}
          </div>
        )}
      </div>

      {children}
    </div>
  );
};
