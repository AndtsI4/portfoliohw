import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/SectionHeader';
import {
  backendApi,
  getAuthUser,
  getAuthToken,
  setAuthSession,
  clearAuthSession,
  getApiBaseUrl,
  setApiBaseUrl,
  PROD_API_URL,
  LOCAL_API_URL,
  AUTH_STATE_CHANGE_EVENT
} from '../services/api';

/**
 * Auth Page (Route: "/auth")
 * Standalone Registration and Login page powered by Axios + Express bcrypt/JWT backend
 */
export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [authUser, setAuthUser] = useState(getAuthUser);
  const [token, setToken] = useState(getAuthToken);
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl);

  useEffect(() => {
    const syncAuth = () => {
      setAuthUser(getAuthUser());
      setToken(getAuthToken());
    };
    window.addEventListener(AUTH_STATE_CHANGE_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(AUTH_STATE_CHANGE_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError(null);
    setSuccess(null);
  };

  const handleSaveApiUrl = (e) => {
    e.preventDefault();
    const updated = setApiBaseUrl(apiUrl);
    setApiUrl(updated);
    setSuccess(`ბექენდის მისამართი შეინახა: ${updated}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (mode === 'register' && password.length < 6) {
      setError('პაროლი უნდა შედგებოდეს მინიმუმ 6 სიმბოლოსგან');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const { data } = await backendApi.register({
          email: email.trim(),
          password,
          role: role.trim() || 'user'
        });
        if (data.token) {
          setAuthSession(data.token, data.user);
        }
        setSuccess(data.message || 'რეგისტრაცია წარმატებით დასრულდა!');
      } else {
        const { data } = await backendApi.login({
          email: email.trim(),
          password
        });
        if (!data.token) {
          throw new Error('სერვერის პასუხში JWT ტოკენი ვერ მოიძებნა');
        }
        setAuthSession(data.token, data.user);
        setSuccess(data.message || 'ავტორიზაცია წარმატებით დასრულდა!');
      }
      setPassword('');
    } catch (err) {
      setError(err.message || 'მოთხოვნა ვერ შესრულდა');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    setSuccess('სისტემიდან წარმატებით გამოხვედით.');
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <SectionHeader
        badge="JWT Authentication • Axios"
        badgeColor="cyan"
        title={token ? 'ავტორიზებული სესია' : mode === 'register' ? 'რეგისტრაცია' : 'ავტორიზაცია'}
        icon="fa-solid fa-shield-halved"
        description="გაიარეთ რეგისტრაცია ან შედით ანგარიშში დაცული MongoDB API მეთოდების გამოსაყენებლად (Users, Projects, Skills)"
      />

      {/* Active Session View */}
      {token && authUser ? (
        <div className="bg-dark-900/90 border border-tech-emerald/30 rounded-3xl p-6 sm:p-8 space-y-5 font-mono text-xs shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-tech-emerald/15 border border-tech-emerald/40 text-tech-emerald flex items-center justify-center text-lg">
                <i className="fa-solid fa-user-check"></i>
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">{authUser.email}</h3>
                <p className="text-tech-cyan">role: {authUser.role || 'user'}</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-tech-emerald border border-emerald-500/30">
              JWT ACTIVE
            </span>
          </div>

          <div className="p-3 rounded-xl bg-dark-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 uppercase text-[10px]">Bearer Token:</span>
            <p className="text-slate-300 break-all line-clamp-2">{token}</p>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              to="/employees"
              className="px-4 py-2 rounded-xl bg-tech-cyan text-dark-950 font-bold hover:bg-cyan-300 transition-colors"
            >
              მომხმარებლები (/employees)
            </Link>
            <Link
              to="/backend"
              className="px-4 py-2 rounded-xl bg-dark-950 hover:bg-slate-800 text-tech-emerald border border-tech-emerald/40 font-semibold transition-colors"
            >
              MongoDB API სტუდიო
            </Link>
            <Link
              to="/projects"
              className="px-4 py-2 rounded-xl bg-dark-950 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors"
            >
              პროექტები
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="ml-auto px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
            >
              <i className="fa-solid fa-right-from-bracket mr-1.5"></i>
              გასვლა
            </button>
          </div>
        </div>
      ) : (
        /* Login / Register Form Card */
        <div className="bg-dark-900/85 border border-slate-800/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-dark-950 border border-slate-800 font-mono text-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch('login')}
              className={`py-2.5 rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-tech-cyan text-dark-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              შესვლა (Login)
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('register')}
              className={`py-2.5 rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-tech-emerald text-dark-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              რეგისტრაცია (Register)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
            <div>
              <label htmlFor="auth-email" className="block text-slate-300 mb-1.5">
                ელ-ფოსტა *
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="andria@geolab.edu.ge"
                className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-4 py-2.5 text-slate-200 outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-slate-300 mb-1.5">
                პაროლი * (მინ. 6 სიმბოლო)
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-4 py-2.5 text-slate-200 outline-none transition-colors"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-role" className="block text-slate-300 mb-1.5">
                  როლი
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-dark-950 border border-slate-800 focus:border-tech-emerald rounded-xl px-4 py-2.5 text-slate-200 outline-none transition-colors"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                  <option value="manager">manager</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3 rounded-xl font-bold text-dark-950 transition-colors ${
                mode === 'register'
                  ? 'bg-tech-emerald hover:bg-emerald-300'
                  : 'bg-tech-cyan hover:bg-cyan-300'
              }`}
            >
              {submitting
                ? 'იგზავნება...'
                : mode === 'register'
                ? 'რეგისტრაცია (POST /api/auth/register)'
                : 'შესვლა (POST /api/auth/login)'}
            </button>
          </form>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-xs" role="alert">
              <i className="fa-solid fa-circle-exclamation mr-2"></i>
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-tech-emerald font-mono text-xs" role="status">
              <i className="fa-solid fa-circle-check mr-2"></i>
              {success}
            </div>
          )}
        </div>
      )}

      {/* Backend Endpoint Configuration */}
      <div className="bg-dark-900/50 border border-slate-800/80 rounded-2xl p-4 space-y-2 font-mono text-xs">
        <form
          onSubmit={handleSaveApiUrl}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <span className="text-slate-400 flex-shrink-0">Backend URL:</span>
          <input
            type="url"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            className="flex-1 bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-1.5 text-slate-200 outline-none"
          />
          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-xl bg-dark-950 hover:bg-slate-800 border border-slate-700 text-slate-200"
          >
            შენახვა
          </button>
        </form>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const u = setApiBaseUrl(PROD_API_URL);
                setApiUrl(u);
                setSuccess(`ბექენდის მისამართი შეინახა: ${u}`);
              }}
              className="px-2 py-0.5 rounded border border-slate-800 hover:border-tech-cyan/50 hover:text-tech-cyan transition-colors"
            >
              Render Live
            </button>
            <button
              type="button"
              onClick={() => {
                const u = setApiBaseUrl(LOCAL_API_URL);
                setApiUrl(u);
                setSuccess(`ბექენდის მისამართი შეინახა: ${u}`);
              }}
              className="px-2 py-0.5 rounded border border-slate-800 hover:border-tech-cyan/50 hover:text-tech-cyan transition-colors"
            >
              Localhost:3001
            </button>
          </div>
          <span>Render უფასო სერვერი პირველ მოთხოვნაზე შეიძლება ~30 წმ-ში გაიღვიძოს.</span>
        </div>
      </div>
    </div>
  );
}
