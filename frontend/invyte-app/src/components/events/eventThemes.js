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
    accentColor: '#315F9F',
    accentHighlight: '#6F9ED6',
    ornament: '🎙',
    variant: 'conference'
  },
   training: {
    label: 'Training & Professional Development',
    accentColor: '#2F6F62',
    accentHighlight: '#4F8F80',
    ornament: '📖',
    variant: 'training',
    hostPosition: 'bottom',
    showEmoji: true
  },
   ceremony: {
    label: 'Ceremony',
    accentColor: '#7A3548',
    accentHighlight: '#D4B06A',
    ornament: '✨',
    variant: 'ceremony'
  },
   meeting: {
    label: 'Meeting',
    accentColor: '#536D7C',
    accentHighlight: '#8299A6',
    ornament: '📅',
    variant: 'meeting'
  },
   other: {
    label: 'Other',
    accentColor: 'var(--brand-steel)',
    ornament: '✹'
  },
  other_navy: {
    label: 'Other',
    accentColor: '#243B53',
    accentHighlight: '#5C7A96',
    ornament: '✹',
    variant: 'custom'
  },
  other_blue: {
    label: 'Other',
    accentColor: '#315F9F',
    accentHighlight: '#6F9ED6',
    ornament: '✹',
    variant: 'custom'
  },
  other_emerald: {
    label: 'Other',
    accentColor: '#2F6F62',
    accentHighlight: '#4F8F80',
    ornament: '✹',
    variant: 'custom'
  },
  other_purple: {
    label: 'Other',
    accentColor: '#6B4F8A',
    accentHighlight: '#9D84B8',
    ornament: '✹',
    variant: 'custom'
  },
  other_burgundy: {
    label: 'Other',
    accentColor: '#7A3548',
    accentHighlight: '#D4B06A',
    ornament: '✹',
    variant: 'custom'
  },
  other_gold: {
    label: 'Other',
    accentColor: '#B8923F',
    accentHighlight: '#D9BD7A',
    ornament: '✹',
    variant: 'custom'
  },
}

export const DEFAULT_THEME_KEY = 'meeting';

export const OTHER_COLOR_OPTIONS = ['navy', 'blue', 'emerald', 'purple', 'burgundy', 'gold'];
export const DEFAULT_OTHER_COLOR = 'navy';

export function otherThemeKey(color) {
  return `other_${OTHER_COLOR_OPTIONS.includes(color) ? color : DEFAULT_OTHER_COLOR}`
}

export function themeKeyForType(type) {
  return type?.toLowerCase().replace(/ /g, '_')
}

// Picks the theme from the saved theme key, falling back to the event type for
// events created before themes were stored. "Other" events show their custom type.
export function resolveEventTheme({ theme: themeKey, type, customType } = {}) {
  const key = themeKey || themeKeyForType(type)
  const theme = eventThemes[key] || eventThemes[DEFAULT_THEME_KEY]
  const isOther = key === 'other' || key?.startsWith('other_')
  const customLabel = customType || (type !== eventThemes.other.label ? type : '')

  return {
    theme,
    label: isOther && customLabel ? customLabel : theme.label
  }
}
