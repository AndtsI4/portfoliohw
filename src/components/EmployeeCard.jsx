import React from 'react';

/**
 * Reusable User / Employee Card Component
 * Displays user records fetched from Express + MongoDB backend (/api/users)
 */
export default function EmployeeCard({ employee, onEdit, onDelete }) {
  const {
    _id,
    id,
    name,
    nameEn,
    handle,
    age,
    position,
    email,
    location,
    github,
    academy,
    bio
  } = employee;

  const docId = _id || id;

  const initials = name
    ? name
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <article className="group relative bg-dark-900/80 hover:bg-dark-850/95 border border-slate-800/90 hover:border-tech-cyan/40 rounded-2xl p-5 transition-all duration-300 card-hover-effect flex flex-col justify-between shadow-lg">
      <div>
        {/* Header with Avatar and User Info */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-dark-950 border border-slate-700/80 text-tech-cyan flex items-center justify-center font-mono font-bold text-sm shadow-inner flex-shrink-0 group-hover:border-tech-cyan/60 group-hover:text-white transition-colors">
              {initials}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-tech-cyan transition-colors leading-tight">
                {name}
              </h3>
              {(handle || nameEn) && (
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  {handle ? `@${handle}` : nameEn}
                </p>
              )}
            </div>
          </div>
          {age !== undefined && age !== null && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-dark-950 text-slate-400 border border-slate-800">
              {age} წ.
            </span>
          )}
        </div>

        {/* Position & Academy */}
        {position && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-dark-950/70 border border-slate-800/80 text-xs">
            <div className="flex items-center gap-1.5 text-slate-200 font-medium">
              <i className="fa-solid fa-briefcase text-[11px] text-tech-cyan"></i>
              <span className="truncate">{position}</span>
            </div>
            {academy && (
              <p className="text-[11px] text-slate-500 mt-0.5 truncate font-mono">
                {academy}
              </p>
            )}
          </div>
        )}

        {bio && (
          <p className="text-xs text-slate-400 leading-relaxed mb-3 line-clamp-2">
            {bio}
          </p>
        )}

        {/* Contact details */}
        <div className="space-y-1.5 text-xs text-slate-400 font-mono py-1">
          {email && (
            <div className="flex items-center gap-2">
              <i className="fa-regular fa-envelope text-slate-500 w-3.5 text-center"></i>
              <a
                href={`mailto:${email}`}
                className="hover:text-tech-cyan truncate transition-colors"
              >
                {email}
              </a>
            </div>
          )}

          {location && (
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-location-dot text-slate-500 w-3.5 text-center"></i>
              <span className="truncate text-slate-300">{location}</span>
            </div>
          )}

          {github && (
            <div className="flex items-center gap-2">
              <i className="fa-brands fa-github text-slate-500 w-3.5 text-center"></i>
              <a
                href={github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white truncate transition-colors"
              >
                {github.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-3.5 mt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono text-slate-500 truncate max-w-[140px]">
          _id: {String(docId)}
        </span>

        <div className="flex items-center gap-1.5">
          {onEdit && (
            <button
              onClick={() => onEdit(employee)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-tech-cyan hover:bg-slate-800/70 transition-colors"
              title="რედაქტირება (PATCH)"
            >
              <i className="fa-regular fa-pen-to-square text-xs"></i>
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(docId)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="წაშლა (DELETE)"
            >
              <i className="fa-regular fa-trash-can text-xs"></i>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
