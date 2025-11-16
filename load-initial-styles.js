// Apply theme from local storage to prevent FOUC
if (localStorage.getItem('quickdash-theme') === 'dark' || (!('quickdash-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark')
} else {
  document.documentElement.classList.remove('dark')
}

// Apply accent color from local storage to prevent FOUC
try {
  const accentColor = localStorage.getItem('quickdash-accentColor');
  const defaultAccent = '#2563EB'; // Default blue
  document.documentElement.style.setProperty(
    '--accent-color',
    accentColor ? JSON.parse(accentColor) : defaultAccent
  );
} catch (e) {
   document.documentElement.style.setProperty('--accent-color', '#2563EB');
}
