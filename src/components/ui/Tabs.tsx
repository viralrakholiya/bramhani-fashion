'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  defaultTabId?: string;
  className?: string;
}

export function Tabs({ tabs, defaultTabId, className }: TabsProps) {
  const [activeId, setActiveId] = React.useState(
    defaultTabId || tabs[0]?.id || ''
  );

  const activeTab = tabs.find((tab) => tab.id === activeId) || tabs[0];

  return (
    <div className={cn('w-full', className)}>
      <div
        role="tablist"
        className="flex gap-6 border-b border-border overflow-x-auto no-scrollbar"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab?.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                'relative whitespace-nowrap pb-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-5">
        {activeTab?.content}
      </div>
    </div>
  );
}
