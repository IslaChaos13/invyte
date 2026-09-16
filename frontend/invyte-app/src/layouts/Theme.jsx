import { useState, useEffect } from 'react';

function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') || 'invyte-light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('invyte-theme', theme);
    } catch {}
  }, [theme]);

  return [theme, setTheme];
}

export default function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const isDark = theme === 'invyte-dark';

  return (
    <button onClick={() => setTheme(isDark ? 'invyte-light' : 'invyte-dark')}>
      {isDark ? '☀️ Light mode' : '🌙 Dark mode'}
    </button>
  );
}