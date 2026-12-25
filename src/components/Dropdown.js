import React, { useEffect, useRef, useState } from 'react';
import { FaCheck, FaChevronDown } from 'react-icons/fa';
import './Dropdown.css';

/**
 * Compact filter menu: one button that shows the current choice and opens a short list.
 * Replaces long rows of chips. The first option is the "no filter" choice.
 * options: [{ id, label, icon? }]
 * compact: show only the icon (for narrow columns); the label stays in the tooltip.
 */
function Dropdown({ label, icon: LabelIcon, value, options, onChange, align = 'left', compact = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const current = options.find(o => o.id === value) || options[0];
  const isSet = current.id !== options[0].id;
  const ShownIcon = (isSet && current.icon) || LabelIcon;

  useEffect(() => {
    if (!open) return undefined;
    // Start keyboard users on the selected option.
    const selected = menuRef.current?.querySelector('[aria-selected="true"]') || menuRef.current?.querySelector('[role="option"]');
    selected?.focus();
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const choose = (id) => {
    onChange(id);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onMenuKey = (e) => {
    const items = [...menuRef.current.querySelectorAll('[role="option"]')];
    const at = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(items.length - 1, at + 1)]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(0, at - 1)]?.focus(); }
    if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
    if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') buttonRef.current?.focus(); }
  };

  return (
    <div className={`dd ${open ? 'is-open' : ''} ${isSet ? 'is-set' : ''} ${compact ? 'dd--compact' : ''} ${className}`} ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className="dd-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${current.label}`}
        title={compact ? `${label}: ${current.label}` : undefined}
        onClick={() => setOpen(o => !o)}
        onKeyDown={e => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}
      >
        {ShownIcon && <ShownIcon className="dd-icon" />}
        {!compact && <span className="dd-text">{isSet ? current.label : label}</span>}
        <FaChevronDown className="dd-caret" />
      </button>
      {open && (
        <div className={`dd-menu dd-menu--${align}`} role="listbox" aria-label={label} ref={menuRef} onKeyDown={onMenuKey}>
          {options.map(o => {
            const selected = o.id === current.id;
            return (
              <button
                key={o.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={`dd-option ${selected ? 'is-selected' : ''}`}
                onClick={() => choose(o.id)}
              >
                {o.icon ? <o.icon className="dd-option-icon" /> : <span className="dd-option-icon" />}
                <span className="dd-option-label">{o.label}</span>
                {o.hint && <span className="dd-option-hint">{o.hint}</span>}
                {selected && <FaCheck className="dd-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
