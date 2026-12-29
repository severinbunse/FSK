// The seats on every page (see seats.css):
// - the seat of the page you're on reads Home, in italics, and goes to the homepage
// - seats keep about the same length: two in a row on a phone, more on a
//   wider screen
// - a list of sections (class="opens") becomes seats in rows: tapping one
//   opens its section under the row, tapping it again closes it, one at a time
// - all type is one size; a line too long (class="fit") wraps
// - the screen takes the height that makes everything under it whole rows,
//   the nearest to its usual height, the same on every page
// - rows of seats line up with the rows of the pages at the bottom
// - when the page is shorter than the screen, empty seats fill the space
//   between the content and the pages at the bottom, and some of them
//   have someone sitting in them
(function () {
    const root = document.documentElement;
    const body = document.body;
    const filler = document.querySelector('.filler');
    const seats = document.querySelector('.seats');

    const cssValue = name => parseFloat(getComputedStyle(root).getPropertyValue(name));
    // measured from the top of the page, and against the height of the
    // window (on the iPhone the one with Safari's bars showing, which stays
    // the same while they shrink and grow)
    const topOf = el => el.getBoundingClientRect().top - body.getBoundingClientRect().top;
    const height = () => root.clientHeight;
    // (rows of pages at the bottom: --menu-rows, or on a wide screen as
    // WIDE_MENU says, see arrange)
    const usualPageRows = cssValue('--menu-rows');
    let pageRows = usualPageRows;
    // when a row has room for all six pages: 'row' = all six in the bottom
    // row, spread across it; 'left' = stacked one above the other in the
    // left seats of the bottom six rows
    const WIDE_MENU = 'row';

    // --- how many seats in a row ---
    // two on a phone; on a wider screen as many as keep each seat about as
    // long as on a phone (--seat-length, seats.css); always an even number,
    // so the pages at the bottom sit in the middle
    let cols = 0;
    const countCols = () => 2 * Math.max(1,
        Math.round(seats.querySelector('ul').clientWidth / cssValue('--seat-length') / 2));
    // every seat but the first in its row overlaps the one before (seats.css)
    const markRows = row => row.forEach((seat, i) => seat.classList.toggle('right', i % cols > 0));
    const emptySeat = (tag = 'div') => {
        const seat = document.createElement(tag);
        if (tag === 'li') seat.setAttribute('aria-hidden', 'true');
        else seat.className = 'seat';
        return seat;
    };

    // --- Home ---
    const here = location.pathname.split('/').pop() || 'index.html';
    seats.querySelectorAll('a').forEach(a => {
        if (a.getAttribute('href') !== here) return;
        a.textContent = 'Home';
        a.href = 'index.html';
        a.classList.add('home');
    });

    // --- sections as seats ---
    // each section's seat reads its data-seat, or else its first heading
    // (which is then taken out, since the seat says it already)
    const lists = [...document.querySelectorAll('.opens')].map(list => {
        const sections = [...list.children];
        const seatFor = new Map();
        sections.forEach(section => {
            let label = section.dataset.seat;
            if (!label) {
                const heading = section.querySelector('h2, h3, h4');
                label = heading.textContent;
                // (but in a list shown in the screen it stays, as the
                // headline there, seats.css)
                if (!list.classList.contains('to-screen')) heading.remove();
            }
            const seat = emptySeat();
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.setAttribute('aria-expanded', 'false');
            button.addEventListener('click', () => open(list, section, true));
            seat.append(button);
            seatFor.set(section, seat);
        });
        list.seatFor = seatFor;
        return list;
    });

    // the seats in rows; a row that isn't full gets empty seats, and the
    // sections of its seats sit under it, hidden until opened
    function arrangeLists() {
        lists.forEach(list => {
            const sections = [...list.seatFor.keys()];
            const seatsInRows = [];
            list.replaceChildren();
            for (let i = 0; i < sections.length; i += cols) {
                const row = sections.slice(i, i + cols);
                const rowSeats = row.map(section => list.seatFor.get(section));
                while (rowSeats.length < cols) rowSeats.push(emptySeat());
                list.append(...rowSeats, ...row);
                seatsInRows.push(...rowSeats);
            }
            markRows(seatsInRows);
        });
    }

    // the pages at the bottom: two in the middle of each row, empty seats
    // either side; or, when a row has room for all of them, see WIDE_MENU
    const menu = seats.querySelector('ul');
    const pages = [...menu.children];
    const wide = () => cols >= pages.length;
    function arrangeMenu() {
        const perRow = !wide() ? 2 : WIDE_MENU === 'row' ? pages.length : 1;
        const before = wide() && WIDE_MENU === 'left' ? 0 : Math.floor((cols - perRow) / 2);
        const row = [];
        for (let r = 0; r < pageRows; r++) {
            for (let c = 0; c < cols; c++) {
                const page = pages[r * perRow + c - before];
                row.push(c >= before && c < before + perRow && page ? page : emptySeat('li'));
            }
        }
        menu.replaceChildren(...row);
        markRows(row);
    }

    // dividers: a row of seats as wide as the page
    function arrangeDividers() {
        document.querySelectorAll('.divider').forEach(divider => {
            const row = Array.from({ length: cols }, () => emptySeat('span'));
            divider.replaceChildren(...row);
            markRows(row);
        });
    }

    function arrange() {
        const now = countCols();
        if (now === cols) return;
        cols = now;
        root.style.setProperty('--cols', cols);
        pageRows = !wide() ? usualPageRows : WIDE_MENU === 'row' ? 1 : pages.length;
        root.style.setProperty('--menu-rows', pageRows);
        arrangeLists();
        arrangeMenu();
        arrangeDividers();
        filler.replaceChildren();
    }

    function open(list, section, tapped) {
        const opening = !section.classList.contains('open');
        // keep a tapped seat where it is on screen
        const seat = list.seatFor.get(section);
        const top = seat.getBoundingClientRect().top;
        list.seatFor.forEach((s, sec) => {
            const isOpen = opening && sec === section;
            sec.classList.toggle('open', isOpen);
            s.classList.toggle('open', isOpen);
            s.firstChild.setAttribute('aria-expanded', isOpen);
        });
        layout();
        if (!tapped) return;
        const shift = seat.getBoundingClientRect().top - top;
        root.scrollTop += shift;
    }

    // --- lines that fit ---
    // everything is one size; a line too long for the page (class="fit",
    // film titles) wraps instead of getting smaller
    function fitWords() {
        document.querySelectorAll('.fit').forEach(line => {
            line.classList.remove('wraps');
            if (line.scrollWidth > line.clientWidth) line.classList.add('wraps');
        });
    }

    // --- a screen that ends on the grid of rows ---
    // what's left of the phone under the screen is made a whole number of
    // rows: the screen gets up to half a row shorter or taller
    const screen = document.querySelector('h1.screen');
    function fitHeight() {
        if (!screen) return;
        screen.style.height = '';
        screen.style.aspectRatio = '';
        const row = cssValue('--row');
        const usual = screen.offsetHeight;
        const gap = parseFloat(getComputedStyle(screen).marginBottom);
        const space = height() - topOf(screen) - gap - parseFloat(getComputedStyle(seats).paddingBottom);
        // (on a desktop the number of rows is set, --rows in seats.css)
        // (on a phone the homepage gives some of them to the screen,
        // --rows-less in seats.css)
        const rows = cssValue('--rows') || Math.round((space - usual) / row) - (cssValue('--rows-less') || 0);
        screen.style.aspectRatio = 'auto';
        screen.style.height = space - rows * row + 'px';
    }

    // --- rows in line with the pages at the bottom ---
    // each row of seats on the page gets a little space above it, so it sits on
    // the same grid as the rows at the bottom; open sections are made a whole
    // number of rows tall
    function align() {
        const row = cssValue('--row');
        lists.forEach(list => list.seatFor.forEach((seat, section) => {
            section.style.minHeight = '';
            if (section.classList.contains('open') && getComputedStyle(section).position !== 'absolute') {
                section.style.minHeight = Math.ceil(section.offsetHeight / row) * row + 'px';
            }
        }));
        const menuTop = height() - parseFloat(getComputedStyle(seats).paddingBottom) - seats.querySelector('ul').offsetHeight;
        // (rows inside an open section move with it, so they are left alone)
        document.querySelectorAll('main .opens, main .seat-rows').forEach(rows => {
            if (rows.parentElement.closest('.opens')) return;
            rows.style.paddingTop = '';
            rows.style.paddingTop = ((menuTop - topOf(rows)) % row + row) % row + 'px';
        });
    }

    // --- empty seats ---
    // as many whole rows as fit between the content and the pages at the
    // bottom; what's left over (less than a row) goes above them. Longer
    // pages scroll, and end with one row of them.
    function fill() {
        // (measured without them; the same seats go back if as many fit)
        const before = [...filler.children];
        filler.replaceChildren();
        filler.style.removeProperty('margin-top');
        const row = cssValue('--row');
        const gap = parseFloat(getComputedStyle(filler).marginTop);
        const bottom = parseFloat(getComputedStyle(seats).paddingBottom);
        const space = height() - topOf(filler) - bottom - pageRows * row;
        // (the space above them counts too: under seats that end on the grid
        // of rows, they follow straight on; under anything else they keep
        // their gap)
        const room = space + gap;
        let rows = Math.floor(room / row);
        let above = room - rows * row;
        if (above > 0.5 && above < gap) {
            rows -= 1;
            above += row;
        }
        if (cssValue('--no-filler')) {
            // (a page without them, Spielzeiten on a phone: only the rows
            // with words; on a short page the screen takes the rows that
            // would have been empty)
            const whole = Math.max(0, Math.floor(room / row));
            if (whole && screen) {
                screen.style.height = screen.offsetHeight + whole * row + 'px';
                // (what's shown in the screen grows with it)
                fitInScreen();
            }
            rows = 0;
            filler.style.marginTop = -gap + 'px';
        } else if (rows > 0) {
            filler.style.marginTop = above + 'px';
        } else if (Math.abs(room) < 1) {
            // (no room left, but the page isn't longer: none at all)
            rows = 0;
            filler.style.marginTop = -gap + 'px';
        } else {
            // a longer page ends with one row of them, in line with the
            // rows at the bottom
            rows = 1;
            const menuTop = height() - bottom - pageRows * row;
            // (measured from where it would be without its usual margin)
            const top = topOf(filler) - gap;
            filler.style.marginTop = ((menuTop - top) % row + row) % row + 'px';
        }
        if (before.length === rows * cols) {
            filler.append(...before);
            // (a page with none of them still gets someone, in the seats
            // beside the pages)
            if (!document.querySelector('.head')) seatAudience();
            return;
        }
        for (let i = 0; i < rows * cols; i++) {
            filler.append(document.createElement('li'));
        }
        markRows([...filler.children]);
        seatAudience();
    }

    // --- someone in the audience ---
    // one empty seat, picked at random, has someone in it, looking towards
    // the middle: one of the empty seats over the pages at the bottom, one
    // of the empty seats beside them, or one of the empty seats in the first
    // row, just under the screen. A head is tall (--head, seats.css), so it
    // reaches up over the seats in front: it may only reach over empty seats
    // or the bare screen, never over words
    function seatAudience() {
        for (const head of document.querySelectorAll('.head')) head.remove();
        const empty = seat => !seat.textContent.trim();
        // the second row: the empty seats in the page in the row just after
        // the first one (the first row covers the screen's bottom edge)
        const pageSeats = !screen ? [] : [...document.querySelectorAll('main .seat, main .seat-rows li')];
        const first = screen ? screen.getBoundingClientRect().bottom - cssValue('--screen-under') : 0;
        const second = Math.min(...pageSeats.map(seat => seat.getBoundingClientRect().top)
            .filter(top => top > first + 2));
        const secondRow = pageSeats.filter(seat => empty(seat) &&
            Math.abs(seat.getBoundingClientRect().top - second) < 2);
        // each with its place in its row (counted from the left, by where it is)
        const left = menu.getBoundingClientRect().left;
        const place = seat => {
            const box = seat.getBoundingClientRect();
            return { seat, col: Math.min(cols - 1, Math.floor((box.left + box.width / 2 - left) / box.width)) };
        };
        // (never in the first row, just under the screen)
        const notFirst = seat => !screen || Math.abs(seat.getBoundingClientRect().top - first) >= 2;
        const empties = [...filler.children, ...[...menu.children].filter(empty), ...secondRow]
            .filter(notFirst).map(place);
        const isEmpty = el => el && (filler.contains(el) ||
            (el.matches('.seat, .seat-rows li') && empty(el)) ||
            // the screen itself, but not something shown in it
            (screen && screen.contains(el)) ||
            // and on the pages shown in the screen, the screen between
            // their words (they go on behind the head as they scroll)
            el.matches('main.in-screen, .opens.to-screen > section.open') ||
            // (on a phone, Vorschau's films fill the screen: the head may
            // sit in front of them)
            !!el.closest('main.in-screen.on-phone'));
        const fits = seat => {
            const box = seat.getBoundingClientRect();
            // (it goes down behind its seat a little, see seats.css)
            const head = cssValue('--head');
            const top = box.top + head * 0.12 - head;
            if (top >= filler.getBoundingClientRect().top) return true;
            // what the head would cover, if it reaches higher: all of it,
            // from the top down to its own seat, must be empty
            const step = cssValue('--row') / 4;
            for (let y = top + 1; y < box.top; y += step) {
                if (!isEmpty(document.elementFromPoint(box.left + box.width / 2, y))) return false;
            }
            return true;
        };
        const sit = ({ seat, col }) => {
            const head = document.createElement('span');
            // (the drawing looks right: on the right half it turns to look
            // left, so everyone looks towards the middle)
            head.className = col >= cols / 2 ? 'head flip' : 'head';
            seat.append(head);
        };
        const possible = empties.filter(({ seat }) => fits(seat));
        if (possible.length) sit(possible[Math.floor(Math.random() * possible.length)]);
    }

    // --- content in the screen (main class="in-screen", on a desktop) ---
    // laid exactly over the screen, down to where the first row of seats
    // covers it; it scrolls inside (seats.css)
    // The same for the open section of a list of class="to-screen"
    // (Spielzeiten: the open day's films and times)
    const inScreen = document.querySelector('main.in-screen');
    const overScreen = el => {
        for (const name of ['top', 'left', 'width', 'height', '--in-screen']) el.style.removeProperty(name);
        if (!screen || getComputedStyle(el).position !== 'absolute') return;
        const box = screen.getBoundingClientRect();
        Object.assign(el.style, {
            top: box.top + root.scrollTop + 'px',
            left: box.left + 'px',
            width: box.width + 'px',
            // (down to the screen's bottom edge, so the words scroll on
            // behind the first row of seats instead of stopping at a
            // straight line above it)
            height: box.height + 'px',
        });
        // (so a picture can be made to fit in it, seats.css)
        el.style.setProperty('--in-screen', el.clientHeight + 'px');
    };
    function fitInScreen() {
        if (inScreen) overScreen(inScreen);
        document.querySelectorAll('.opens.to-screen > *').forEach(overScreen);
    }

    // --- the credits roll ---
    // content in the screen rolls up slowly by itself, like a film's end
    // credits; it waits while the mouse is over it or someone scrolls, and
    // starts again from the top once it has reached the end
    const ROLL_SPEED = 25;  // pixels a second
    const ROLL_WAIT = 3000; // milliseconds after scrolling before it rolls on
    const ROLL_START = 6000; // milliseconds after the page opens before it starts rolling
    if (inScreen && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let held = false, atEnd = false, waitUntil = performance.now() + ROLL_START, last, at = 0;
        const hold = () => { waitUntil = performance.now() + ROLL_WAIT; };
        // (a mouse over it holds it; on a phone a tap pretends to be a mouse,
        // so only a real mouse counts)
        inScreen.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') held = true; });
        inScreen.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { held = false; hold(); } });
        // a finger on it holds it until it lets go, and a while after
        inScreen.addEventListener('touchstart', () => { held = true; }, { passive: true });
        for (const type of ['touchend', 'touchcancel']) inScreen.addEventListener(type, () => { held = false; hold(); }, { passive: true });
        for (const type of ['wheel', 'keydown']) inScreen.addEventListener(type, hold, { passive: true });
        const roll = now => {
            const dt = last === undefined ? 0 : (now - last) / 1000;
            last = now;
            const rolls = getComputedStyle(inScreen).position === 'absolute';
            if (!rolls || held || now < waitUntil) at = inScreen.scrollTop;
            else if (atEnd) {
                // after a pause at the end, back to the top (and a pause there)
                inScreen.scrollTop = at = 0;
                atEnd = false;
                waitUntil = now + ROLL_WAIT;
            } else if (inScreen.scrollTop >= inScreen.scrollHeight - inScreen.clientHeight - 1) {
                atEnd = true;
                waitUntil = now + ROLL_WAIT;
            } else if (Math.abs(inScreen.scrollTop - at) > 2) {
                // someone else moved it (a flick still sliding on after the
                // finger let go): wait, rather than pull it back
                at = inScreen.scrollTop;
                waitUntil = now + ROLL_WAIT;
            } else {
                // (kept apart from scrollTop, which only takes whole pixels)
                at += ROLL_SPEED * dt;
                inScreen.scrollTop = at;
            }
            requestAnimationFrame(roll);
        };
        requestAnimationFrame(roll);
    }

    // --- the seats' size ---
    // on a desktop the rows and the head go with the seats: the narrower a
    // seat, the lower its row and the smaller the head (on a phone they stay
    // --row and --head, seats.css). A row is so many times a seat's width,
    // a head so many rows tall (it has to fit in the three rows in front)
    const ROW_PER_SEAT = 0.21;   // 48px high at a laptop's 6 seats a row
    const HEAD_PER_ROW = 3.1;    // about 112px at 36px rows
    const desktop = matchMedia('(min-width: 768px)');
    function sizeSeats() {
        root.style.removeProperty('--row');
        root.style.removeProperty('--head');
        if (!desktop.matches) return;
        const seat = seats.querySelector('ul').clientWidth / cols;
        const row = Math.round(seat * ROW_PER_SEAT);
        root.style.setProperty('--row', row + 'px');
        root.style.setProperty('--head', Math.round(row * HEAD_PER_ROW) + 'px');
    }

    function layout() {
        arrange();
        sizeSeats();
        fitHeight();
        fitInScreen();
        fitWords();
        align();
        fill();
    }

    // to begin with, all are closed, but for the section named in the
    // address (#...)
    const wanted = location.hash.slice(1);
    lists.forEach(list => {
        const named = [...list.seatFor.keys()].find(s => s.id && s.id === wanted);
        if (named) open(list, named, false);
        // (in a list of class="to-screen open-first", one is shown in the
        // screen from the start: the first, unless another is named)
        // (on a phone too, now that the open day shows in the screen there)
        else if (list.classList.contains('open-first')) {
            open(list, list.seatFor.keys().next().value, false);
        }
    });

    layout();
    // pages call this after changing what's open (e.g. a film's still on Spielzeiten)
    window.fskLayout = layout;
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    document.fonts.ready.then(layout);
    // (Safari can report the fonts ready before they have arrived)
    document.fonts.addEventListener('loadingdone', layout);
    // a still that loads inside an open section changes its height
    document.addEventListener('load', e => {
        if (e.target.tagName === 'IMG') layout();
    }, true);
})();
