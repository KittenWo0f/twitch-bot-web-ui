import React, { useState, useEffect, useRef, useCallback } from 'react';
import { searchUsers } from '../api';

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

export default function AutocompleteInput({ label, value, onChange, placeholder }) {
  const [query, setQuery]       = useState(value || '');
  const [options, setOptions]   = useState([]);
  const [open, setOpen]         = useState(false);
  const [loading, setLoading]   = useState(false);
  const wrapRef = useRef(null);

  const fetchOptions = useCallback(
    debounce(async (q) => {
      if (q.length < 2) { setOptions([]); return; }
      setLoading(true);
      try {
        const data = await searchUsers(q);
        setOptions(data);
        setOpen(true);
      } catch (_) {
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => { fetchOptions(query); }, [query]);

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (name) => {
    setQuery(name);
    onChange(name);
    setOpen(false);
  };

  return (
    <div className="autocomplete-wrap" ref={wrapRef}>
      <label className="field-label">{label}</label>
      <div className="autocomplete-input-row">
        <input
          className="field-input"
          value={query}
          placeholder={placeholder}
          onChange={(e) => { setQuery(e.target.value); onChange(e.target.value); }}
          onFocus={() => options.length > 0 && setOpen(true)}
        />
        {loading && <span className="spinner-inline" />}
      </div>
      {open && options.length > 0 && (
        <ul className="autocomplete-dropdown">
          {options.map((u) => (
            <li key={u.id} onMouseDown={() => select(u.name)}>
              {u.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
