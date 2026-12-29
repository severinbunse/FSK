(function () {
    const menu = document.getElementById('menu');
    const menuLink = menu.querySelector('.menu-link');

    const onHomepage = !document.body.classList.contains('page');

    function showMenu(open) {
        menu.classList.toggle('open', open);
        menuLink.setAttribute('aria-expanded', open);
        menuLink.textContent = open ? 'Home' : 'Menü';
        menuLink.href = open ? 'index.html' : '#menu';
        document.body.classList.toggle('menu-open', open);
    }

    const desktop = window.matchMedia('(min-width: 900px)');

    function fitScreen() {
        if (desktop.matches) {
            showMenu(false);
            menuLink.textContent = 'Home';
            menuLink.href = 'index.html';
        } else {
            showMenu(menu.classList.contains('open'));
        }
    }
    fitScreen();
    desktop.addEventListener('change', fitScreen);

    const here = location.pathname.split('/').pop() || 'index.html';
    menu.querySelectorAll('a').forEach(a => {
        if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    });

    menuLink.addEventListener('click', e => {
        if (desktop.matches) return;
        const open = menu.classList.contains('open');
        if (open && !onHomepage) return;
        e.preventDefault();
        showMenu(!open);
    });

    let leavingThroughMenu = false;
    menu.addEventListener('click', e => {
        leavingThroughMenu = Boolean(e.target.closest('a')) && !e.defaultPrevented;
    });

    window.addEventListener('pageswap', e => {
        if (!leavingThroughMenu || desktop.matches) {
            if (e.viewTransition) e.viewTransition.skipTransition();
            return;
        }
        menuLink.textContent = 'Menü';
    });

    window.addEventListener('pageshow', e => {
        if (!e.persisted) return;
        leavingThroughMenu = false;
        menu.style.transition = 'none';
        showMenu(false);
        fitScreen();
        requestAnimationFrame(() => menu.style.transition = '');
    });

    window.fskMenu = showMenu;
})();
