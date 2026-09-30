export const eventThemes = {
  dinner: {
    label: 'Dinner',
    accentColor: '#C9A24B',
    accentHighlight: '#E6C878',
    ornament: '✨',
    variant: 'dinner',
    hostPosition: 'bottom',
    showEmoji: false
  },
  conference: {
    label: 'Conference',
    accentColor: 'var(--brand-accent)',
    ornament: '🎙'
  },
   training: {
    label: 'Training',
    accentColor: 'var(--brand-accent)',
    ornament: '📖'
  },
   professional_development: {
    label: 'Professional Development',
    accentColor: 'var(--brand-accent)',
    ornament: '💡'
  },
   ceremony: {
    label: 'Ceremony',
    accentColor: 'var(--brand-navy)',
    ornament: '✨'
  },
   meeting: {
    label: 'Meeting',
    accentColor: 'var(--brand-steel)',
    ornament: '📅'
  },
   other: {
    label: 'Other',
    accentColor: 'var(--brand-steel)',
    ornament: '✹'
  },
}

export const DEFAULT_THEME_KEY = 'meeting';

export function themeKeyForType(type) {
  return type?.toLowerCase().replace(/ /g, '_')
}

// Picks the theme from the saved theme key, falling back to the event type for
// events created before themes were stored. "Other" events show their custom type.
export function resolveEventTheme({ theme: themeKey, type, customType } = {}) {
  const key = themeKey || themeKeyForType(type)
  const theme = eventThemes[key] || eventThemes[DEFAULT_THEME_KEY]
  const customLabel = customType || (type !== eventThemes.other.label ? type : '')

  return {
    theme,
    label: key === 'other' && customLabel ? customLabel : theme.label
  }
}
