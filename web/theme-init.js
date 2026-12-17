(function() {
    window.applyAppTheme = function(theme, syncMap) {
        if (syncMap === undefined) syncMap = true;
        document.documentElement.setAttribute('data-theme', theme);
        if (document.body) {
            document.body.setAttribute('data-theme', theme);
            if (theme === 'dark') {
                document.body.classList.add('dark-theme');
                document.documentElement.classList.add('dark');
            } else {
                document.body.classList.remove('dark-theme');
                document.documentElement.classList.remove('dark');
            }
        }
        try {
            localStorage.setItem('kisan_theme', theme);
        } catch (e) {}

        const iconEl = document.getElementById('themeBtnIcon');
        const labelEl = document.getElementById('themeLabel');
        const toggleBtn = document.getElementById('themeToggleBtn');

        if (theme === 'dark') {
            if (labelEl) labelEl.textContent = (typeof t === 'function' ? t('lightModeBtn') : 'Light Mode');
            if (toggleBtn) {
                toggleBtn.setAttribute('title', 'Switch to Light Mode');
                toggleBtn.setAttribute('aria-label', 'Switch to Light Mode');
                toggleBtn.classList.add('theme-active-dark');
            }
            if (iconEl) {
                iconEl.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-svg sun-svg"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
            }
        } else {
            if (labelEl) labelEl.textContent = (typeof t === 'function' ? t('darkModeBtn') : 'Dark Mode');
            if (toggleBtn) {
                toggleBtn.setAttribute('title', 'Switch to Dark Mode');
                toggleBtn.setAttribute('aria-label', 'Switch to Dark Mode');
                toggleBtn.classList.remove('theme-active-dark');
            }
            if (iconEl) {
                iconEl.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="theme-svg moon-svg"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
            }
        }

        if (syncMap && typeof leafletMap !== 'undefined' && leafletMap && typeof switchMapLayer === 'function') {
            if (theme === 'dark' && currentTileKey === 'voyager') {
                switchMapLayer('dark');
            } else if (theme === 'light' && currentTileKey === 'dark') {
                switchMapLayer('voyager');
            }
        }
    };

    window.toggleAppTheme = function() {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        window.applyAppTheme(next, true);
    };

    try {
        const savedTheme = localStorage.getItem('kisan_theme') ||
            (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', savedTheme);
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        }
    } catch (e) {}

    // Activate deferred Leaflet stylesheets without inline onload handlers (CSP-safe)
    document.addEventListener('DOMContentLoaded', function() {
        document.querySelectorAll('link[data-defer-media]').forEach(function(link) {
            link.media = 'all';
        });
    });
})();
