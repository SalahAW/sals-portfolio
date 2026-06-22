'use client';
// [id]/page.tsx
import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { WORKS, getClientShorts, ClientShorts } from '../../data';

interface PageProps {
    params: Promise<{ id: string }>;
}

// ─────────────────────────────────────────────
// MODULE-LEVEL HELPERS & COMPONENTS
// Defined once at module scope (not recreated every render) so already-loaded
// videos don't flicker back to a skeleton when "Show More" triggers a re-render.
// ─────────────────────────────────────────────
function getShortEmbedSrc(urlOrId: string): string {
    if (!urlOrId) return '';
    if (urlOrId.includes('tiktok.com')) {
        const match = urlOrId.match(/\/video\/(\d+)/);
        return match ? `https://www.tiktok.com/player/v1/${match[1]}?controls=1&progress_bar=1` : urlOrId;
    }
    if (urlOrId.includes('instagram.com')) {
        return urlOrId;
    }
    return `https://www.youtube.com/embed/${urlOrId}?rel=0&modestbranding=1`;
}

// Explicitly captures Supabase Storage CDN links or direct file links
function isDirectVideo(urlOrId: string): boolean {
    if (!urlOrId) return false;
    return urlOrId.includes('supabase.co/storage') || urlOrId.endsWith('.mp4');
}

function MediaSkeleton() {
    return <div className="absolute inset-0 skeleton" />;
}

function MediaRenderer({ urlOrId, title }: { urlOrId: string; title: string }) {
    const [loaded, setLoaded] = useState(false);

    if (isDirectVideo(urlOrId)) {
        return (
            <>
                {!loaded && <MediaSkeleton />}
                <video
                    src={urlOrId}
                    controls
                    playsInline
                    preload="metadata"
                    onLoadedData={() => setLoaded(true)}
                    className={`absolute top-0 left-0 w-full h-full object-cover rounded-sm bg-zinc-950 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                />
            </>
        );
    }

    return (
        <>
            {!loaded && <MediaSkeleton />}
            <iframe
                src={getShortEmbedSrc(urlOrId)}
                className={`absolute top-0 left-0 w-full h-full border-0 bg-zinc-950 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
                title={title}
                onLoad={() => setLoaded(true)}
            />
        </>
    );
}

function PlaylistIframe({ src, title }: { src: string; title: string }) {
    const [loaded, setLoaded] = useState(false);
    return (
        <>
            {!loaded && <MediaSkeleton />}
            <iframe
                src={src}
                className={`absolute top-0 left-0 w-full h-full transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                title={title}
                onLoad={() => setLoaded(true)}
            />
        </>
    );
}

function ShortSkeletonBox({ maxWidthClass = 'max-w-[360px]' }: { maxWidthClass?: string }) {
    return (
        <div className={`aspect-[9/16] w-full ${maxWidthClass} mx-auto bg-zinc-950 border border-zinc-800/80 overflow-hidden relative rounded-sm`}>
            <MediaSkeleton />
        </div>
    );
}

function AvatarImage() {
    const [loaded, setLoaded] = useState(false);
    return (
        <div className="w-7 h-7 rounded-full overflow-hidden border border-zinc-700/60 bg-zinc-900 shrink-0 shadow-md relative">
            {!loaded && <MediaSkeleton />}
            <Image
                src="/assets/Sal.png"
                alt="Sal"
                fill
                sizes="28px"
                className="object-cover"
                onLoad={() => setLoaded(true)}
            />
        </div>
    );
}

function FlameIcon() {
    return (
        <svg
            className="w-3.5 h-3.5 text-orange-500 animate-flame"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.176 7.547 7.547 0 01-1.705-1.715.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133.998a5.27 5.27 0 01-.41-2.032.75.75 0 011.343-.454 3.752 3.752 0 003.117 1.582c.61.026.97.679.713 1.224a3.748 3.748 0 00.417-.146z"
            />
        </svg>
    );
}

export default function ProjectPage({ params }: PageProps) {
    const resolvedParams = use(params);
    const project = WORKS.find((w) => w.id === parseInt(resolvedParams.id));

    const [visibleLongs, setVisibleLongs] = useState(2);
    const [visibleShorts, setVisibleShorts] = useState(4);
    const [visibleSupabaseRemaining, setVisibleSupabaseRemaining] = useState(4);

    // ── Generic Supabase fetch: any client with `supabaseFolder` set ──
    const [clientShorts, setClientShorts] = useState<ClientShorts>({ highlighted: [], remaining: [] });
    const supabaseFolder = project?.supabaseFolder;
    const [isLoadingShorts, setIsLoadingShorts] = useState<boolean>(!!supabaseFolder);

    useEffect(() => {
        if (supabaseFolder) {
            setIsLoadingShorts(true);
            getClientShorts(supabaseFolder)
                .then(setClientShorts)
                .finally(() => setIsLoadingShorts(false));
        }
    }, [supabaseFolder]);

    if (!project) {
        notFound();
    }

    const supabaseHighlightedUrls = clientShorts.highlighted.map((v) => v.url);
    const supabaseRemainingUrls = clientShorts.remaining.map((v) => v.url);
    const displayedSupabaseRemaining = supabaseRemainingUrls.slice(0, visibleSupabaseRemaining);

    const hasPlaylist = !!project.longsPlaylist;
    const hasLongs = project.pinnedLong || (project.longs && project.longs.length > 0) || hasPlaylist;

    const highlightedShortsToRender = supabaseFolder ? supabaseHighlightedUrls : (project.highlightedShorts ?? []);
    const hasHighlightedShorts = highlightedShortsToRender.length > 0;
    const hasTraditionalShorts = project.pinnedShort || (project.shorts && project.shorts.length > 0);

    // While a Supabase-backed project is still fetching, the Shorts heading + skeletons
    // render immediately instead of the whole section being absent until data arrives.
    const hasShortsSection =
        hasTraditionalShorts ||
        hasHighlightedShorts ||
        supabaseRemainingUrls.length > 0 ||
        (!!supabaseFolder && isLoadingShorts);

    const displayedLongs = project.longs ? project.longs.slice(0, visibleLongs) : [];
    const displayedShorts = project.shorts ? project.shorts.slice(0, visibleShorts) : [];

    return (
        <main className="relative min-h-screen bg-[#161616] text-white overflow-x-hidden pt-32 pb-32">
            <style>{`
                @keyframes flameFlicker {
                    0%, 100% { transform: scale(1); opacity: 0.9; filter: drop-shadow(0 0 2px rgba(249,115,22,0.3)); }
                    50% { transform: scale(1.08) translateY(-0.5px); opacity: 1; filter: drop-shadow(0 0 8px rgba(249,115,22,0.6)); }
                }
                .animate-flame {
                    animation: flameFlicker 1.5s ease-in-out infinite;
                }
                .hype-badge {
                    background: linear-gradient(90deg, rgba(234,88,12,0.12) 0%, rgba(245,158,11,0.04) 50%, transparent 100%);
                }
                @keyframes shimmer {
                    0% { background-position: -468px 0; }
                    100% { background-position: 468px 0; }
                }
                .skeleton {
                    background: linear-gradient(90deg, #18181b 0%, #27272a 20%, #18181b 40%, #18181b 100%);
                    background-size: 800px 100%;
                    animation: shimmer 1.6s linear infinite;
                }
            `}</style>

            <nav className="fixed top-0 left-0 right-0 z-50 flex items-center px-6 py-6 md:px-12 bg-[#161616]/90 backdrop-blur-md border-b border-zinc-800/60">
                <Link
                    href="/#work"
                    className="text-zinc-500 hover:text-white transition-colors duration-300 text-[10px] font-bold tracking-[0.2em] uppercase flex items-center gap-3"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Portfolio
                </Link>
            </nav>

            <div className="max-w-7xl mx-auto px-6 md:px-12">
                <header className="mb-24 flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                        <AvatarImage />
                        <span className="text-zinc-500 text-xs font-bold tracking-[0.35em] uppercase">
                            {project.isPersonal ? 'Personal Project' : 'Client Work'} • {project.year}
                        </span>
                    </div>
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-none">
                        {project.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-3 mt-2">
                        <span className="px-4 py-2 border border-zinc-800 bg-zinc-950/50 text-zinc-400 text-[10px] font-bold tracking-[0.2em] uppercase">
                            Role: {project.role}
                        </span>
                        <span className="px-4 py-2 border border-orange-500/20 bg-orange-950/10 text-orange-400 text-[10px] font-bold tracking-[0.2em] uppercase rounded-sm shadow-md">
                            Type: {project.contentType}
                        </span>
                    </div>

                    {project.responsibilities && project.responsibilities.length > 0 && (
                        <div className="mt-12 p-6 md:p-8 border border-zinc-800/80 bg-zinc-950/40 rounded-sm max-w-5xl relative overflow-hidden group hover:border-zinc-700/80 transition-all duration-300 shadow-xl">
                            <div className="absolute top-0 left-0 w-[2px] h-0 bg-orange-500 group-hover:h-full transition-all duration-500" />
                            <h3 className="text-zinc-500 text-[10px] font-bold tracking-[0.25em] uppercase mb-6 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                                Scope of Work & Technical Execution
                            </h3>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5">
                                {project.responsibilities.map((resp, i) => (
                                    <li key={i} className="flex items-start gap-3 group/item">
                                        <span className="text-orange-500/60 font-mono text-xs mt-0.5 transition-colors group-hover/item:text-orange-400 select-none">
                                            //
                                        </span>
                                        <span className="text-zinc-300 text-[13px] tracking-wide leading-relaxed font-medium transition-colors group-hover/item:text-zinc-200">
                                            {resp}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </header>

                {/* ── LONGS SECTION ──────────────── */}
                {hasLongs && (
                    <section className="mb-32">
                        <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.2em] mb-12 border-b border-zinc-800 pb-4 text-zinc-100">
                            Longs
                        </h2>

                        <div className="flex flex-col gap-16">
                            {project.longsPlaylist && (
                                <div className="w-full flex flex-col gap-4">
                                    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-sm border border-orange-500/20 w-max hype-badge">
                                        <FlameIcon />
                                        <span className="text-orange-400 text-[10px] font-black tracking-[0.25em] uppercase">
                                            LONGS PLAYLIST
                                        </span>
                                    </div>
                                    <div className="aspect-video w-full bg-zinc-950 border border-zinc-700/60 overflow-hidden relative shadow-2xl">
                                        <PlaylistIframe
                                            src={`https://www.youtube.com/embed/videoseries?list=${project.longsPlaylist}&rel=0&modestbranding=1`}
                                            title="Client Presentation Playlist"
                                        />
                                    </div>
                                </div>
                            )}

                            {project.pinnedLong && (
                                <div className="w-full flex flex-col gap-4">
                                    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-sm border border-orange-500/20 w-max hype-badge">
                                        <FlameIcon />
                                        <span className="text-orange-400 text-[10px] font-black tracking-[0.25em] uppercase">
                                            HIGHLIGHTED WORK
                                        </span>
                                    </div>
                                    <div className="aspect-video w-full bg-zinc-950 border border-zinc-700/60 overflow-hidden relative shadow-2xl">
                                        <MediaRenderer urlOrId={project.pinnedLong} title="Featured Long Video" />
                                    </div>
                                </div>
                            )}

                            {project.longs && project.longs.length > 0 && (
                                <div className="flex flex-col gap-8">
                                    {(project.pinnedLong || project.longsPlaylist) && (
                                        <h3 className="text-zinc-500 text-[10px] font-bold tracking-[0.25em] uppercase">
                                            More Deliveries
                                        </h3>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {displayedLongs.map((video, i) => (
                                            <div key={i} className="aspect-video w-full bg-zinc-950 border border-zinc-800/80 overflow-hidden relative shadow-xl">
                                                <MediaRenderer urlOrId={video} title={`Long Video ${i + 1}`} />
                                            </div>
                                        ))}
                                    </div>

                                    {project.longs.length > visibleLongs && (
                                        <div className="flex justify-center mt-4">
                                            <button
                                                onClick={() => setVisibleLongs((prev) => prev + 4)}
                                                className="px-8 py-4 border border-zinc-800 bg-zinc-950/30 text-zinc-400 hover:text-white hover:border-zinc-500 transition-all duration-300 text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg"
                                            >
                                                Show More Longs ({project.longs.length - visibleLongs} remaining)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* ── SHORTS SECTION ─────────────────────────────── */}
                {hasShortsSection && (
                    <section className="mb-32">
                        <h2 className="text-xl md:text-2xl font-black uppercase tracking-[0.2em] mb-12 border-b border-zinc-800 pb-4 text-zinc-100">
                            Shorts
                        </h2>

                        {project.shortsNote ? (
                            <div className="mb-12 p-5 border border-zinc-800/80 bg-zinc-950/40 rounded-sm">
                                <p className="text-zinc-400 text-[11px] font-semibold tracking-[0.08em] leading-relaxed uppercase">
                                    <span className="text-orange-500 font-black tracking-widest mr-2">NOTE:</span>
                                    {project.shortsNote}
                                </p>
                            </div>
                        ) : null}

                        <div className="flex flex-col gap-16">
                            {/* Skeletons while the Supabase fetch is still in flight */}
                            {supabaseFolder && isLoadingShorts && (
                                <>
                                    <div className="w-full flex flex-col gap-6">
                                        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-sm border border-orange-500/20 w-max hype-badge">
                                            <FlameIcon />
                                            <span className="text-orange-400 text-[10px] font-black tracking-[0.25em] uppercase">
                                                TOP SELECTIONS
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                                            {[0, 1, 2].map((i) => (
                                                <ShortSkeletonBox key={i} maxWidthClass="max-w-[360px]" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-8">
                                        <h3 className="text-zinc-500 text-[10px] font-bold tracking-[0.25em] uppercase">
                                            More Deliveries
                                        </h3>
                                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                            {[0, 1, 2, 3].map((i) => (
                                                <ShortSkeletonBox key={i} maxWidthClass="max-w-[350px]" />
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            {!isLoadingShorts && hasHighlightedShorts && (
                                <div className="w-full flex flex-col gap-6">
                                    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-sm border border-orange-500/20 w-max hype-badge shadow-[0_0_30px_rgba(234,88,12,0.02)]">
                                        <FlameIcon />
                                        <span className="text-orange-400 text-[10px] font-black tracking-[0.25em] uppercase">
                                            TOP SELECTIONS
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                                        {highlightedShortsToRender.map((url, i) => (
                                            <div key={url} className="aspect-[9/16] w-full max-w-[360px] mx-auto bg-zinc-950 border border-zinc-700/60 overflow-hidden relative shadow-2xl rounded-sm group hover:border-zinc-500 transition-colors duration-300">
                                                <MediaRenderer urlOrId={url} title={`${project.title} Highlighted Showcase ${i + 1}`} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {!isLoadingShorts && supabaseFolder && supabaseRemainingUrls.length > 0 && (
                                <div className="flex flex-col gap-8">
                                    <h3 className="text-zinc-500 text-[10px] font-bold tracking-[0.25em] uppercase">
                                        More Deliveries
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {displayedSupabaseRemaining.map((url, i) => (
                                            <div key={url} className="aspect-[9/16] w-full max-w-[350px] mx-auto bg-zinc-950 border border-zinc-800/80 overflow-hidden relative shadow-xl">
                                                <MediaRenderer urlOrId={url} title={`${project.title} Short ${i + 1}`} />
                                            </div>
                                        ))}
                                    </div>

                                    {supabaseRemainingUrls.length > visibleSupabaseRemaining && (
                                        <div className="flex justify-center mt-8">
                                            <button
                                                onClick={() => setVisibleSupabaseRemaining((prev) => prev + 4)}
                                                className="px-8 py-4 border border-zinc-800 bg-zinc-950/30 text-zinc-400 hover:text-white hover:border-zinc-500 transition-all duration-300 text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg"
                                            >
                                                Show More Shorts ({supabaseRemainingUrls.length - visibleSupabaseRemaining} remaining)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {project.pinnedShort && (
                                <div className="w-full flex flex-col items-center gap-4">
                                    <div className="w-full max-w-[380px] inline-flex items-center gap-2.5 px-3 py-1.5 rounded-sm border border-orange-500/20 hype-badge">
                                        <FlameIcon />
                                        <span className="text-orange-400 text-[10px] font-black tracking-[0.25em] uppercase">
                                            HIGHLIGHTED SHORT
                                        </span>
                                    </div>
                                    <div className="aspect-[9/16] w-full max-w-[380px] bg-zinc-950 border border-zinc-700/60 overflow-hidden relative shadow-2xl rounded-sm group hover:border-zinc-500 transition-colors duration-300">
                                        <MediaRenderer urlOrId={project.pinnedShort} title="Featured Short Video" />
                                    </div>
                                </div>
                            )}

                            {project.shorts && project.shorts.length > 0 && (
                                <div className="flex flex-col gap-8">
                                    {(project.pinnedShort || hasHighlightedShorts) && (
                                        <h3 className="text-zinc-500 text-[10px] font-bold tracking-[0.25em] uppercase text-center md:text-left">
                                            More Deliveries
                                        </h3>
                                    )}
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {displayedShorts.map((video, i) => (
                                            <div key={i} className="aspect-[9/16] w-full max-w-[350px] mx-auto bg-zinc-950 border border-zinc-800/80 overflow-hidden relative shadow-xl">
                                                <MediaRenderer urlOrId={video} title={`Short Video ${i + 1}`} />
                                            </div>
                                        ))}
                                    </div>

                                    {project.shorts.length > visibleShorts && (
                                        <div className="flex justify-center mt-8">
                                            <button
                                                onClick={() => setVisibleShorts((prev) => prev + 4)}
                                                className="px-8 py-4 border border-zinc-800 bg-zinc-950/30 text-zinc-400 hover:text-white hover:border-zinc-500 transition-all duration-300 text-[10px] font-bold tracking-[0.2em] uppercase shadow-lg"
                                            >
                                                Show More Shorts ({project.shorts.length - visibleShorts} remaining)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}