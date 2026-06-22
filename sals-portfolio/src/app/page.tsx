'use client';
//main page.tsx
import React, {
    useEffect,
    useRef,
    useState,
    useCallback,
    ReactNode,
    FormEvent,
} from 'react';
import Link from 'next/link';
import { WORKS, WorkItem } from './data';
import Image from 'next/image';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';
type FormStatus = 'idle' | 'sending' | 'sent' | 'error';

// ─────────────────────────────────────────────
// HOOK: Intersection Observer scroll reveal
// ─────────────────────────────────────────────
function useReveal(options: IntersectionObserverInit = {}): [React.RefObject<HTMLDivElement | null>, boolean] {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(el);
                }
            },
            { threshold: 0.08, ...options }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return [ref, visible];
}

// ─────────────────────────────────────────────
// HOOK: Active nav section tracker
// ─────────────────────────────────────────────
function useActiveSection(ids: string[]): string {
    const [active, setActive] = useState('');

    useEffect(() => {
        const observers = ids.map((id) => {
            const el = document.getElementById(id);
            if (!el) return null;
            const obs = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) setActive(id);
                },
                { rootMargin: '-40% 0px -55% 0px' }
            );
            obs.observe(el);
            return obs;
        });
        return () => observers.forEach((o) => o?.disconnect());
    }, []);

    return active;
}

// ─────────────────────────────────────────────
// HOOK: Vimeo facade
// ─────────────────────────────────────────────
function useVimeoFacade(): [boolean, () => void] {
    const [loaded, setLoaded] = useState(false);
    const activate = useCallback(() => setLoaded(true), []);
    return [loaded, activate];
}

// ─────────────────────────────────────────────
// COMPONENT: Reveal wrapper
// ─────────────────────────────────────────────
interface RevealProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    direction?: Direction;
}

function Reveal({ children, className = '', delay = 0, direction = 'up' }: RevealProps) {
    const [ref, visible] = useReveal();

    const translateMap: Record<Direction, string> = {
        up:    'translateY(28px)',
        down:  'translateY(-28px)',
        left:  'translateX(28px)',
        right: 'translateX(-28px)',
        none:  'none',
    };

    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'none' : translateMap[direction],
                transition: `opacity 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 0.65s cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
                willChange: 'opacity, transform',
            }}
        >
            {children}
        </div>
    );
}

const contentTypes = Array.from(new Set(WORKS.map(item => item.contentType.toUpperCase())));

// ─────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────
export default function PortfolioPage() {
    const active                          = useActiveSection(['work', 'about', 'contact']);
    const [heroLoaded, activateHero]      = useVimeoFacade();
    const [navScrolled, setNavScrolled]   = useState(false);
    const [menuOpen, setMenuOpen]         = useState(false);
    const [formStatus, setFormStatus]     = useState<FormStatus>('idle');
    const [currentYear, setCurrentYear]   = useState('2026');

    const [activeFilter, setActiveFilter] = useState('ALL');
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setNavScrolled(window.scrollY > 60);
        window.addEventListener('scroll', onScroll, { passive: true });
        setCurrentYear(new Date().getFullYear().toString());
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const t = setTimeout(() => activateHero(), 800);
        return () => clearTimeout(t);
    }, [activateHero]);

    // Secure Form Submission Engine
    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setFormStatus('sending');
        const data = new FormData(e.currentTarget);

        try {
            const res = await fetch('https://formspree.io/f/xaqzgjpa', {
                method: 'POST',
                body: data,
                headers: { Accept: 'application/json' },
            });
            setFormStatus(res.ok ? 'sent' : 'error');
        } catch {
            setFormStatus('error');
        }
    }

    const navLinks = [
        { href: '#work',    label: 'Work'    },
        { href: '#about',   label: 'About'   },
        { href: '#contact', label: 'Contact' },
    ];

    const filters = ['ALL', 'SHORTS', 'LONGS'];

    const filteredWorks = activeFilter === 'ALL'
        ? WORKS
        : WORKS.filter(item =>
            item.category.toUpperCase().includes(activeFilter) ||
            item.contentType.toUpperCase() === activeFilter
        );

    const isContentTypeFilterActive = contentTypes.includes(activeFilter);

    return (
        <main className="relative min-h-screen bg-black overflow-x-hidden">

            <style>{`
                *, *::before, *::after { box-sizing: border-box; }
                :root { --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1); }
                html { scroll-behavior: smooth; }
                ::-webkit-scrollbar       { width: 3px; }
                ::-webkit-scrollbar-track { background: #000; }
                ::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 2px; }

                @keyframes fadeSlideUp {
                    from { opacity: 0; transform: translateY(50px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
                @keyframes scaleUp { from { transform: scale(1.08); } to { transform: scale(1); } }
                @keyframes scrollBounce {
                    0%, 100% { transform: translateX(-50%) translateY(0); }
                    50%      { transform: translateX(-50%) translateY(8px); }
                }
                @keyframes marqueeTick {
                    from { transform: translateX(0); }
                    to   { transform: translateX(-50%); }
                }

                .hero-h1  { animation: fadeSlideUp 1s var(--ease-out-expo) 0.3s  both; }
                .hero-h2  { animation: fadeSlideUp 1s var(--ease-out-expo) 0.55s both; }
                .hero-cta { animation: fadeSlideUp 1s var(--ease-out-expo) 0.75s both; }
                .hero-scroll-indicator {
                    animation: fadeIn 1s ease 1.2s both,
                               scrollBounce 2s ease-in-out 2.2s infinite;
                }
                .hero-overlay       { animation: fadeIn  1.5s ease 0s both; }
                .hero-video-wrapper { animation: scaleUp 2s var(--ease-out-expo) 0s both; }

                .work-card { position: relative; overflow: hidden; cursor: pointer; }
                .work-card img {
                    transition: transform 0.8s var(--ease-out-expo), filter 0.5s ease;
                    will-change: transform;
                }
                .work-card:hover img {
                    transform: scale(1.04);
                    filter: grayscale(0%) brightness(0.85);
                }
                
                .work-card .card-info {
                    position: absolute; bottom: 0; left: 0; right: 0;
                    padding: 1.5rem 2rem;
                    background: linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 100%);
                    transition: opacity 0.35s ease, transform 0.35s var(--ease-out-expo);
                    opacity: 1;
                    transform: translateY(0);
                }
                .work-card .card-line {
                    position: absolute; bottom: 0; left: 0;
                    height: 2px; width: 100%;
                    background: white;
                    transform-origin: left;
                    transition: transform 0.45s var(--ease-out-expo);
                    transform: scaleX(1);
                }

                @media (hover: hover) and (pointer: fine) {
                    .work-card .card-info {
                        opacity: 0;
                        transform: translateY(6px);
                    }
                    .work-card:hover .card-info {
                        opacity: 1;
                        transform: translateY(0);
                    }
                    .work-card .card-line {
                        transform: scaleX(0);
                    }
                    .work-card:hover .card-line {
                        transform: scaleX(1);
                    }
                }

                .work-card .card-fallback {
                    position: absolute; inset: 0;
                    display: flex; align-items: center; justify-content: center;
                    background: linear-gradient(135deg, #1c1c1c 0%, #0a0a0a 100%);
                    color: #3f3f46;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 0.25em;
                    text-transform: uppercase;
                    text-align: center;
                    padding: 1rem;
                }

                .nav-link { position: relative; padding-bottom: 2px; }
                .nav-link::after {
                    content: '';
                    position: absolute; bottom: 0; left: 0;
                    width: 100%; height: 1px;
                    background: white;
                    transform: scaleX(0);
                    transform-origin: right;
                    transition: transform 0.3s var(--ease-out-expo);
                }
                .nav-link:hover::after,
                .nav-link.active::after { transform: scaleX(1); transform-origin: left; }
                .nav-link.active { color: white; }

                .about-img-wrap { position: relative; overflow: hidden; }
                .about-img-wrap::after {
                    content: '';
                    position: absolute; inset: 0;
                    background: black;
                    transform: translateY(0);
                    transition: transform 1.1s var(--ease-out-expo);
                }
                .about-img-wrap.revealed::after { transform: translateY(100%); }

                .form-input {
                    background: #1a1a1a;
                    border: 1px solid #2a2a2a;
                    transition: border-color 0.25s ease;
                }
                .form-input:focus { border-color: #71717a; outline: none; }

                .marquee-inner {
                    display: flex;
                    width: max-content;
                    animation: marqueeTick 28s linear infinite;
                }

                @media (prefers-reduced-motion: reduce) {
                    .marquee-inner { animation: none; }
                    .hero-h1, .hero-h2, .hero-cta { animation: none; opacity: 1; transform: none; }
                }
            `}</style>

            {/* ── NAV ──────────────────────────────────── */}
            <nav
                className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-5 md:px-12 md:py-6 transition-all duration-500"
                style={{
                    background: navScrolled
                        ? 'rgba(0,0,0,0.92)'
                        : 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)',
                    backdropFilter: navScrolled ? 'blur(12px)' : 'none',
                    borderBottom:   navScrolled ? '1px solid rgba(255,255,255,0.04)' : 'none',
                }}
            >
                <div className="header-logo relative h-12 w-40">
                    <Image
                        src="/assets/Sal's%20Logo.png"
                        alt="Sal Video Editor Logo"
                        fill
                        sizes="160px"
                        priority
                        className="object-contain object-left opacity-80 hover:opacity-100 transition-opacity"
                    />
                </div>

                <ul className="hidden md:flex space-x-10 text-white text-xs font-bold tracking-[0.2em] uppercase">
                    {navLinks.map(({ href, label }) => (
                        <li key={href}>
                            <a
                                href={href}
                                className={`nav-link text-zinc-400 hover:text-white transition-colors duration-300${active === href.slice(1) ? ' active text-white' : ''}`}
                            >
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>

                <button
                    className="md:hidden flex flex-col gap-1.5 w-7 items-end"
                    onClick={() => setMenuOpen((v) => !v)}
                    aria-label="Toggle menu"
                >
                    <span className="block h-px bg-white transition-all duration-300" style={{ width: '100%',  transform: menuOpen ? 'translateY(5px) rotate(45deg)'   : undefined }} />
                    <span className="block h-px bg-white transition-all duration-300" style={{ width: '70%',   opacity:   menuOpen ? 0 : 1 }} />
                    <span className="block h-px bg-white transition-all duration-300" style={{ width: menuOpen ? '100%' : '50%', transform: menuOpen ? 'translateY(-9px) rotate(-45deg)' : undefined }} />
                </button>
            </nav>

            {/* Mobile overlay menu */}
            <div
                className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black transition-all duration-500 md:hidden"
                style={{ opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? 'auto' : 'none' }}
            >
                <ul className="flex flex-col items-center gap-10 text-white text-3xl font-black tracking-[0.2em] uppercase">
                    {navLinks.map(({ href, label }) => (
                        <li key={href}>
                            <a href={href} onClick={() => setMenuOpen(false)}
                               className="hover:text-zinc-400 transition-colors duration-300">
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>

            {/* ── HERO ─────────────────────────────────── */}
            <section id="hero-section" className="relative w-full h-screen overflow-hidden bg-zinc-900">

                {heroLoaded && (
                    <div className="absolute inset-0 hidden md:block pointer-events-none hero-video-wrapper">
                        <video autoPlay muted loop playsInline className="w-full h-full object-cover">
                            <source src="/assets/Sal's%20video%20hero%20hd_16_9.mp4" type="video/mp4" />
                        </video>
                    </div>
                )}

                {!heroLoaded && (
                    <button
                        onClick={activateHero}
                        className="absolute inset-0 w-full h-full z-10 bg-transparent border-0"
                        aria-label="Play showreel"
                    />
                )}

                {heroLoaded && (
                    <div className="absolute inset-0 block md:hidden pointer-events-none">
                        <video autoPlay muted loop playsInline className="w-full h-full object-cover">
                            <source src="/assets/Sal's%20video%20hero%20hd_9_16.mp4" type="video/mp4" />
                        </video>
                    </div>
                )}

                <div className="absolute inset-0 bg-black/50 z-10 hero-overlay" />

                <div className="absolute bottom-10 left-1/2 z-20 flex flex-col items-center gap-2 hero-scroll-indicator">
                    <span className="text-zinc-100 text-[10px] font-bold tracking-[0.3em] uppercase">Scroll</span>
                    <svg className="w-4 h-4 text-zinc-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </div>
            </section>

            {/* ── SELECTED WORKS ── */}
            <section id="work" className="w-full bg-[#161616] text-white pt-12 pb-0 px-0">
                <div className="flex w-full justify-center items-center gap-6 mb-12 text-[14px] font-black tracking-[0.25em] uppercase relative">
                    {filters.map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`transition-colors duration-300 cursor-pointer ${
                                activeFilter === filter ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                            {filter}
                        </button>
                    ))}

                    <div className="relative flex items-center">
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className={`transition-colors duration-300 cursor-pointer flex items-center gap-2 ${
                                isContentTypeFilterActive ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                            aria-label="Filter by content type"
                            title="Filter by Content Type"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                        </button>

                        {dropdownOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                                <div className="absolute top-full mt-4 right-0 w-48 bg-zinc-900 border border-zinc-800 shadow-2xl z-50 flex flex-col rounded-sm overflow-hidden">
                                    {contentTypes.map(type => (
                                        <button
                                            key={type}
                                            onClick={() => {
                                                setActiveFilter(type);
                                                setDropdownOpen(false);
                                            }}
                                            className={`px-4 py-3 text-left text-[11px] font-bold tracking-widest uppercase transition-colors ${
                                                activeFilter === type
                                                    ? 'bg-zinc-800 text-white'
                                                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                                            }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="w-full px-0 md:px-24 lg:px-44 xl:px-64 pb-16 md:pb-24 grid grid-cols-1 md:grid-cols-2 gap-5">
                    {filteredWorks.map((item, i) => (
                        <Reveal key={item.id} direction="none" delay={i * 30}>
                            <WorkCard item={item} />
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* ── ABOUT ────────────────────────────────── */}
            {/* ── ABOUT ────────────────────────────────── */}
            <section id="about" className="w-full bg-[#111] text-white px-6 py-24 md:px-12 md:py-32">
                <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-16 lg:gap-28 items-start">
                    <AboutImage />
                    <div className="flex flex-col gap-8">
                        <Reveal direction="right">
                            <span className="text-zinc-600 text-xs font-bold tracking-[0.35em] uppercase">About</span>
                        </Reveal>
                        <Reveal direction="right" delay={80}>
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-none">
                                Sal
                            </h2>
                        </Reveal>
                        <Reveal direction="right" delay={160}>
                            <div className="flex flex-col gap-5 text-zinc-400 text-sm md:text-base font-light leading-loose">
                                <p>
                                    Lebanon-based Video Editor and Motion Designer focused on transforming raw content into clean, high-retention visual stories. My work spans a wide range of formats, moving fluidly between fast-paced digital entertainment, professional talking-head content, educational explainer videos, and commercial brand promotions.
                                </p>
                                <p>
                                    I handle the entire post-production pipeline from the ground up. Whether that means sifting through hours of raw live streams to extract the best short-form clips, or building heavy, hyper-dense long-form timelines starting with nothing but a raw voiceover track, I ensure every project is well structured. My focus is on sharp pacing, smooth transitions, custom graphics, and precise sound design to keep viewers fully engaged.
                                </p>
                                <p>
                                    From professional S-Log color grading to clean interface designs and batch short-form production, I treat video editing as an end-to-end craft. If you are looking to scale your content output, launch a clean digital campaign, or streamline your post-production workflow, let&apos;s connect and build it.
                                </p>
                            </div>
                        </Reveal>
                        <Reveal direction="right" delay={240}>
                            <div className="flex flex-wrap gap-3 mt-2">
                                {[
                                    {
                                        name: 'Premiere Pro',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="2" />
                                                <text x="4.5" y="15.5" fill="currentColor" fontSize="11" fontWeight="900" fontFamily="system-ui, sans-serif" letterSpacing="-0.05em">Pr</text>
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'After Effects',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="2" />
                                                <text x="4" y="15.5" fill="currentColor" fontSize="11" fontWeight="900" fontFamily="system-ui, sans-serif" letterSpacing="-0.05em">Ae</text>
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'Photoshop',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="2" />
                                                <text x="4.5" y="15.5" fill="currentColor" fontSize="11" fontWeight="900" fontFamily="system-ui, sans-serif" letterSpacing="-0.05em">Ps</text>
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'CapCut',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="6" cy="6" r="3" />
                                                <circle cx="6" cy="18" r="3" />
                                                <line x1="20" y1="4" x2="8.12" y2="15.88" />
                                                <line x1="14.47" y1="14.48" x2="20" y2="20" />
                                                <line x1="8.12" y1="8.12" x2="12" y2="12" />
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'Filmora',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                                                <line x1="7" y1="2" x2="7" y2="22" />
                                                <line x1="17" y1="2" x2="17" y2="22" />
                                                <line x1="2" y1="12" x2="22" y2="12" />
                                                <line x1="2" y1="7" x2="7" y2="7" />
                                                <line x1="2" y1="17" x2="7" y2="17" />
                                                <line x1="17" y1="17" x2="22" y2="17" />
                                                <line x1="17" y1="7" x2="22" y2="7" />
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'Canva',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                                <text x="7.5" y="16.5" fill="currentColor" fontSize="12" fontWeight="900" fontFamily="system-ui, sans-serif">C</text>
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: '3D Scenes',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="2" fill="currentColor" />
                                                <path d="M12 3v3m0 12v3M3 12h3m12 0h3" />
                                                <path d="M5 5l1.5 1.5m11 11l1.5 1.5m0-14L17.5 6.5M6.5 17.5L5 19" />
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'Color Grading',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <circle cx="12" cy="8" r="5" />
                                                <circle cx="8" cy="15" r="5" fill="currentColor" fillOpacity="0.1" />
                                                <circle cx="16" cy="15" r="5" />
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'Motion Graphics',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M12 2L3 11l9 9 9-9-9-9z" />
                                                <path d="M12 7l5 4-5 4-5-4 5-4z" fill="currentColor" fillOpacity="0.3" />
                                            </svg>
                                        ),
                                    },
                                    {
                                        name: 'AI-Integration',
                                        icon: (
                                            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
                                            </svg>
                                        ),
                                    }
                                ].map((tag) => (
                                    <span
                                        key={tag.name}
                                        className="flex items-center gap-2 px-3 py-1.5 border border-zinc-800 text-zinc-500 text-[10px] font-bold tracking-[0.2em] uppercase hover:text-white hover:border-zinc-400 transition-colors duration-300"
                                    >
                            {tag.icon}
                                        {tag.name}
                        </span>
                                ))}
                            </div>
                        </Reveal>
                        <Reveal direction="right" delay={300}>
                            <a href="#contact"
                               className="mt-2 inline-block px-8 py-4 bg-transparent border border-zinc-700 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-white hover:text-black hover:border-white transition-colors duration-300">
                                Work With Me
                            </a>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* ── CONTACT ──────────────────────────────── */}
            <section id="contact" className="w-full bg-[#0a0a0a] text-white px-6 py-24 md:px-12 md:py-32">
                <div className="w-full max-w-3xl mx-auto">
                    <Reveal>
                        <span className="text-zinc-600 text-xs font-bold tracking-[0.35em] uppercase">Contact</span>
                    </Reveal>
                    <Reveal delay={60}>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-none mt-3 mb-12">
                            Let&apos;s build<br />something.
                        </h2>
                    </Reveal>
                    <Reveal delay={120}>
                        {formStatus === 'sent' ? (
                            <div className="py-20 text-center">
                                <p className="text-white text-lg font-black uppercase tracking-widest mb-2">Message received.</p>
                                <p className="text-zinc-500 text-sm">I&apos;ll get back to you as soon as possible.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                                <input type="text" name="_gotcha" style={{ display: 'none' }} />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input type="text"  name="name"  placeholder="NAME"  required
                                           className="form-input w-full px-4 py-4 text-xs font-bold tracking-widest text-white placeholder-zinc-600 uppercase" />
                                    <input type="email" name="email" placeholder="EMAIL" required
                                           className="form-input w-full px-4 py-4 text-xs font-bold tracking-widest text-white placeholder-zinc-600 uppercase" />
                                </div>
                                <input type="text" name="project" placeholder="PROJECT TYPE (OPTIONAL)"
                                       className="form-input w-full px-4 py-4 text-xs font-bold tracking-widest text-white placeholder-zinc-600 uppercase" />
                                <textarea name="message" rows={6} placeholder="YOUR MESSAGE" required
                                          className="form-input w-full px-4 py-4 text-xs font-bold tracking-widest text-white placeholder-zinc-600 resize-none uppercase" />
                                {formStatus === 'error' && (
                                    <p className="text-red-400 text-xs tracking-wide">
                                        Something went wrong. Try emailing directly instead.
                                    </p>
                                )}
                                <div className="flex justify-between items-center mt-2">
                                    <a href="mailto:salahawji2@gmail.com"
                                       className="text-zinc-600 text-xs font-bold tracking-widest uppercase hover:text-white transition-colors duration-300">
                                        salahawji2@gmail.com
                                    </a>
                                    <button type="submit" disabled={formStatus === 'sending'}
                                            className="text-xs font-black tracking-widest uppercase text-white hover:text-zinc-400 transition-colors duration-300 disabled:opacity-40">
                                        {formStatus === 'sending' ? 'SENDING...' : 'SEND →'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </Reveal>
                </div>
            </section>

            {/* ── FOOTER ───────────────────────────────── */}
            <footer className="w-full bg-black border-t border-zinc-900 px-6 py-12 md:px-12">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                    <div className="flex flex-col gap-1">
                        <div className="footer-logo relative h-10 w-36">
                            <Image
                                src="/assets/Sal's%20Logo.png"
                                alt="Sal Video Editor Logo"
                                fill
                                sizes="144px"
                                className="object-contain object-left"
                            />
                        </div>
                        <span className="text-zinc-600 text-[10px] font-bold tracking-[0.2em] uppercase">
                            © {currentYear} Sal. All rights reserved.
                        </span>
                    </div>
                    <a href="mailto:salahawji2@gmail.com"
                       className="text-zinc-500 text-xs font-bold tracking-widest uppercase hover:text-white transition-colors duration-300">
                        salahawji2@gmail.com
                    </a>
                    <div className="flex gap-8">
                        {[
                            { label: 'Discord',   href: 'https://discordapp.com/users/439531314161385482' },
                            { label: 'Instagram', href: 'https://www.instagram.com/salahawji/' },
                            { label: 'LinkedIn',  href: 'https://www.linkedin.com/in/salah-awji-290523217' },
                        ].map(({ label, href }) => (
                            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                               className="text-zinc-600 text-xs font-bold tracking-[0.2em] uppercase hover:text-white transition-colors duration-300">
                                {label}
                            </a>
                        ))}
                    </div>
                </div>
            </footer>

        </main>
    );
}

// ─────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────
function WorkCard({ item }: { item: WorkItem }) {
    const [imgError, setImgError] = useState(false);
    const [imgLoaded, setImgLoaded] = useState(false);

    return (
        <Link href={`/work/${item.id}`} className="block w-full">
            <div className="work-card aspect-video w-full bg-zinc-950">
                {!imgError ? (
                    <>
                        {!imgLoaded && <div className="absolute inset-0 bg-zinc-900 animate-pulse" />}
                        <Image
                            src={item.thumb}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            loading="lazy"
                            className="object-cover"
                            onLoad={() => setImgLoaded(true)}
                            onError={() => setImgError(true)}
                        />
                    </>
                ) : (
                    <div className="card-fallback">{item.title}</div>
                )}
                <div className="card-info flex flex-col justify-end pointer-events-none">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 uppercase mb-1.5">
                        {item.contentType} • {item.category} — {item.year}
                    </span>
                    <h4 className="text-base font-black tracking-wide uppercase text-white">{item.title}</h4>
                </div>
                <div className="card-line" />
            </div>
        </Link>
    );
}
function AboutImage() {
    const [ref, visible] = useReveal();
    const [imgError, setImgError] = useState(false);
    const [imgLoaded, setImgLoaded] = useState(false);

    return (
        <div
            ref={ref}
            className={`about-img-wrap aspect-[4/5] w-full max-w-md mx-auto bg-zinc-800 shadow-2xl ${visible ? 'revealed' : ''}`}
        >
            {!imgError ? (
                <>
                    {!imgLoaded && <div className="absolute inset-0 bg-zinc-900 animate-pulse" />}
                    <Image
                        src="/assets/Sal_pfp.png"
                        alt="Sal"
                        fill
                        sizes="(max-width: 1024px) 100vw, 400px"
                        loading="lazy"
                        className="object-cover opacity-90 transition-all duration-700 ease-in-out md:grayscale hover:md:grayscale-0 hover:opacity-100"
                        onLoad={() => setImgLoaded(true)}
                        onError={() => setImgError(true)}
                    />
                </>
            ) : (
                <div className="card-fallback w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-600 font-bold tracking-widest">
                    SAL
                </div>
            )}
        </div>
    );
}