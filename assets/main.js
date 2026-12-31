(() => {
	/* Header menu */
	const header = document.querySelector('.site-header');
	const button = document.querySelector('.menu-button');
	const nav = document.getElementById('site-nav');
	if (header && button && nav) {
		const items = [...nav.querySelectorAll('.nav-list > li')];
		const solid = () => header.classList.toggle('is-solid', window.scrollY > 24 || nav.classList.contains('is-open'));
		const setItem = (li, open) => {
			li.classList.toggle('is-open', open);
			const t = li.querySelector('.nav-toggle');
			if (t) t.setAttribute('aria-expanded', String(open));
		};
		const setNav = (open) => {
			nav.classList.toggle('is-open', open);
			button.setAttribute('aria-expanded', String(open));
			button.textContent = open ? 'Close' : 'Menu';
			solid();
		};
		solid();
		window.addEventListener('scroll', solid, { passive: true });
		button.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
		items.forEach((li) => {
			const toggle = li.querySelector('.nav-toggle');
			if (!toggle) return;
			toggle.addEventListener('click', () => {
				const open = !li.classList.contains('is-open');
				items.forEach((other) => setItem(other, false));
				setItem(li, open);
			});
		});
		document.addEventListener('click', (e) => {
			if (!e.target.closest('.site-header')) items.forEach((li) => setItem(li, false));
		});
		document.addEventListener('keydown', (e) => {
			if (e.key !== 'Escape') return;
			const open = items.find((li) => li.classList.contains('is-open'));
			if (open) { setItem(open, false); open.querySelector('.nav-toggle').focus(); }
			else if (nav.classList.contains('is-open')) { setNav(false); button.focus(); }
		});
	}

	/* Figures count up once, inside a width fixed first so nothing beside them moves */
	const count = (el) => {
		const end = Number(el.dataset.count);
		el.style.width = `${el.getBoundingClientRect().width}px`;
		const t0 = performance.now();
		const tick = (now) => {
			const p = Math.min((now - t0) / 1400, 1);
			el.textContent = Math.round(end * (1 - (1 - p) ** 4)).toLocaleString('en-US');
			if (p < 1) requestAnimationFrame(tick);
			else el.style.width = '';
		};
		requestAnimationFrame(tick);
	};

	/* Show each part once as it comes into view */
	const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const parts = document.querySelectorAll('[data-reveal]');
	const show = (el) => {
		el.classList.add('is-in');
		if (!calm) el.querySelectorAll('[data-count]').forEach(count);
	};
	if (!('IntersectionObserver' in window)) {
		parts.forEach((el) => el.classList.add('is-in'));
	} else {
		const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
			if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
			watch.unobserve(e.target);
			show(e.target);
		}), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
		parts.forEach((el) => watch.observe(el));
		window.addEventListener('beforeprint', () => parts.forEach((el) => el.classList.add('is-in')));
	}

	/* Brand page: click a colour to copy its code */
	document.querySelectorAll('[data-copy]').forEach((el) => el.addEventListener('click', async () => {
		const label = el.querySelector('.hex');
		try { await navigator.clipboard.writeText(el.dataset.copy); } catch { return; }
		label.textContent = 'Copied';
		setTimeout(() => { label.textContent = el.dataset.copy; }, 1400);
	}));
})();
