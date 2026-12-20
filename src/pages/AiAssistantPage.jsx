import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from '../components/SectionHeader';
import {
  backendApi,
  isAuthenticated,
  AUTH_STATE_CHANGE_EVENT
} from '../services/api';

const QUICK_PROMPTS = [
  'მოკლედ შეაჯამე ანდრიას ტექნიკური სტეკი',
  'რომელი პროექტი ჯობია პრეზენტაციაზე პირველად ვაჩვენო?',
  'შემომთავაზე 3 იდეა ახალი Express + MongoDB ფუნქციისთვის'
];

/**
 * Gemini AI Assistant & Description Generator Page (Route: "/ai")
 * Uses backend @google/genai endpoints protected by JWT Auth
 */
export default function AiAssistantPage() {
  const [authed, setAuthed] = useState(isAuthenticated);
  const [health, setHealth] = useState(null);

  // Description generator state
  const [title, setTitle] = useState('');
  const [type, setType] = useState('project');
  const [generatedDesc, setGeneratedDesc] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState(null);

  // Chat assistant state
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState(null);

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
    backendApi
      .getHealth()
      .then(({ data }) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setGenLoading(true);
    setGenError(null);
    setGeneratedDesc('');
    try {
      const { data } = await backendApi.generateDescription({
        title: title.trim(),
        type
      });
      setGeneratedDesc(data.description);
    } catch (err) {
      setGenError(err.message || 'აღწერის გენერირება ვერ მოხერხდა');
    } finally {
      setGenLoading(false);
    }
  };

  const sendPrompt = async (text) => {
    const clean = text.trim();
    if (!clean) return;
    setChatLoading(true);
    setChatError(null);
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setPrompt('');
    try {
      const { data } = await backendApi.askAi({ prompt: clean });
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: data.reply, model: data.model }
      ]);
    } catch (err) {
      setChatError(err.message || 'AI პასუხის მიღება ვერ მოხერხდა');
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    sendPrompt(prompt);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <SectionHeader
        badge="@google/genai • JWT Protected"
        badgeColor="violet"
        title="Gemini AI სტუდიო"
        icon="fa-solid fa-wand-magic-sparkles"
        description="აღწერების ავტომატური გენერაცია და ინტერაქტიული AI ასისტენტი ბექენდის @google/genai ინტეგრაციით"
        action={
          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 ${
                health?.geminiConfigured
                  ? 'bg-emerald-500/10 text-tech-emerald border-emerald-500/30'
                  : 'bg-amber-500/10 text-tech-amber border-amber-500/30'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-current"></span>
              {health
                ? health.geminiConfigured
                  ? 'Gemini API Ready'
                  : 'GEMINI_API_KEY Missing'
                : 'Backend Offline'}
            </span>
          </div>
        }
      />

      {!authed ? (
        <div className="p-8 rounded-2xl bg-dark-900/70 border border-tech-violet/30 text-center space-y-4 font-mono">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-tech-violet/10 border border-tech-violet/30 text-tech-violet flex items-center justify-center text-xl">
            <i className="fa-solid fa-lock"></i>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm sm:text-base font-bold text-white">
              Gemini AI ენდფოინთები დაცულია JWT ტოკენით
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              AI გენერატორისა და ასისტენტის გამოსაყენებლად გაიარეთ რეგისტრაცია ან ავტორიზაცია.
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Description Generator */}
          <section className="lg:col-span-5 bg-dark-900/80 border border-slate-800/90 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="border-b border-slate-800 pb-3">
              <h3 className="text-sm sm:text-base font-bold text-white font-mono flex items-center gap-2">
                <i className="fa-solid fa-sparkles text-tech-violet"></i>
                <span>აღწერის გენერატორი</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono mt-1">
                POST /api/ai/generate-description
              </p>
            </div>

            <form onSubmit={handleGenerate} className="space-y-3 font-mono text-xs">
              <div>
                <label htmlFor="ai-title" className="block text-slate-300 mb-1">
                  სათაური *
                </label>
                <input
                  id="ai-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="მაგ: Arduino Smart Greenhouse"
                  className="w-full bg-dark-950 border border-slate-800 focus:border-tech-violet rounded-xl px-3.5 py-2.5 text-slate-200 outline-none"
                />
              </div>

              <div>
                <label htmlFor="ai-type" className="block text-slate-300 mb-1">
                  ტიპი
                </label>
                <select
                  id="ai-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-dark-950 border border-slate-800 focus:border-tech-violet rounded-xl px-3.5 py-2.5 text-slate-200 outline-none"
                >
                  <option value="project">პროექტი</option>
                  <option value="skill">ტექნიკური უნარი</option>
                  <option value="bio">ბიოგრაფია</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={genLoading}
                className="w-full py-2.5 rounded-xl bg-tech-violet hover:bg-violet-400 disabled:opacity-50 text-white font-bold transition-colors flex items-center justify-center gap-2"
              >
                <i className={`fa-solid ${genLoading ? 'fa-spinner animate-spin' : 'fa-wand-magic-sparkles'}`}></i>
                <span>{genLoading ? 'გენერირდება...' : 'აღწერის დაგენერირება'}</span>
              </button>
            </form>

            {genError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-xs">
                {genError}
              </div>
            )}

            {generatedDesc && (
              <div className="p-4 rounded-xl bg-dark-950 border border-tech-violet/40 space-y-2">
                <span className="text-[10px] font-mono text-tech-violet uppercase block">
                  Gemini Output:
                </span>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {generatedDesc}
                </p>
              </div>
            )}
          </section>

          {/* Right: Interactive Chat */}
          <section className="lg:col-span-7 bg-dark-900/80 border border-slate-800/90 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-xl min-h-[420px]">
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white font-mono flex items-center gap-2">
                    <i className="fa-regular fa-comments text-tech-cyan"></i>
                    <span>AI ასისტენტი (Chat)</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">
                    POST /api/ai/chat
                  </p>
                </div>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    className="text-xs font-mono text-slate-500 hover:text-slate-300"
                  >
                    გასუფთავება
                  </button>
                )}
              </div>

              {messages.length === 0 && (
                <div className="space-y-3 py-4">
                  <p className="text-xs font-mono text-slate-400">სცადეთ სწრაფი კითხვები:</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendPrompt(q)}
                        className="text-left px-3 py-2 rounded-xl bg-dark-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-tech-cyan/15 border border-tech-cyan/30 text-slate-100 ml-8'
                        : 'bg-dark-950 border border-slate-800 text-slate-200 mr-8'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">
                      {msg.role === 'user' ? 'თქვენ' : `Gemini (${msg.model || 'AI'})`}
                    </span>
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                ))}
                {chatLoading && (
                  <div className="p-3 rounded-2xl bg-dark-950 border border-slate-800 text-xs font-mono text-tech-cyan mr-8">
                    <i className="fa-solid fa-spinner animate-spin mr-2"></i>
                    Gemini ფიქრობს...
                  </div>
                )}
              </div>

              {chatError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono text-xs">
                  {chatError}
                </div>
              )}
            </div>

            <form onSubmit={handleChatSubmit} className="flex gap-2 font-mono text-xs pt-2 border-t border-slate-800">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="დაწერეთ კითხვა Gemini-სთვის..."
                className="flex-1 bg-dark-950 border border-slate-800 focus:border-tech-cyan rounded-xl px-4 py-2.5 text-slate-200 outline-none"
              />
              <button
                type="submit"
                disabled={chatLoading || !prompt.trim()}
                className="px-5 py-2.5 rounded-xl bg-tech-cyan hover:bg-cyan-300 disabled:opacity-40 text-dark-950 font-bold transition-colors"
              >
                გაგზავნა
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
