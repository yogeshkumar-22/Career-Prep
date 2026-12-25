import React, { useState, useEffect } from 'react';
import { X, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { apiFetch, setAuthToken } from '../../api/client';

export default function AuthModal({ isOpen, onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [programId, setProgramId] = useState('btech-cse');
  const [semesterNumber, setSemesterNumber] = useState(2);
  const [cgpa, setCgpa] = useState('');
  const [programs, setPrograms] = useState([]);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    apiFetch('/catalog/academic')
      .then((d) => setPrograms(d.programs || []))
      .catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const payload =
        mode === 'register'
          ? {
              fullName,
              email,
              password,
              programId,
              semesterNumber: Number(semesterNumber),
              cgpa: cgpa ? Number(cgpa) : null,
            }
          : { email, password };
      const data = await apiFetch(mode === 'register' ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: payload,
      });
      setAuthToken(data.token);
      onAuthenticated(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign In' : 'Create Student Account'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[12px] border border-[var(--ed-border)] bg-[var(--ed-surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="ed-eyebrow text-[var(--ed-green)]">CAMPUSSTACK // ITER SOA</div>
            <h2 className="mt-1 text-xl font-bold text-[var(--ed-text)]">
              {mode === 'login' ? 'Sign in to sync your progress' : 'Create your student profile'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded p-1.5 text-[var(--ed-text-muted)] hover:bg-[var(--ed-hover)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-1 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-bg)] p-1 font-mono text-[12px] font-bold">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`cursor-pointer rounded-[6px] py-1.5 ${mode === 'login' ? 'bg-[var(--ed-green)] text-white' : 'text-[var(--ed-text-secondary)]'}`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`cursor-pointer rounded-[6px] py-1.5 ${mode === 'register' ? 'bg-[var(--ed-green)] text-white' : 'text-[var(--ed-text-secondary)]'}`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-[6px] border border-rose-500/40 bg-rose-500/10 p-3 text-[12.5px] text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <div>
              <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">FULL NAME</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Ananya Sahoo"
                className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13.5px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
              />
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">EMAIL</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@soa.ac.in"
              className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13.5px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">PASSWORD</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13.5px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">PROGRAM</label>
                <select
                  value={programId}
                  onChange={(e) => setProgramId(e.target.value)}
                  className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
                >
                  {(programs.length ? programs : [{ id: 'btech-cse', name: 'B.Tech CSE' }]).map((p) => (
                    <option key={p.id} value={p.id}>{p.code ? `${p.degree} ${p.code}` : p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">SEMESTER</label>
                <select
                  value={semesterNumber}
                  onChange={(e) => setSemesterNumber(Number(e.target.value))}
                  className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-2 text-[12.5px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>Sem {n}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block font-mono text-[11px] font-bold text-[var(--ed-text-muted)]">CGPA (OPTIONAL — FOR ELIGIBILITY MATCHING)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={cgpa}
                  onChange={(e) => setCgpa(e.target.value)}
                  placeholder="e.g., 8.4"
                  className="mt-1 h-9 w-full rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-bg)] px-3 text-[13px] text-[var(--ed-text)] outline-none focus:border-[var(--ed-green)]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-2 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[var(--ed-green)] font-mono text-[12.5px] font-bold text-white hover:bg-[var(--ed-green-hover)] disabled:opacity-50"
          >
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            <span>{busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
