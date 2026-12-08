'use client';

import React, { useState } from 'react';
import { INTERVIEW_QUESTIONS } from '@api-universe/curriculum';

const PAGE_SIZE = 40;

export default function InterviewPrepPage() {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(INTERVIEW_QUESTIONS.length / PAGE_SIZE);
  const slice = INTERVIEW_QUESTIONS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div>
      <h1 className="editorial-h1">API Engineering Interview Prep ({INTERVIEW_QUESTIONS.length} Questions)</h1>
      <p className="subtitle-text">
        Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, INTERVIEW_QUESTIONS.length)} of {INTERVIEW_QUESTIONS.length} (40 per page).
      </p>

      <div className="pill-row">
        {Array.from({ length: totalPages }, (_, idx) => (
          <button
            key={idx}
            type="button"
            className={`btn-paper ${page === idx ? 'btn-positive' : ''}`}
            onClick={() => setPage(idx)}
          >
            Page {idx + 1} ({idx * PAGE_SIZE + 1}–{Math.min((idx + 1) * PAGE_SIZE, INTERVIEW_QUESTIONS.length)})
          </button>
        ))}
      </div>

      <div className="cards-grid">
        {slice.map((q) => (
          <details key={q.id} className="paper-card">
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
              <span className="pill pill-mono" style={{ marginRight: '8px' }}>{q.level}</span>
              {q.question}
            </summary>
            <div style={{ marginTop: '10px' }}>
              <p className="subtitle-text">{q.answer}</p>
              <div className="callout-box callout-supporting">
                <strong>Follow-up:</strong> {q.followUp}
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
