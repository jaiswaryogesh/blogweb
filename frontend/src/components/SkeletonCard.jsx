import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm p-4 gap-4 animate-pulse">
      {/* Thumbnail area */}
      <div className="w-full h-44 bg-slate-200 dark:bg-slate-800 rounded-xl" />

      {/* Meta details */}
      <div className="flex gap-3">
        <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
      </div>

      {/* Title */}
      <div className="space-y-2">
        <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
      </div>

      {/* Paragraph text */}
      <div className="space-y-1.5 py-1">
        <div className="h-3 w-full bg-slate-200 dark:bg-slate-800/80 rounded" />
        <div className="h-3 w-full bg-slate-200 dark:bg-slate-800/80 rounded" />
        <div className="h-3 w-5/6 bg-slate-200 dark:bg-slate-800/80 rounded" />
      </div>

      {/* Divider */}
      <div className="h-[1px] w-full bg-slate-100 dark:bg-slate-800/50 my-1" />

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2">
          {/* Author avatar */}
          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
          {/* Author name */}
          <div className="h-3 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
        </div>
        
        {/* Engagement placeholders */}
        <div className="flex gap-2">
          <div className="h-7 w-10 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-7 w-7 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
