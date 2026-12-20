import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/SectionHeader';
import {
  backendApi,
  getApiBaseUrl,
  setApiBaseUrl,
  PROD_API_URL,
  LOCAL_API_URL,
  isAuthenticated,
  AUTH_STATE_CHANGE_EVENT
} from '../services/api';

const RESOURCE_CONFIG = {
  users: {
    label: 'მომხმარებლები (/api/users)',
    shortLabel: 'Users',
    itemKey: 'user',
    fields: [
      { name: 'name', label: 'სახელი *', required: true, placeholder: 'მაგ: ანდრია ციციშვილი' },
      { name: 'position', label: 'პოზიცია *', required: true, placeholder: 'Full-Stack Developer' },
      { name: 'age', label: 'ასაკი', type: 'number', placeholder: '20' },
      { name: 'email', label: 'ელ-ფოსტა', type: 'email', placeholder: 'name@geolab.edu.ge' },
      { name: 'location', label: 'ლოკაცია', placeholder: 'Tbilisi, Georgia' }
    ]
  },
  projects: {
    label: 'პროექტები (/api/projects)',
    shortLabel: 'Projects',
    itemKey: 'project',
    fields: [
      { name: 'title', label: 'სათაური *', required: true, placeholder: 'მაგ: Express MongoDB API' },
      { name: 'category', label: 'კატეგორია * (web/algo/hardware)', required: true, placeholder: 'web' },
      { name: 'description', label: 'აღწერა *', required: true, type: 'textarea', placeholder: 'პროექტის მოკლე აღწერა...' },
      { name: 'technologies', label: 'ტექნოლოგიები (მძიმით გამოყოფილი)', placeholder: 'React, Express, MongoDB' },
      { name: 'githubUrl', label: 'GitHub ბმული', placeholder: 'https://github.com/AndtsI4/...' }
    ]
  },
  skills: {
    label: 'უნარები (/api/skills)',
    shortLabel: 'Skills',
    itemKey: 'skill',
    fields: [
      { name: 'title', label: 'უნარის სათაური *', required: true, placeholder: 'მაგ: MongoDB & Mongoose' },
      { name: 'level', label: 'დონე *', required: true, placeholder: 'Advanced' },
      { name: 'tags', label: 'ტეგები (მძიმით გამოყოფილი)', placeholder: 'NoSQL, Atlas, Schemas' }
    ]
  }
};

/**
 * Backend Studio Page (Route: "/backend")
 * Interactive Full-Stack CRUD control panel connected to Express 5 + MongoDB via Axios & JWT Auth
 */
export default function BackendStudioPage() {
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(null);
  const [authed, setAuthed] = useState(isAuthenticated);

  const [activeTab, setActiveTab] = useState('users');
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [lastLog, setLastLog] = useState(null);

  const [modalMode, setModalMode] = useState(null);
  const [editMethod, setEditMethod] = useState('PATCH');
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const syncAuth = () => setAuthed(isAuthenticated());
    window.addEventListener(AUTH_STATE_CHANGE_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(AUTH_STATE_CHANGE_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalMode(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const fetchHealth = useCallback(async () => {
    setHealthError(null);
    try {
      const { data } = await backendApi.getHealth();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setHealthError(err.message || 'ბექენდი მიუწვდომელია');
    }
  }, []);

  const fetchItems = useCallback(async (tab = activeTab, query = search) => {
    if (!isAuthenticated()) {
      setItems([]);
      setApiError(null);
      return;
    }

    setLoading(true);
    setApiError(null);
    const fetcher =
      tab === 'users'
        ? backendApi.getUsers
        : tab === 'projects'
        ? backendApi.getProjects
        : backendApi.getSkills;

    try {
      const { status, data } = await fetcher(query);
      setItems(Array.isArray(data) ? data : []);
      setLastLog(`GET /api/${tab}${query ? `?search=${query}` : ''} → HTTP ${status} (${Array.isArray(data) ? data.length : 0} items)`);
    } catch (err) {
      setItems([]);
      setApiError(err.message || 'მონაცემების წამოღება ვერ მოხერხდა');
      setLastLog(`GET /api/${tab} → HTTP ${err.status || 'ERR'}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    fetchHealth();
    if (authed) {
      fetchItems(activeTab, search);
    } else {
      setItems([]);
    }
  }, [authed, activeTab, fetchHealth, fetchItems, search]);

  const handleSaveApiUrl = (e) => {
    e.preventDefault();
    const updated = setApiBaseUrl(apiUrlInput);
    setApiUrlInput(updated);
    showToast(`API მისამართი განახლდა: ${updated}`);
    fetchHealth();
    if (authed) fetchItems(activeTab, search);
  };

  const handleSeed = async (force = false) => {
    try {
      const { status, data } = await backendApi.seedDemo(force);
      setLastLog(`POST /api/seed${force ? '?force=true' : ''} → HTTP ${status}`);
      showToast(data.message || 'ბაზა შეივსო');
      await fetchHealth();
      await fetchItems(activeTab, search);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openCreateModal = () => {
    const defaults = {};
    RESOURCE_CONFIG[activeTab].fields.forEach((f) => {
      defaults[f.name] = '';
    });
    setFormValues(defaults);
    setEditingId(null);
    setModalMode('create');
  };

  const openEditModal = (doc) => {
    const initial = {};
    RESOURCE_CONFIG[activeTab].fields.forEach((f) => {
      const val = doc[f.name];
      initial[f.name] = Array.isArray(val) ? val.join(', ') : val ?? '';
    });
    setFormValues(initial);
    setEditingId(doc._id);
    setEditMethod('PATCH');
    setModalMode('edit');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...formValues };
      if (activeTab === 'users' && payload.age !== '' && payload.age !== undefined) {
        payload.age = Number(payload.age);
      }

      if (modalMode === 'create') {
        const creator =
          activeTab === 'users'
            ? backendApi.createUser
            : activeTab === 'projects'
            ? backendApi.createProject
            : backendApi.createSkill;
        const { status } = await creator(payload);
        setLastLog(`POST /api/${activeTab} → HTTP ${status} Created`);
        showToast('ჩანაწერი წარმატებით დაემატა MongoDB-ში (201)');
      } else {
        const updater =
          activeTab === 'users'
            ? backendApi.updateUser
            : activeTab === 'projects'
            ? backendApi.updateProject
            : backendApi.updateSkill;
        const { status } = await updater(editingId, payload, editMethod);
        setLastLog(`${editMethod} /api/${activeTab}/${editingId} → HTTP ${status} OK`);
        showToast(`ჩანაწერი განახლდა (${editMethod} ${status})`);
      }

      setModalMode(null);
      await fetchHealth();
      await fetchItems(activeTab, search);
    } catch (err) {
      showToast(err.message || 'ოპერაცია ვერ შესრულდა', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAiGenerateDescription = async () => {
    const titleVal = (formValues.title || '').trim();
    if (!titleVal) {
      showToast('ჯერ შეიყვანეთ სათაური (title)', 'error');
      return;
    }
    setAiGenerating(true);
    try {
      const { data } = await backendApi.generateDescription({
        title: titleVal,
        type: activeTab === 'skills' ? 'skill' : 'project'
      });
      setFormValues((prev) => ({ ...prev, description: data.description }));
      showToast('აღწერა დაგენერირდა Gemini AI-ით!');
    } catch (err) {
      showToast(err.message || 'AI გენერაცია ვერ მოხერხდა', 'error');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const deleter =
        activeTab === 'users'
          ? backendApi.deleteUser
          : activeTab === 'projects'
          ? backendApi.deleteProject
          : backendApi.deleteSkill;
      const { status } = await deleter(id);
      setLastLog(`DELETE /api/${activeTab}/${id} → HTTP ${status} OK`);
      showToast(`ჩანაწერი წაიშალა MongoDB-დან (HTTP ${status})`);
      await fetchHealth();
      await fetchItems(activeTab, search);
    } catch (err) {
      showToast(err.message || 'წაშლა ვერ მოხერხდა', 'error');
    }
  };

  const cfg = RESOURCE_CONFIG[activeTab];

  return (
    <div className="space-y-8 animate-fade-in">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-down">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-dark-900 border border-slate-700 text-xs sm:text-sm text-slate-100 shadow-2xl font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                toast.type === 'error' ? 'bg-rose-400' : 'bg-tech-emerald'
              } animate-pulse`}
            ></span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <SectionHeader
        badge="Axios + JWT • Express 5 + MongoDB"
        badgeColor="cyan"
        title="ბექენდ API სტუდიო (CRUD)"
        icon="fa-solid fa-database"
        description="JWT ტოკენით დაცული Full-Stack მართვის პანელი MongoDB-ს სამივე კოლექციაზე (Users, Projects, Skills)"
      />

      {/* Server & MongoDB Connection Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-dark-900/80 border border-slate-800/90 rounded-2xl p-5 font-mono text-xs">
        <div className="lg:col-span-5 space-y-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                health?.databaseConnected
                  ? 'bg-tech-emerald animate-pulse'
                  : health
                  ? 'bg-tech-amber'
                  : 'bg-rose-500'
              }`}
            ></span>
            <span className="text-slate-200 font-bold text-sm">
              {health
                ? health.databaseConnected
                  ? `Connected (${health.databaseName})`
                  : 'Backend Online (MongoDB Disconnected)'
                : 'Backend Offline'}
            </span>
          </div>

          {health && (
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
              <span className="px-2 py-1 rounded bg-dark-950 border border-slate-800">
                Users: <strong className="text-tech-cyan">{health.counts?.users ?? 0}</strong>
              </span>
              <span className="px-2 py-1 rounded bg-dark-950 border border-slate-800">
                Projects: <strong className="text-tech-emerald">{health.counts?.projects ?? 0}</strong>
              </span>
              <span className="px-2 py-1 rounded bg-dark-950 border border-slate-800">
                Skills: <strong className="text-tech-amber">{health.counts?.skills ?? 0}</strong>
              </span>
            </div>
          )}

          {healthError && (
            <p className="text-rose-400 text-[11px]">
              გაუშვით ბექენდი: <code className="text-slate-200">npm start</code> (<span className="text-slate-400">portfolio-backend</span>)
            </p>
          )}
        </div>

        <div className="lg:col-span-7 space-y-2">
          <form onSubmit={handleSaveApiUrl} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 justify-end">
            <input
              type="url"
              value={apiUrlInput}
              onChange={(e) => setApiUrlInput(e.target.value)}
              placeholder={PROD_API_URL}
              className="flex-1 bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-dark-950 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors"
            >
              შეერთება
            </button>
            <button
              type="button"
              onClick={() => handleSeed(false)}
              disabled={!health?.databaseConnected || !authed}
              className="px-3.5 py-2 rounded-xl bg-tech-emerald/20 hover:bg-tech-emerald/30 disabled:opacity-40 text-tech-emerald border border-tech-emerald/40 font-semibold transition-colors"
              title="ბაზის შევსება საწყისი მონაცემებით (POST /api/seed)"
            >
              Seed Demo
            </button>
          </form>
          <div className="flex flex-wrap items-center justify-end gap-2 text-[11px] text-slate-400">
            <span>სწრაფი გადართვა:</span>
            <button
              type="button"
              onClick={() => {
                const u = setApiBaseUrl(PROD_API_URL);
                setApiUrlInput(u);
                showToast(`API მისამართი განახლდა: ${u}`);
                fetchHealth();
                if (authed) fetchItems(activeTab, search);
              }}
              className={`px-2 py-0.5 rounded border transition-colors ${
                apiUrlInput === PROD_API_URL
                  ? 'border-tech-cyan/50 text-tech-cyan bg-tech-cyan/10'
                  : 'border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Render Live
            </button>
            <button
              type="button"
              onClick={() => {
                const u = setApiBaseUrl(LOCAL_API_URL);
                setApiUrlInput(u);
                showToast(`API მისამართი განახლდა: ${u}`);
                fetchHealth();
                if (authed) fetchItems(activeTab, search);
              }}
              className={`px-2 py-0.5 rounded border transition-colors ${
                apiUrlInput === LOCAL_API_URL
                  ? 'border-tech-cyan/50 text-tech-cyan bg-tech-cyan/10'
                  : 'border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Localhost:3001
            </button>
          </div>
        </div>
      </div>

      {/* JWT Auth Gate */}
      {!authed ? (
        <div className="p-8 rounded-2xl bg-dark-900/70 border border-tech-cyan/30 text-center space-y-4 font-mono">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-tech-cyan/10 border border-tech-cyan/30 text-tech-cyan flex items-center justify-center text-xl">
            <i className="fa-solid fa-lock"></i>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-white">
              API სტუდიო დაცულია JWT ავტორიზაციით
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              მონაცემების წასაკითხად, დასამატებლად, შესაცვლელად და წასაშლელად გაიარეთ რეგისტრაცია ან ავტორიზაცია.
            </p>
          </div>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tech-cyan hover:bg-cyan-300 text-dark-950 font-bold text-xs transition-colors"
          >
            <i className="fa-solid fa-right-to-bracket"></i>
            <span>შესვლა / რეგისტრაცია</span>
          </Link>
        </div>
      ) : (
        <>
          {/* Resource Tabs + Create & Search Controls */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-dark-900 border border-slate-800 font-mono text-xs">
              {Object.entries(RESOURCE_CONFIG).map(([key, info]) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTab(key);
                    setSearch('');
                  }}
                  className={`px-3.5 py-2 rounded-lg transition-all ${
                    activeTab === key
                      ? 'bg-tech-cyan text-dark-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {info.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <div className="relative flex-1 sm:w-64">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`ძებნა (${cfg.shortLabel})...`}
                  className="w-full bg-dark-900 border border-slate-800 focus:border-tech-cyan rounded-xl pl-8 pr-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <button
                onClick={openCreateModal}
                disabled={!health?.databaseConnected}
                className="px-4 py-2 rounded-xl bg-tech-cyan hover:bg-cyan-300 disabled:opacity-40 text-dark-950 font-bold transition-colors flex items-center gap-1.5"
              >
                <i className="fa-solid fa-plus text-[10px]"></i>
                <span>დამატება (POST)</span>
              </button>
            </div>
          </div>

          {lastLog && (
            <div className="px-4 py-2 rounded-xl bg-dark-950 border border-slate-800 font-mono text-[11px] text-tech-cyan flex items-center justify-between">
              <span>&gt; {lastLog}</span>
              <button
                onClick={() => fetchItems(activeTab, search)}
                className="text-slate-400 hover:text-white"
                title="ხელახლა წაკითხვა"
              >
                <i className={`fa-solid fa-arrows-rotate ${loading ? 'animate-spin' : ''}`}></i>
              </button>
            </div>
          )}

          {!loading && apiError && (
            <div className="p-6 rounded-2xl bg-dark-900/60 border border-rose-500/30 text-center space-y-3 font-mono text-xs">
              <i className="fa-solid fa-lock text-2xl text-rose-400"></i>
              <p className="text-rose-300">{apiError}</p>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-tech-cyan hover:bg-cyan-300 text-dark-950 font-bold text-xs transition-colors"
              >
                <i className="fa-solid fa-right-to-bracket"></i>
                <span>ავტორიზაცია / რეგისტრაცია</span>
              </Link>
            </div>
          )}

          {loading && (
            <div className="py-12 text-center text-slate-400 font-mono text-xs">
              <i className="fa-solid fa-spinner animate-spin text-xl text-tech-cyan mr-2"></i>
              იტვირთება MongoDB-დან (Axios)...
            </div>
          )}

          {!loading && !apiError && items.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {items.map((doc) => (
                <article
                  key={doc._id}
                  className="bg-dark-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between space-y-3 shadow-lg"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-b border-slate-800/70 pb-2">
                      <span>_id: {doc._id}</span>
                      {doc.category && (
                        <span className="px-2 py-0.5 rounded bg-dark-950 text-tech-emerald border border-tech-emerald/30">
                          {doc.category}
                        </span>
                      )}
                      {doc.level && (
                        <span className="px-2 py-0.5 rounded bg-dark-950 text-tech-amber border border-tech-amber/30">
                          {doc.level}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-white">
                      {doc.name || doc.title}
                    </h3>

                    {doc.position && (
                      <p className="text-xs font-mono text-tech-cyan">{doc.position}</p>
                    )}

                    {doc.description && (
                      <p className="text-xs text-slate-300 leading-relaxed">{doc.description}</p>
                    )}

                    {doc.email && (
                      <p className="text-xs font-mono text-slate-400">{doc.email}</p>
                    )}

                    {(doc.technologies?.length > 0 || doc.tags?.length > 0) && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(doc.technologies || doc.tags).map((t, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-dark-950 border border-slate-800 text-[11px] font-mono text-slate-400"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/70 flex items-center justify-end gap-2 font-mono text-xs">
                    <button
                      onClick={() => openEditModal(doc)}
                      className="px-3 py-1.5 rounded-lg bg-dark-950 hover:bg-slate-800 text-tech-cyan border border-slate-800 transition-colors"
                    >
                      <i className="fa-regular fa-pen-to-square mr-1.5"></i>
                      PUT / PATCH
                    </button>
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="px-3 py-1.5 rounded-lg bg-dark-950 hover:bg-rose-950/50 text-rose-400 border border-slate-800 hover:border-rose-500/40 transition-colors"
                    >
                      <i className="fa-regular fa-trash-can mr-1.5"></i>
                      DELETE
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !apiError && items.length === 0 && (
            <div className="py-12 text-center bg-dark-900/40 border border-slate-800/80 rounded-2xl font-mono text-xs space-y-3">
              <p className="text-slate-400">კოლექცია ცარიელია ({cfg.shortLabel})</p>
              <button
                onClick={() => handleSeed(false)}
                className="px-4 py-2 rounded-xl bg-tech-emerald/20 text-tech-emerald border border-tech-emerald/40 font-semibold"
              >
                შეავსე დემო მონაცემებით (POST /api/seed)
              </button>
            </div>
          )}
        </>
      )}

      {/* Modal: Create / Edit */}
      {modalMode && (
        <div
          onClick={() => setModalMode(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-dark-900 border border-slate-800 rounded-3xl max-w-md w-full shadow-2xl animate-fade-in overflow-hidden font-mono text-xs"
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">
                {modalMode === 'create'
                  ? `ახალი ${cfg.shortLabel} (POST)`
                  : `რედაქტირება (${editMethod})`}
              </h3>
              <button
                onClick={() => setModalMode(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-3">
              {modalMode === 'edit' && (
                <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
                  <span className="text-slate-400">HTTP მეთოდი:</span>
                  {['PATCH', 'PUT'].map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setEditMethod(m)}
                      className={`px-2.5 py-1 rounded-lg border ${
                        editMethod === m
                          ? 'bg-tech-cyan/20 text-tech-cyan border-tech-cyan/40 font-bold'
                          : 'bg-dark-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              {cfg.fields.map((field) => (
                <div key={field.name}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-300">{field.label}</label>
                    {field.name === 'description' && activeTab === 'projects' && (
                      <button
                        type="button"
                        onClick={handleAiGenerateDescription}
                        disabled={aiGenerating}
                        className="text-[11px] px-2 py-0.5 rounded bg-tech-violet/15 hover:bg-tech-violet/25 text-tech-violet border border-tech-violet/30 transition-colors"
                      >
                        <i className={`fa-solid ${aiGenerating ? 'fa-spinner animate-spin' : 'fa-wand-magic-sparkles'} mr-1`}></i>
                        {aiGenerating ? 'იქმნება...' : 'AI გენერაცია'}
                      </button>
                    )}
                  </div>
                  {field.type === 'textarea' ? (
                    <textarea
                      required={field.required}
                      rows="3"
                      value={formValues[field.name] ?? ''}
                      onChange={(e) =>
                        setFormValues({ ...formValues, [field.name]: e.target.value })
                      }
                      placeholder={field.placeholder}
                      className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none resize-none font-sans text-xs"
                    />
                  ) : (
                    <input
                      type={field.type || 'text'}
                      required={field.required}
                      value={formValues[field.name] ?? ''}
                      onChange={(e) =>
                        setFormValues({ ...formValues, [field.name]: e.target.value })
                      }
                      placeholder={field.placeholder}
                      className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
                    />
                  )}
                </div>
              ))}

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-tech-cyan text-dark-950 font-bold hover:bg-cyan-300"
                >
                  {saving ? 'ინახება...' : modalMode === 'create' ? 'შენახვა (POST)' : `განახლება (${editMethod})`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
