import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from './SectionHeader';
import EmployeeCard from './EmployeeCard';
import {
  backendApi,
  isAuthenticated,
  AUTH_STATE_CHANGE_EVENT
} from '../services/api';

/**
 * Users / Team Section Component
 * Connected directly to Express + MongoDB Backend (/api/users) via Axios & JWT Auth
 */
export default function EmployeesSection() {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [authed, setAuthed] = useState(isAuthenticated);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Add / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    age: '',
    email: '',
    location: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onAuthChange = () => setAuthed(isAuthenticated());
    window.addEventListener(AUTH_STATE_CHANGE_EVENT, onAuthChange);
    window.addEventListener('storage', onAuthChange);
    return () => {
      window.removeEventListener(AUTH_STATE_CHANGE_EVENT, onAuthChange);
      window.removeEventListener('storage', onAuthChange);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const fetchUsers = useCallback(async (query = '') => {
    if (!isAuthenticated()) {
      setUsers([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { data } = await backendApi.getUsers(query);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'მომხმარებლების ჩატვირთვა ვერ მოხერხდა');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      fetchUsers(searchQuery);
    } else {
      setUsers([]);
    }
  }, [authed, searchQuery, fetchUsers]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: '', position: '', age: '', email: '', location: '' });
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingId(user._id);
    setFormData({
      name: user.name || '',
      position: user.position || '',
      age: user.age ?? '',
      email: user.email || '',
      location: user.location || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.position.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        position: formData.position.trim(),
        ...(formData.age !== '' && { age: Number(formData.age) }),
        ...(formData.email.trim() && { email: formData.email.trim() }),
        ...(formData.location.trim() && { location: formData.location.trim() })
      };

      if (editingId) {
        await backendApi.updateUser(editingId, payload, 'PATCH');
        showToast('მომხმარებელი განახლდა (PATCH 200 OK)');
      } else {
        await backendApi.createUser(payload);
        showToast('მომხმარებელი დაემატა MongoDB-ში (POST 201 Created)');
      }

      setModalOpen(false);
      await fetchUsers(searchQuery);
    } catch (err) {
      showToast(err.message || 'ოპერაცია ვერ შესრულდა', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await backendApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => (u._id || u.id) !== id));
      showToast('მომხმარებელი წაიშალა MongoDB-დან (DELETE 200 OK)', 'info');
    } catch (err) {
      showToast(err.message || 'წაშლა ვერ მოხერხდა', 'error');
    }
  };

  const handleSeedDemo = async () => {
    try {
      const { data } = await backendApi.seedDemo(false);
      showToast(data.message || 'ბაზა შეივსო');
      await fetchUsers(searchQuery);
    } catch (err) {
      showToast(err.message || 'შევსება ვერ მოხერხდა', 'error');
    }
  };

  return (
    <section id="employees" className="scroll-mt-24 space-y-6 sm:space-y-8 relative">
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
        badge="Axios + MongoDB • JWT Protected"
        badgeColor="cyan"
        title="მომხმარებლების სია (Backend API)"
        icon="fa-solid fa-users-gear"
        description="მონაცემები იტვირთება ჩვენი Express + MongoDB ბექენდიდან (/api/users) Axios-ისა და JWT ავტორიზაციის გამოყენებით"
        action={
          authed && (
            <div className="flex items-center gap-2">
              <button
                onClick={openCreateModal}
                className="px-3 py-1.5 rounded-xl bg-tech-cyan/20 hover:bg-tech-cyan/30 text-tech-cyan border border-tech-cyan/40 text-xs font-mono font-semibold transition-colors flex items-center gap-1.5"
              >
                <i className="fa-solid fa-plus text-[10px]"></i>
                <span>დამატება</span>
              </button>
              <button
                onClick={() => fetchUsers(searchQuery)}
                className="p-2 rounded-xl bg-dark-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs transition-colors"
                title="განახლება"
              >
                <i className={`fa-solid fa-arrows-rotate ${loading ? 'animate-spin' : ''}`}></i>
              </button>
            </div>
          )
        }
      />

      {/* JWT Auth Required Banner */}
      {!authed && (
        <div className="p-6 sm:p-8 rounded-2xl bg-dark-900/70 border border-tech-cyan/30 text-center space-y-4 font-mono">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-tech-cyan/10 border border-tech-cyan/30 text-tech-cyan flex items-center justify-center text-xl">
            <i className="fa-solid fa-lock"></i>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-white">
              მომხმარებლების სიაზე წვდომა დაცულია JWT ტოკენით
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              ბექენდის დაცული API-დან (`/api/users`) მონაცემების წამოსაღებად გაიარეთ ავტორიზაცია ან რეგისტრაცია.
            </p>
          </div>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tech-cyan hover:bg-cyan-300 text-dark-950 font-bold text-xs transition-colors"
          >
            <i className="fa-solid fa-right-to-bracket"></i>
            <span>ავტორიზაცია / რეგისტრაცია</span>
          </Link>
        </div>
      )}

      {/* Search & Counter when authenticated */}
      {authed && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ძებნა ბაზაში: სახელი, პოზიცია, მეილი..."
              className="w-full bg-dark-900/90 border border-slate-800 focus:border-tech-cyan rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none font-mono transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>

          <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-tech-emerald"></span>
            <span>MongoDB ჩანაწერი: {users.length}</span>
          </div>
        </div>
      )}

      {authed && loading && (
        <div className="py-16 text-center text-slate-400 space-y-3 bg-dark-900/40 rounded-2xl border border-slate-800/80">
          <i className="fa-solid fa-circle-notch animate-spin text-2xl text-tech-cyan"></i>
          <p className="text-xs sm:text-sm font-mono">იტვირთება MongoDB ბექენდიდან (Axios)...</p>
        </div>
      )}

      {authed && !loading && error && (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center space-y-3 font-mono text-xs">
          <i className="fa-solid fa-triangle-exclamation text-2xl text-rose-400"></i>
          <p className="text-rose-300">{error}</p>
          <div className="flex justify-center gap-2">
            <button
              onClick={() => fetchUsers(searchQuery)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors"
            >
              ხელახლა ცდა
            </button>
            <Link
              to="/auth"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-dark-900 text-slate-200 border border-slate-700"
            >
              ავტორიზაცია
            </Link>
          </div>
        </div>
      )}

      {authed && !loading && !error && users.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {users.map((user) => (
            <EmployeeCard
              key={user._id || user.id}
              employee={user}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {authed && !loading && !error && users.length === 0 && (
        <div className="py-12 text-center text-slate-400 bg-dark-900/40 rounded-2xl border border-slate-800/80 font-mono text-xs space-y-3">
          <i className="fa-regular fa-folder-open text-2xl text-slate-500"></i>
          <p>
            {searchQuery
              ? `მომხმარებელი მოთხოვნით "${searchQuery}" ვერ მოიძებნა`
              : 'MongoDB Users კოლექცია ცარიელია'}
          </p>
          {!searchQuery && (
            <button
              onClick={handleSeedDemo}
              className="px-4 py-2 rounded-xl bg-tech-emerald/20 text-tech-emerald border border-tech-emerald/40 font-semibold"
            >
              შეავსე დემო მონაცემებით (POST /api/seed)
            </button>
          )}
        </div>
      )}

      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-dark-900 border border-slate-800 rounded-3xl max-w-md w-full shadow-2xl animate-fade-in overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 font-mono">
                <i className="fa-solid fa-user-plus text-tech-cyan"></i>
                <span>{editingId ? 'მომხმარებლის რედაქტირება' : 'მომხმარებლის დამატება'}</span>
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <i className="fa-solid fa-xmark text-sm"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 font-mono text-xs">
              <div>
                <label className="block text-slate-300 mb-1">სახელი &amp; გვარი *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="მაგ: ანდრია ციციშვილი"
                  className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">პოზიცია *</label>
                <input
                  type="text"
                  required
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="Full-Stack Developer"
                  className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">ასაკი</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="20"
                    className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">ლოკაცია</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Tbilisi"
                    className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">ელ-ფოსტა</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@geolab.edu.ge"
                  className="w-full bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-3 py-2 text-slate-200 outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  გაუქმება
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-tech-cyan text-dark-950 font-bold hover:bg-cyan-300"
                >
                  {submitting ? 'იგზავნება...' : editingId ? 'შენახვა (PATCH)' : 'დამატება (POST)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
