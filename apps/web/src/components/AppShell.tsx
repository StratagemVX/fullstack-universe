'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Menu, Search, Settings, X } from 'lucide-react';
import { CURRICULUM_MANIFEST } from '@api-universe/curriculum';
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
            <span>Fullstack Universe</span>
          </Link>
        </div>

        <nav className="nav-center" aria-label="Primary Navigation">
          <Link href="/frontend" className={`nav-tab ${pathname?.startsWith('/frontend') ? 'is-active' : ''}`}>
            Frontend
          </Link>
          <Link href="/backend" className={`nav-tab ${pathname?.startsWith('/backend') ? 'is-active' : ''}`}>
            Backend
          </Link>
          <Link href="/fullstack" className={`nav-tab ${pathname === '/fullstack' ? 'is-active' : ''}`}>
            Full-Stack Lab
          </Link>
          <Link href="/labs/testing" className={`nav-tab ${pathname === '/labs/testing' ? 'is-active' : ''}`}>
            Testing
          </Link>
          <Link href="/labs/security" className={`nav-tab ${pathname === '/labs/security' ? 'is-active' : ''}`}>
            Security
          </Link>
        </nav>

        <div className="nav-right">
          <Link href="/progress" className="pill pill-progress" title="Verified Progress">
            {state.completedModules.length}/{CURRICULUM_MANIFEST.totalModules} Verified
          </Link>
          <Link href="/settings" className="pill" aria-label="Settings and Accessibility" title="Settings">
            <Settings size={14} style={{ marginRight: '4px' }} />
            <span>Settings</span>
          </Link>
          <Link href="/credits" className="pill" aria-label="@the.suryaptraa, creator credits">
            @the.suryaptraa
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
                  placeholder={`Search ${DIRECTORY_DESTINATIONS.length} destinations...`}
                  className="directory-search-input"
                  aria-label="Search platform directory"
                />
              </div>
              <span className="pill pill-mono" data-testid="directory-match-count">
                {filtered.length} of {DIRECTORY_DESTINATIONS.length} matches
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

      <footer className="app-footer">
        <div>
          <strong>Fullstack Universe</strong> · {CURRICULUM_MANIFEST.totalModules} Modules ({CURRICULUM_MANIFEST.frontendModules} Frontend + {CURRICULUM_MANIFEST.backendModules} Backend) · {CURRICULUM_MANIFEST.totalExercises} Exercises · {CURRICULUM_MANIFEST.capstones} Capstones
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/credits" style={{ textDecoration: 'underline' }}>
            Credits
          </Link>
          <span>
            Interactive lesson design inspired by{' '}
            <a href="https://designed-to-scale.vercel.app/" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
              Designed to Scale
            </a>
            , by Dilum Sanjaya (@DilumSanjaya).
          </span>
        </div>
      </footer>
    </div>
  );
}
