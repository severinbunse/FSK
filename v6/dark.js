(function () {
    return;

    const toggle = document.createElement('input');
    toggle.className = 'dark-toggle';
    toggle.type = 'checkbox';
    toggle.setAttribute('switch', '');
    toggle.setAttribute('aria-label', 'Hell');

    function setDark(on) {
        document.documentElement.classList.toggle('dark', on);
        toggle.checked = !on;
        localStorage.setItem('fsk-dark', on ? '1' : '0');
    }

    toggle.addEventListener('change', function () {
        setDark(!toggle.checked);
    });

    document.body.append(toggle);
    setDark(localStorage.getItem('fsk-dark') === '1');
})();
