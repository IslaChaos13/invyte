import { useState, useRef, useEffect } from 'react';

const timeOptions = Array.from({ length: 96 }, (_, i) => {
  const hours24 = Math.floor(i / 4);
  const minutes = (i % 4) * 15;
  const value = `${String(hours24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const ampm = hours24 < 12 ? 'AM' : 'PM';
  const label = `${hours12}:${String(minutes).padStart(2, '0')} ${ampm}`;
  return { value, label };
});

export default function TimeSelect({ name, value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const current = timeOptions.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    const menu = menuRef.current;
    const start = menu.querySelector('[aria-selected="true"]') || menu.firstChild;
    menu.scrollTop = start.offsetTop - menu.clientHeight / 2;
    start.focus({ preventScroll: true });

    function handleOutsideClick(e) {
      if (!wrapperRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  function handleSelect(optionValue) {
    onChange({ target: { name, value: optionValue } });
    setOpen(false);
    buttonRef.current.focus();
  }

  function handleKeyDown(e) {
    if (!open) return;

    if (e.key === 'Escape') {
      setOpen(false);
      buttonRef.current.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.target.nextElementSibling?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.target.previousElementSibling?.focus();
    }
  }

  return (
    <div className='time-select' ref={wrapperRef} onKeyDown={handleKeyDown}>
      <button
        type='button'
        ref={buttonRef}
        className='time-select-button'
        aria-haspopup='listbox'
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {current ? current.label : 'Select time'}
      </button>
      {open && (
        <div className='time-select-menu' role='listbox' ref={menuRef}>
          {timeOptions.map((opt) => (
            <button
              key={opt.value}
              type='button'
              role='option'
              tabIndex={-1}
              aria-selected={opt.value === value}
              className='time-select-option'
              onClick={() => handleSelect(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
