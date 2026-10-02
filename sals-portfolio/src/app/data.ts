import { supabase } from '@/utils/supabaseClient';

// ── Supabase: client shorts (generic, folder-driven) ──────────────
// Bucket layout, per client folder:
//   <ClientFolder>/Highlighted/*.mp4   -> shown in "Top Selections"
//   <ClientFolder>/*.mp4               -> shown in "More Deliveries" (paginated)
//
// To onboard a new client:
//   1. Create "<ClientFolder>" in the portfolio-videos bucket, upload shorts to its root.
//   2. Create "<ClientFolder>/Highlighted" and put the 3 standout shorts there.
//   3. Set `supabaseFolder: '<ClientFolder>'` on that client's WorkItem below.
// That's it — no other code changes, no hardcoded filenames or URLs.

export interface SupabaseVideo {
    name: string;
    url: string;
}

export interface ClientShorts {
    highlighted: SupabaseVideo[];
    remaining: SupabaseVideo[];
}

const SUPABASE_BUCKET = 'portfolio-videos';

function getPublicUrlFor(path: string): string {
    return supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path).data.publicUrl;
}

async function listMp4sIn(path: string): Promise<SupabaseVideo[]> {
    const { data, error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .list(path, { sortBy: { column: 'name', order: 'asc' } });

    if (error) {
        console.error(`Supabase list() error for "${path}":`, error);
        return [];
    }

    return (data ?? [])
        // file.id is null for sub-folder entries (e.g. "Highlighted" itself) — skip those.
        .filter((file) => file.id !== null && file.name.toLowerCase().endsWith('.mp4'))
        .map((file) => ({
            name: file.name,
            url: getPublicUrlFor(`${path}/${file.name}`),
        }));
}

// Fetches both the Highlighted subfolder and the folder root in parallel —
// one network round trip's worth of latency, two small requests.
export async function getClientShorts(folderName: string): Promise<ClientShorts> {
    const [highlighted, remaining] = await Promise.all([
        listMp4sIn(`${folderName}/Highlighted`),
        listMp4sIn(folderName),
    ]);
    return { highlighted, remaining };
}

// ── Work items ─────────────────────────────────────────────

export interface WorkItem {
    id: number;
    title: string;
    category: string;
    contentType: string;
    year: string;
    thumb: string;
    role: string;
    isPersonal?: boolean;
    responsibilities?: string[];
    pinnedLong: string;
    longs: string[];
    pinnedShort: string;
    shorts: string[];
    shortsNote?: string;
    longsPlaylist?: string;
    highlightedShorts?: string[];
    supabaseFolder?: string; // set this to pull Highlighted + remaining shorts live from Supabase
}

export const WORKS: WorkItem[] = [
    {
        id: 1,
        title: 'SpookyLuke',
        category: 'Longs + Shorts',
        contentType: 'Gaming/VFX',
        year: '2025 - Present',
        thumb: '/assets/luke_desk1.JPG',
        role: 'Video Editor',
        responsibilities: [
            'Cut down long 4-hour livestream raw footage to find and create the best, high-retention short videos.',
            'Handled the entire editing process for 15-20+ minute long videos starting from just a raw voiceover track.',
            'Kept viewers hooked by switching up scenes every 2-3 seconds with fast cuts and smooth pacing.',
            'Built advanced 3D scenes and effects in After Effects using tools like DollyCam and CineBuddy.'
        ],
        pinnedLong: 'S4d1aVaqFdU',
        longs: ['wgCz_Y_FglQ', 'gB05pYNljIs' , 'XI8SkoYVs2g', 'GbjrT9hPy1s', 'nCpkMm1koKM', 'F9qW5pd1Hvw',
            '3miaW-kwQQg', 'eD2n9Rsh9LQ', 'Pq-pwsbDj68', '5MPVs8Hk9PM', 'ThUZfMKrz_4', 'pl3Dno7DRjY',
            'gz-G4gLgPwY', 'J-b7k_V3MrU', 'wA29tJRldfo', 'n9JblG0EHa4', 'PssQDu0QiVs', 'etAZwCu0TE0', '-uHA7cu_bWM','Bu0QcZ5RNFg','cXaArBGatLI','9Qwt4ZpOt2w','5g2VH3gy3ew','xW8DQ5kVml0','HhkCUWogB7A','bKa9C5QzJdE'],
        pinnedShort: 'j620T0oQod0',
        shorts: ['rZQAmgJQExQ', 'ZhRu4UP-x-w', '9LNpULc5kFE', '0PZB2uPlk3A', 'gww1ugynMX0', 'QKMi0Xy5Vbg', 'C-b-zQ8_Uvk', 'AXEEkeJhJJY'],
        shortsNote: '200+ additional shorts were delivered using this signature editing style, alternating across unique in-game scenarios, 9 are shown below.',
        highlightedShorts: [],
    },
    {
        id: 2,
        title: 'Alchemi',
        category: 'Shorts',
        contentType: 'Talking Head',
        year: '2025 - Present',
        thumb: '/assets/alchemi1_enhanced.png',
        role: 'Video Editor',
        responsibilities: [
            'Edited large batches of 15 to 30 short videos from long client scripts.',
            'Color graded raw S-Log camera footage to give it a clean, professional look.',
            'Added fast cuts, zooms, background music, and clear text captions to keep the videos moving quickly.',
            'Brought in custom graphic overlays, clean transitions, pop-up icons, and matching B-roll.'
        ],
        pinnedLong: '',
        longs: [],
        pinnedShort: '',
        shorts: [],
        shortsNote: '150+ additional shorts were delivered using these styles.',
        supabaseFolder: 'Alchemi',
    },
    {
        id: 3,
        title: 'Chessenmates',
        category: 'Shorts',
        contentType: 'Promotional',
        year: '2024 - 2024',
        thumb: '/assets/chessenmates.jpg',
        role: 'Video Editor',
        responsibilities: [
            'Turned raw real-life (IRL) video footage into engaging promotional videos.',
            'Added fast cuts, background music, sound effects, and clean captions to catch the viewer\'s attention.',
            'Sourced and added matching B-roll footage to bring context to real-world conversations.',
            'Blended promotional messages naturally into the video so it feels engaging rather than like a boring ad.'
        ],
        pinnedLong: '',
        longs: [],
        pinnedShort: '',
        shorts: [],
        shortsNote: '',
        supabaseFolder: 'Chessenmates',
    },
    {
        id: 4,
        title: 'Merhi',
        category: 'Shorts',
        contentType: 'Talking Head',
        year: '2026',
        thumb: '/assets/merhi2.png',
        role: 'Video Editor',
        responsibilities: [
            'Edited batches of short talking-head videos from raw, detailed scripts.',
            'Color graded flat, raw S-Log camera footage into clean and natural visual tones.',
            'Used fast vocal cuts, pop-up captions, and scale zooms to maintain a high-energy pace.',
            'Added custom graphic overlays, B-roll footage, subtle animations, and sound effects.'
        ],
        pinnedLong: '',
        longs: [],
        pinnedShort: '',
        shorts: [],
        shortsNote: '',
        supabaseFolder: 'Merhi',
    },
    {
        id: 5,
        title: 'Explainer Girl',
        category: 'Longs',
        contentType: 'Explainer',
        year: '2024 - 2025',
        thumb: '/assets/explainer_girl2.png',
        role: 'Video Editor',
        responsibilities: [
            'Built heavy, hyper-dense 10-20 minute visual timelines from scratch using only raw voiceover tracks.',
            'Added animations, custom graphics, and screen transitions every 0.5 to 1 second to keep attention high.',
            'Turned complex ideas into simple visual stories using 2D motion graphics and clear icons.',
            'Perfectly timed on-screen graphics to match exactly what the voiceover was saying second-by-second.'
        ],
        pinnedLong: 'a4cwrP8aKqQ',
        longs: ['tPpgeEhtWag', 'M1511SNvB9A', 'etItcusKnOE' , 'b6p22GyRhuQ'],
        pinnedShort: '',
        shorts: [],
        shortsNote: '',
        highlightedShorts: [],
    },
    {
        id: 6,
        title: 'HappyChess',
        category: 'Longs + Shorts',
        contentType: 'Educational',
        year: '2024 - 2025',
        thumb: '/assets/happychess1.png',
        role: 'Video Editor',
        responsibilities: [
            'Built custom screen layouts completely from scratch and added overlays, music, and text captions to raw footage.',
            'Animated interactive chess games on screen to make the educational match play clear and easy to follow.',
            'Edited advanced short videos in After Effects using smooth camera movements and tracking effects.',
            'Synced text, moving objects, and visual effects perfectly to the beat of the background music track.'
        ],
        pinnedLong: 'nWxk-cAkAkU',
        longs: ['v5SoQWTrMTM' , 'NDi0Il0aHp4'],
        pinnedShort: 'https://www.youtube.com/shorts/7Dz7fJjd7O8',
        shorts: ['U0-WTpx2HPo','0XTqp0Zm2ow', 'gkGKKwhjFf0','rL_9x3bwO60','2glNaYR8Zo0', 'qfuB0jjaYAA', 'JUEDIQuElAs','8cyC_EmLM2I',
            'sBq0cz3MLfc','6GNsbImIFcE','07Aa-ACLsN8','MZ_nqF5tWhg','USjC3DpB7zU','KjFD8ZMmSdc', 'mr37WEGFyj4','mGK2dbC8qf8','w-7vK1eF_jQ',
            'lHMWz__AuJc','ZN-R2S55qoU','Vyivx_CwHSE','yWfMQtzvJiE','4kSFR-Eee-g','Sz71XzHIEKk','6E0HcX8bzko',
            'gccKt0pHd88', '5xoLio3DYHQ', '3v6ZKpboflE', 'FLJUBgaeJmM','1wiesYN3pH4', 'TVc-pgyPSR4', 'lyHMaHtjMy8'],
        shortsNote: '',
        highlightedShorts: [],
    },
    {
        id: 7,
        title: 'JennoChess',
        category: 'Longs + Shorts',
        contentType: 'Gaming',
        year: '2024 - 2024',
        thumb: '/assets/jennochess1.png',
        role: 'Video Editor',
        responsibilities: [
            'Edited an entire video series of chess gameplay starting completely from raw recording files.',
            'Designed and built custom interface layouts from scratch to display the match clearly.',
            'Added fitting background music tracks and positioned clean call-to-action (CTA) overlays throughout the videos.'
        ],
        pinnedLong: '',
        longs: [],
        longsPlaylist: 'PLNMlBc1l0hjvrRnrVlndDC1pl19-53DgO',
        pinnedShort: 'qwNgqmSlnz0',
        shorts: ['kp2OUObbgEY','NVxOmoYY6fE'],
        shortsNote: '',
        highlightedShorts: [],
    },
    {
        id: 8,
        title: 'Belgian Chess Federation',
        category: 'Shorts',
        contentType: 'Entertainment',
        year: '2025 - 2025',
        thumb: '/assets/belgian_chess_feds3.png',
        role: 'Video Editor',
        responsibilities: [
            'Edited short-form chess videos focused on creative storytelling and regional event promotion.',
            'Animated clean on-screen chess boards and added custom vector icons completely from scratch.',
            'Sourced and layered relevant B-roll clips, added text captions, and mixed background music tracks.',
            'Color graded all footage to ensure a polished, clean, and visually consistent look.'
        ],
        pinnedLong: '',
        longs: [],
        pinnedShort: '',
        shorts: [],
        shortsNote: '',
        supabaseFolder: 'Belgian Chess Federation',
    },
    {
        id: 9,
        title: 'Galaxynth',
        category: 'Longs',
        contentType: 'VFX',
        year: '2023 - 2024',
        thumb: '/assets/GALAXYNTH.png',
        role: 'Video Editor',
        isPersonal: true,
        responsibilities: [
            'Produced custom music tracks in FL Studio by taking online audio and building high-energy remixes.',
            'Generated reactive audio spectrum visualizers from scratch inside After Effects.',
            'Designed atmospheric, aesthetic background scenes in After Effects to establish a strong visual vibe.',
            'Combined all elements so the central visualizer reacted dynamically to every beat of the music.'
        ],
        pinnedLong: 'P5GnOkFgz4c',
        longs: ['zxfFqEVBseI','fNHK_S5MqU4','9nUFsf5B5b8','6Aqum7X2TgQ','sRbj-NnvjQo','gjClFmJs2VA','H52buMPjzpA'
            ,'vRrjYNoNy0k','_ehWHk4bHlM','zBGUX8pD-24','XayKiSRkAQo','mUZi02skoe0','ejWGGP19X-o','P6YmfQi5jvk','txdhUh3fClo','wiVHcHdPUFU'],
        pinnedShort: '7MbJLmwDrdU',
        shorts: [],
        shortsNote: '',
        highlightedShorts: [],
    },
    {
        id: 10,
        title: 'Miscellaneous',
        category: 'Longs + Shorts',
        contentType: 'Misc',
        year: '2024 - 2026',
        thumb: '/assets/others_misc_vids.png',
        role: 'Video Editor',
        responsibilities: [
            'Wrote original scripts covering topics like "What is AI" and built the video projects entirely from scratch.',
            'Generated custom voiceovers using ElevenLabs, processing individual sentences one-by-one for clean audio.',
            'Created full end-to-end 2D animated explainer videos packed with custom motion graphics.',
            'Filled the timeline with creative assets, icons, and continuous movement to keep viewers engaged.'
        ],
        pinnedLong: '580uvBSYrlk',
        longs: [],
        pinnedShort: 'MiO-VmTaV54',
        shorts: [],
        shortsNote: '',
        highlightedShorts: [],
    },
];
