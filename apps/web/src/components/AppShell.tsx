'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Menu, Search, X } from 'lucide-react';
import { DIRECTORY_DESTINATIONS } from '@/lib/directory';
import { useLearner } from './LearnerProvider';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state } = useLearner();
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [query, setQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DIRECTORY_DESTINATIONS;
    return DIRECTORY_DESTINATIONS.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q) ||
        d.href.toLowerCase().includes(q),
    );
  }, [query]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof filtered> = {};
    for (const item of filtered) {
      groups[item.group] = groups[item.group] ?? [];
      groups[item.group].push(item);
    }
    return groups;
  }, [filtered]);

  useEffect(() => {
    if (!directoryOpen) return;
    searchInputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDirectoryOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [directoryOpen]);

  return (
    <div className="app-root">
      <header className="top-nav-shell">
        <div className="nav-left">
          <button
            ref={triggerRef}
            type="button"
            className="btn-paper nav-dir-btn"
            aria-expanded={directoryOpen}
            aria-controls="platform-directory"
            onClick={() => setDirectoryOpen((o) => !o)}
          >
            <Menu size={15} />
            <span>Directory</span>
          </button>
          <Link href="/" className="brand-link">
            <BookOpen size={16} />
            <span>API Universe</span>
          </Link>
        </div>

        <nav className="nav-center" aria-label="Primary Navigation">
          <Link href="/" className={`nav-tab ${pathname === '/' ? 'is-active' : ''}`}>
            Lesson
          </Link>
          <Link href="/modules" className={`nav-tab ${pathname?.startsWith('/modules') ? 'is-active' : ''}`}>
            120 Modules
          </Link>
          <Link href="/visual-lab" className={`nav-tab ${pathname === '/visual-lab' ? 'is-active' : ''}`}>
            Diagram lessons
          </Link>
          <Link href="/2.5d-world" className={`nav-tab ${pathname === '/2.5d-world' ? 'is-active' : ''}`}>
            Architecture layers
          </Link>
          <Link href="/playground" className={`nav-tab ${pathname === '/playground' ? 'is-active' : ''}`}>
            API Playground
          </Link>
        </nav>

        <div className="nav-right">
          <Link href="/progress" className="pill pill-progress">
            {state.completedModules.length}/120 Done
          </Link>
          <Link href="/settings" className="pill">
            @the.suryaputraa
          </Link>
        </div>
      </header>

      {directoryOpen && (
        <div className="directory-backdrop" onClick={() => setDirectoryOpen(false)}>
          <div
            id="platform-directory"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Platform Directory"
            className="directory-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="directory-head">
              <div className="directory-search-wrap">
                <Search size={15} />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search 29 destinations (modules, labs, encyclopedia...)"
                  className="directory-search-input"
                  aria-label="Search platform directory"
                />
              </div>
              <span className="pill pill-mono" data-testid="directory-match-count">
                {filtered.length} of 29 matches
              </span>
              <button
                type="button"
                className="btn-paper"
                aria-label="Close directory"
                onClick={() => {
                  setDirectoryOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={15} />
              </button>
            </div>

            <div className="directory-grid">
              {Object.entries(grouped).map(([groupName, items]) => (
                <details key={groupName} open className="directory-group">
                  <summary className="directory-group-title">
                    {groupName} ({items.length})
                  </summary>
                  <ul className="directory-list">
                    {items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="directory-item-link"
                          onClick={() => setDirectoryOpen(false)}
                        >
                          <strong>{item.title}</strong>
                          <span>{item.description}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="app-content">{children}</div>
    </div>
  );
}
