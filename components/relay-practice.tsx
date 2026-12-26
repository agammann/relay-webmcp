'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { TaskStatus, WorkspaceAction } from '@/lib/domain';
import { createSeedWorkspace } from '@/lib/seed-data';
import { applyWorkspaceAction, dependenciesComplete } from '@/lib/rules';

const labels: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  ready: 'Ready',
  in_progress: 'In progress',
  human_review: 'Human review',
  blocked: 'Blocked',
  completed: 'Completed',
};

const agentId = 'planning-agent';
const topicId = 'RP-101';
const outlineId = 'RP-102';

export default function RelayPractice() {
  // A fresh fictional workspace per mount. No API client, storage, or WebMCP provider.
  const [workspace, setWorkspace] = useState(() => createSeedWorkspace());
  const [message, setMessage] = useState(
    'Start by trying the locked outline, or claim the topic.',
  );
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState(
    'Add a materials list and a 60-minute timing plan.',
  );
  const topic = workspace.tasks.find((task) => task.id === topicId)!;
  const outline = workspace.tasks.find((task) => task.id === outlineId)!;
  const unlocked = dependenciesComplete(workspace, outline);

  function perform(action: WorkspaceAction) {
    try {
      const result = applyWorkspaceAction(workspace, action);
      setWorkspace(result.workspace);
      setMessage(result.summary);
      setError('');
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : 'This action is not available.',
      );
    }
  }

  function submit() {
    const revised = topic.deliverables.length > 0;
    perform({
      type: 'submit_deliverable',
      agentId,
      taskId: topicId,
      summary: revised
        ? 'Balcony herb workshop — revised sample'
        : 'Balcony herb workshop',
      content: revised
        ? '10 minutes introduction, 30 minutes planting, 15 minutes questions, 5 minutes cleanup. Sample supplies: pots, soil, basil seeds, and labels.'
        : 'Teach beginner gardeners to plant basil in small containers.',
      evidence: [
        'Fictional organizer brief: 60 minutes, beginners, $100 budget.',
      ],
      knownLimitations: revised
        ? ['Sample material prices are unverified.']
        : ['Materials and timing still need detail.'],
      recommendedNextAction: 'Review the sample before unlocking the outline.',
    });
  }

  function reset() {
    setWorkspace(createSeedWorkspace());
    setFeedback('Add a materials list and a 60-minute timing plan.');
    setError('');
    setMessage('Practice reset. No saved project was changed.');
  }

  return (
    <main id="main" className="practice-shell">
      <div className="page-heading">
        <div>
          <span className="eyebrow">RELAY · FICTIONAL PRACTICE</span>
          <h1>Practice workspace</h1>
          <p>
            Try a workshop handoff, return sample work for revision, and approve
            it to unlock the next task.
          </p>
        </div>
        <Link className="practice-link" href="/" prefetch={false}>
          Return to saved workspace
        </Link>
      </div>
      <section className="practice-notice" aria-label="Practice isolation">
        <h2>Only in this tab</h2>
        <p>
          This is a fictional, in-memory exercise. No workspace API calls,
          storage, background agents, or server updates. Reset or reload
          discards your practice changes. Your saved project remains untouched.
        </p>
        <button onClick={reset}>Reset practice</button>
      </section>
      <div className="practice-grid">
        <section className="practice-panel" aria-labelledby="topic-title">
          <div className="row between">
            <small>{topic.id}</small>
            <span
              className={'status ' + topic.status}
              aria-label="Topic status"
            >
              {labels[topic.status]}
            </span>
          </div>
          <h2 id="topic-title">{topic.title}</h2>
          <p>{topic.objective}</p>
          {topic.status === 'ready' && (
            <button
              className="primary"
              onClick={() =>
                perform({ type: 'claim_task', agentId, taskId: topicId })
              }
            >
              Claim topic
            </button>
          )}
          {topic.status === 'in_progress' && (
            <button className="primary" onClick={submit}>
              {topic.deliverables.length
                ? 'Submit scripted revision'
                : 'Submit sample deliverable'}
            </button>
          )}
          {topic.deliverables.map((deliverable, i) => (
            <article key={deliverable.id} className="practice-deliverable">
              <h3>
                Deliverable {i + 1}: {deliverable.summary}
              </h3>
              <p>{deliverable.content}</p>
              <p>
                <strong>Review:</strong> {deliverable.status}
              </p>
              {deliverable.feedback && (
                <p>
                  <strong>Feedback:</strong> {deliverable.feedback}
                </p>
              )}
              <p>
                <strong>Evidence:</strong> {deliverable.evidence.join(' ')}
              </p>
              <p>
                <strong>Limitations:</strong>{' '}
                {deliverable.knownLimitations.join(' ')}
              </p>
            </article>
          ))}
          {topic.status === 'human_review' && (
            <>
              <label className="field">
                <span>Revision feedback</span>
                <textarea
                  value={feedback}
                  aria-describedby="revision-hint"
                  minLength={2}
                  maxLength={1000}
                  rows={3}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </label>
              <p id="revision-hint">
                Use 2–1,000 characters to request a revision. The scripted
                revision always adds a materials list and timing, regardless
                of your feedback.
              </p>
              <div className="row">
                <button
                  disabled={feedback.trim().length < 2}
                  onClick={() =>
                    perform({
                      type: 'reject_deliverable',
                      taskId: topicId,
                      feedback: feedback.trim(),
                    })
                  }
                >
                  Request revision
                </button>
                <button
                  className="primary"
                  onClick={() =>
                    perform({ type: 'approve_deliverable', taskId: topicId })
                  }
                >
                  Approve and complete
                </button>
              </div>
            </>
          )}
        </section>
        <section className="practice-panel" aria-labelledby="outline-title">
          <div className="row between">
            <small>{outline.id}</small>
            <span
              className={'status ' + outline.status}
              aria-label="Outline status"
            >
              {labels[outline.status]}
            </span>
          </div>
          <h2 id="outline-title">{outline.title}</h2>
          <p>{outline.objective}</p>
          <p>
            <strong>
              {unlocked
                ? 'Dependency complete: outline can proceed.'
                : 'Locked until the topic is approved.'}
            </strong>
          </p>
          {outline.status !== 'in_progress' && (
            <button
              onClick={() =>
                perform({ type: 'claim_task', agentId, taskId: outlineId })
              }
            >
              {unlocked
                ? 'Claim unlocked outline'
                : 'Try claiming locked outline'}
            </button>
          )}
          {outline.status === 'in_progress' && (
            <p>
              The outline has been claimed. Your practice handoff is complete.
            </p>
          )}
        </section>
      </div>
      <div className="practice-notice">
        <output aria-live="polite">{message}</output>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
