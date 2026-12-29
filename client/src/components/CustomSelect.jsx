import { useEffect, useRef, useState } from 'react';

/**
 * Accessible custom dropdown matching the site's rounded Lagoon Teal / Violet / Pink / Cyan UI.
 * options: array of [value, label] pairs.
 */
export default function CustomSelect({ id, value, onChange, options = [], placeholder = 'Select...', 'aria-invalid': ariaInvalid }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const selected = options.find(([val]) => val === value);
  const displayLabel = selected ? selected[1] : placeholder;

  useEffect(() => {
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const pick = (val) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <div className={`cselect ${open ? 'is-open' : ''}`} ref={wrapRef}>
      <button
        type="button"
        id={id}
        className="cselect-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={ariaInvalid}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="cselect-label">{displayLabel}</span>
        <svg className="cselect-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul className="cselect-menu" role="listbox" aria-labelledby={id}>
          {options.map(([val, label]) => {
            const active = val === value;
            return (
              <li
                key={String(val)}
                role="option"
                aria-selected={active}
                className={`cselect-option ${active ? 'is-selected' : ''}`}
                onClick={() => pick(val)}
              >
                {label}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
