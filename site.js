document.addEventListener("DOMContentLoaded", () => {
    initStickyHeader();
    initScrollReveal();
    initTimelineAccordions();
    initProjectFilters();
    initProjectModal();
    initSkillFilters();
    initCopyEmail();
});

function initScrollReveal() {
    const targets = Array.from(document.querySelectorAll("[data-reveal]"));
    if (targets.length === 0) return;

    const prefersReduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
        return;
    }

    document.documentElement.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-revealed");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            rootMargin: "0px 0px -24px 0px",
            threshold: 0.02,
        }
    );

    targets.forEach((target) => observer.observe(target));
}

function initTimelineAccordions() {
    const groups = Array.from(document.querySelectorAll("[data-accordion-group]"));
    if (groups.length === 0) return;

    document.documentElement.classList.add("accordion-ready");

    groups.forEach((group) => {
        const triggers = Array.from(group.querySelectorAll("[data-accordion-trigger]"));

        function setItemState(trigger, open) {
            const panelId = trigger.getAttribute("aria-controls");
            const panel = panelId ? document.getElementById(panelId) : null;
            const label = trigger.querySelector(".timeline-expand-label");

            trigger.setAttribute("aria-expanded", String(open));
            if (label) {
                label.textContent = open
                    ? trigger.dataset.labelOpen || "Hide earlier"
                    : trigger.dataset.labelClosed || "Show earlier";
            }

            if (panel) {
                panel.classList.toggle("is-open", open);
                panel.setAttribute("aria-hidden", String(!open));
                panel.inert = !open;
            }
        }

        triggers.forEach((trigger) => setItemState(trigger, false));

        triggers.forEach((trigger) => {
            trigger.addEventListener("click", () => {
                const isOpen = trigger.getAttribute("aria-expanded") === "true";
                const nextOpen = !isOpen;

                triggers.forEach((other) => {
                    if (other !== trigger) {
                        setItemState(other, false);
                    }
                });

                setItemState(trigger, nextOpen);
            });
        });
    });
}

function initStickyHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;

    function updateScrolledState() {
        header.classList.toggle("is-scrolled", window.scrollY > 40);
    }

    updateScrolledState();
    window.addEventListener("scroll", updateScrolledState, { passive: true });
}

function initProjectFilters() {
    const buttons = Array.from(document.querySelectorAll("[data-project-filter]"));
    const cards = Array.from(document.querySelectorAll("[data-filter-grid] [data-project-category]"));
    if (buttons.length === 0 || cards.length === 0) return;

    const countEl = document.querySelector("[data-filter-count]");

    function applyFilter(category) {
        let visible = 0;
        cards.forEach((card) => {
            const match = category === "all" || card.getAttribute("data-project-category") === category;
            card.hidden = !match;
            if (match) visible += 1;
        });

        buttons.forEach((btn) => {
            btn.setAttribute("aria-pressed", String(btn.getAttribute("data-project-filter") === category));
        });

        if (countEl) {
            countEl.textContent = `Showing ${visible} of ${cards.length} ${cards.length === 1 ? "project" : "projects"}`;
        }
    }

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            applyFilter(btn.getAttribute("data-project-filter") || "all");
        });
    });
}

function initProjectModal() {
    const modal = document.getElementById("project-modal");
    const triggers = Array.from(document.querySelectorAll("[data-open-project]"));
    if (!modal || triggers.length === 0) return;

    const projectDetails = {
        csiss: {
            title: "Cold Storage Inventory & Supply System (CSISS)",
            desc: "Cold-chain inventory, supply management, and IoT temperature monitoring system built for BITU3923 Workshop 2 at UTeM.",
            github: "https://github.com/nadzmialias/Cold-Storage-Inventory-Supply-System",
            live: "",
            features: [
                "Batch-level Stock In and Stock Out tracking with low-stock and expiry warnings.",
                "Live ESP32 DS18B20 freezer temperature monitoring with configurable min and max limits.",
                "Inventory Summary and stock movement report generation in PDF or CSV format.",
                "Invite-only staff and administrator authentication backed by Supabase."
            ],
            screens: [
                { src: "images/csiss-stock.jpg", short: "Stock", label: "Stock Management: active batches, low stock, and Stock In/Out actions" },
                { src: "images/csiss-temp.jpg", short: "Temp", label: "Temperature Monitoring: live Freezer Room A ESP32 reading and limits" },
                { src: "images/csiss-reports.jpg", short: "Reports", label: "Reports: Inventory Summary with PDF and CSV export history" },
                { src: "images/csiss-signin.png", short: "Sign In", label: "Sign In: invite-only staff and administrator authentication" }
            ]
        },
        workshop1: {
            title: "Sparepart Inventory Management System",
            desc: "Visual Studio C++ console application built for mobile phone repair shops to track electronics spare parts and stock levels.",
            github: "https://github.com/nadzmialias/DEGREE-PROJECT-WORKSHOP-1",
            live: "",
            features: [
                "Login prompt securing administrative spare-part operations.",
                "Admin menu supporting Add, Restock, View All, Update, Discontinue, Reactivate, and Search.",
                "Modeled on real spare-part tracking workflows from mobile phone technician work."
            ],
            screens: [
                { src: "images/workshop1-login.png", short: "Login", label: "Spareparts Inventory Management System console login menu" },
                { src: "images/workshop1-admin.png", short: "Admin Menu", label: "Inventory Management Admin console menu options" }
            ]
        },
        ftmk: {
            title: "FTMK Lost & Found",
            desc: "Web application for FTMK, UTeM students to report lost or found belongings, search listings, and track found items by reference code.",
            github: "https://github.com/nadzmialias/FTMK-Lost-and-Found",
            live: "https://ftmk-lost-and-found.vercel.app",
            features: [
                "Public lost and found reporting with no student account signup required.",
                "Searchable item listings with category, status, and keyword filters.",
                "Reference-code tracking and Supabase-authenticated administrator return verification."
            ],
            screens: [
                { src: "images/ftmk-lost-and-found.jpg", short: "Homepage", label: "FTMK Lost & Found homepage with quick report actions and search bar" }
            ]
        }
    };

    const titleEl = modal.querySelector("[data-modal-title]");
    const imgEl = modal.querySelector("[data-modal-img]");
    const counterEl = modal.querySelector("[data-modal-counter]");
    const pillsEl = modal.querySelector("[data-modal-pills]");
    const descEl = modal.querySelector("[data-modal-desc]");
    const featuresEl = modal.querySelector("[data-modal-features]");
    const linksEl = modal.querySelector("[data-modal-links]");
    const prevBtn = modal.querySelector("[data-modal-prev]");
    const nextBtn = modal.querySelector("[data-modal-next]");
    const closeBtn = modal.querySelector("[data-modal-close]");

    let activeProject = null;
    let currentIndex = 0;

    function renderSlide(index) {
        if (!activeProject) return;
        const screens = activeProject.screens;
        currentIndex = (index + screens.length) % screens.length;
        const screen = screens[currentIndex];

        if (imgEl) {
            imgEl.src = screen.src;
            imgEl.alt = screen.label;
        }
        if (counterEl) {
            counterEl.textContent = `${currentIndex + 1} / ${screens.length} \u00b7 ${screen.short}`;
        }
        if (prevBtn) prevBtn.hidden = screens.length <= 1;
        if (nextBtn) nextBtn.hidden = screens.length <= 1;

        if (pillsEl) {
            Array.from(pillsEl.children).forEach((pill, i) => {
                if (i === currentIndex) pill.setAttribute("aria-current", "true");
                else pill.removeAttribute("aria-current");
            });
        }
    }

    function openProject(projectId) {
        const data = projectDetails[projectId];
        if (!data) return;
        activeProject = data;

        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.desc;

        if (featuresEl) {
            featuresEl.replaceChildren();
            data.features.forEach((feat) => {
                const li = document.createElement("li");
                li.textContent = feat;
                featuresEl.append(li);
            });
        }

        if (pillsEl) {
            pillsEl.replaceChildren();
            if (data.screens.length > 1) {
                data.screens.forEach((screen, idx) => {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "modal-pill";
                    btn.textContent = screen.short;
                    btn.addEventListener("click", () => renderSlide(idx));
                    pillsEl.append(btn);
                });
            }
        }

        if (linksEl) {
            linksEl.replaceChildren();
            const gh = document.createElement("a");
            gh.href = data.github;
            gh.className = "button button-primary";
            gh.target = "_blank";
            gh.rel = "noopener noreferrer";
            gh.textContent = "View on GitHub";
            linksEl.append(gh);

            if (data.live) {
                const live = document.createElement("a");
                live.href = data.live;
                live.className = "button button-secondary";
                live.target = "_blank";
                live.rel = "noopener noreferrer";
                live.textContent = "Live Site";
                linksEl.append(live);
            }
        }

        renderSlide(0);
        if (typeof modal.showModal === "function" && !modal.open) {
            modal.showModal();
        }
    }

    triggers.forEach((trigger) => {
        trigger.addEventListener("click", () => {
            openProject(trigger.getAttribute("data-open-project"));
        });
    });

    if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(currentIndex + 1));
    if (closeBtn) closeBtn.addEventListener("click", () => modal.close());

    modal.addEventListener("click", (event) => {
        if (event.target === modal) modal.close();
    });

    modal.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            renderSlide(currentIndex - 1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            renderSlide(currentIndex + 1);
        }
    });
}

function initSkillFilters() {
    const buttons = Array.from(document.querySelectorAll("[data-skill-filter]"));
    const cards = Array.from(document.querySelectorAll("[data-skill-grid] [data-skill-cat]"));
    if (buttons.length === 0 || cards.length === 0) return;

    const countEl = document.querySelector("[data-skill-count]");

    function applyFilter(category) {
        let visible = 0;
        cards.forEach((card) => {
            const match = category === "all" || card.getAttribute("data-skill-cat") === category;
            card.hidden = !match;
            if (match) visible += 1;
        });

        buttons.forEach((btn) => {
            btn.setAttribute("aria-pressed", String(btn.getAttribute("data-skill-filter") === category));
        });

        if (countEl) {
            countEl.textContent = `Showing ${visible} of ${cards.length} skills`;
        }
    }

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            applyFilter(btn.getAttribute("data-skill-filter") || "all");
        });
    });
}

function initCopyEmail() {
    const buttons = Array.from(document.querySelectorAll("[data-copy-email]"));
    if (buttons.length === 0) return;

    buttons.forEach((button) => {
        const email = button.getAttribute("data-copy-email");
        if (!email) return;

        const label = button.querySelector("[data-copy-label]");
        const container = button.closest(".contact-summary");
        const status = container ? container.querySelector("[data-copy-status]") : null;
        let resetTimer = null;

        function showResult(text, announcement) {
            if (label) label.textContent = text;
            if (status) status.textContent = announcement;
            if (resetTimer) clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                if (label) label.textContent = "Copy Email";
            }, 2200);
        }

        button.addEventListener("click", () => {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
                navigator.clipboard
                    .writeText(email)
                    .then(() => showResult("Copied", `Copied ${email} to clipboard.`))
                    .catch(() => showResult(email, `Email address: ${email}`));
            } else {
                showResult(email, `Email address: ${email}`);
            }
        });
    });
}
