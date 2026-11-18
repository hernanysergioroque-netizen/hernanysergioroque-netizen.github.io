(() => {
    const config = window.HAGIOS_CONFIG || {};
    const menuToggle = document.querySelector('#menuToggle');
    const navLinks = document.querySelector('#navLinks');

    function closeMenu() {
        if (!menuToggle || !navLinks) return;
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu');
        menuToggle.textContent = '☰';
    }

    if (menuToggle && navLinks) {
        menuToggle.setAttribute('aria-expanded', 'false');

        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
            menuToggle.textContent = isOpen ? '✕' : '☰';
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('click', event => {
            if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
                closeMenu();
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 900) closeMenu();
        });
    }

    const whatsapp = String(config.whatsapp || '').replace(/\D/g, '');
    const email = String(config.email || '').trim();
    const contactLinks = document.querySelectorAll('[data-contact-link], .mockup-contact-link');
    const whatsappText = document.querySelector('[data-whatsapp-text]');

    if (whatsapp) {
        const message = encodeURIComponent(
            'Olá, HAGIOS Lab! Gostaria de saber mais sobre os vossos serviços.'
        );
        const url = `https://wa.me/${whatsapp}?text=${message}`;

        contactLinks.forEach(link => {
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        });

        if (whatsappText) {
            whatsappText.href = url;
            whatsappText.target = '_blank';
            whatsappText.rel = 'noopener noreferrer';
        }
    } else {
        contactLinks.forEach(link => {
            link.href = '#contacto';
            link.removeAttribute('target');
            link.removeAttribute('rel');
        });

        if (whatsappText) {
            whatsappText.href = '#contacto';
        }
    }

    if (email) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
            link.href = `mailto:${email}`;
        });
    }

    const projectSection = document.querySelector('#projetos');
    const projectContent = projectSection?.querySelector('.project-content');

    function escapeHTML(value = '') {
        return String(value).replace(/[&<>'"]/g, character => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[character]));
    }

    function safeURL(value) {
        try {
            const url = new URL(value);
            return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
        } catch {
            return '';
        }
    }

    async function renderPublicProjects() {
        if (!projectSection || !projectContent) return;

        const placeholder = projectContent.querySelector('.project-placeholder');
        const configured = config.supabaseUrl &&
            config.supabaseAnonKey &&
            !config.supabaseUrl.includes('COLOCA_AQUI') &&
            !config.supabaseAnonKey.includes('COLOCA_AQUI');

        projectSection.querySelector('.public-projects-list')?.remove();

        if (!configured || !window.supabase) return;

        try {
            const client = window.supabase.createClient(
                config.supabaseUrl,
                config.supabaseAnonKey
            );

            const { data: projects, error } = await client
                .from('projects')
                .select('id,name,description,category,image_url,project_url')
                .eq('is_published', true)
                .order('created_at', { ascending: false });

            if (error) throw error;

            if (!projects || projects.length === 0) {
                if (placeholder) placeholder.hidden = false;
                return;
            }

            if (placeholder) placeholder.hidden = true;

            const list = document.createElement('div');
            list.className = 'public-projects-list';

            projects.forEach(project => {
                const card = document.createElement('article');
                card.className = 'public-project-card';

                const imageURL = safeURL(project.image_url || '');
                const projectURL = safeURL(project.project_url || '');

                const image = imageURL
                    ? `<img src="${escapeHTML(imageURL)}" alt="${escapeHTML(project.name || 'Projeto HAGIOS Lab')}" loading="lazy">`
                    : '';

                const link = projectURL
                    ? `<a class="btn btn-primary" href="${escapeHTML(projectURL)}" target="_blank" rel="noopener noreferrer">Ver projeto</a>`
                    : '';

                card.innerHTML = `
                    ${image}
                    <div class="public-project-card-content">
                        <span class="section-label">${escapeHTML(project.category || 'PROJETO')}</span>
                        <h3>${escapeHTML(project.name || 'Projeto')}</h3>
                        <p>${escapeHTML(project.description || '')}</p>
                        ${link}
                    </div>
                `;

                list.appendChild(card);
            });

            projectContent.insertAdjacentElement('afterend', list);
        } catch (error) {
            console.error('Não foi possível carregar os projetos:', error);
        }
    }

    renderPublicProjects();
})();