/**
 * Portfolio content — edit copy here.
 *
 * Copy is Baidi's own (final copy, October 2026); links and media come
 * from the old site (github.com/baidiwang/3D-Portfolio). Do not add facts
 * that aren't there. Anything marked TODO needs Baidi's input.
 */

export type ProjectLinks = {
  /** Live site, store page, or demo. */
  live?: string
  /** Label for the live link when "Live" is wrong (e.g. "Steam"). */
  liveLabel?: string
  code?: string
  writeup?: string
}

export type ProjectMedia = {
  /** Base path without extension: `${src}.mp4`, `${src}.webm`, `${src}.jpg`. */
  src: string
  width: number
  height: number
  alt: string
  formats?: Array<'webm' | 'mp4'>
  /** Supported by the retained typewriter media component. */
  still?: boolean
}

export type Project = {
  /** Used as the deep-link anchor: /#lily */
  id: string
  title: string
  /** Project type, from the old site's `category` field(s). */
  kind: string
  oneLiner: string
  /** Extra paragraphs merged in from other old categories. */
  body: string[]
  /** Rendered as "Role: …". Empty strings are not rendered. */
  role: string
  /** Technologies and tools only. Skill tags (e.g. "Interaction Design") don't go here. */
  stack: string[]
  links: ProjectLinks
  media: ProjectMedia
  previewMedia?: ProjectMedia
  /** One sentence about a key decision, rendered in red ink. */
  decision?: string
  /** A key phrase from `body` (or `oneLiner`), swiped with the highlighter
   *  once it has typed. */
  highlight?: string
}

export type OtherProject = {
  body: string[]
  media?: ProjectMedia
  id: string
  title: string
  kind: string
  oneLiner: string
  stack?: string[]
  /** A key phrase from `oneLiner`, swiped with the highlighter. */
  highlight?: string
  href?: string
  linkLabel?: string
}

export const site = {
  name: 'Baidi Wang',
  title: 'Design Engineer',
  /** Four lines, each on its own line, typed in order. */
  intro: [
    'Hey! I’m a Design Engineer.',
    'I build web and mobile products, lately a lot of them with AI inside.',
    'Making interactive graphics gave me a designer’s eye, and I’ve built games and XR too.',
    'Right now I’m building my own iOS app, launching on the App Store soon!',
  ],
  links: {
    resume: { label: 'Resume', href: '/BaidiWangResume.pdf' },
    email: {
      label: 'Email',
      href: 'mailto:baidiwang30@gmail.com',
      display: 'baidiwang30@gmail.com',
    },
    linkedin: {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/abbeywang',
    },
    github: { label: 'GitHub', href: 'https://github.com/baidiwang' },
  },
  /** The page ends like a letter: the closing (ending in the email
   *  address, linked), the sign-off, then the signature, in the same
   *  lettering as the name at the top. */
  ending: {
    closing:
      'Either you really like typewriters, or you really liked the work. Either way, thanks for staying to the last line. If you have more to say, write me back:',
    signOff: 'Yours in type,',
    signature: 'Baidi',
  },
} as const

export const featuredProjects: Project[] = [
  {
    id: 'pocket',
    title: 'Pocket',
    kind: 'iOS App · In development',
    oneLiner:
      'A private world to unwind in, shaped by your everyday moments.',
    body: [
      'Your photos, doodles, and words shape My World as it grows with each new moment. Together, still in development, lets you invite others to share a world.',
      'The recording shows the native iOS prototype. The project link opens the earlier web prototype.',
    ],
    role: 'Independent · design + development',
    stack: [],
    links: {
      live: 'https://pocket-prototype.vercel.app/',
      liveLabel: 'Explore Pocket',
    },
    previewMedia: {
      src: '/media/pocket-preview', width: 320, height: 664, formats: ['mp4'],
      alt: 'A portrait preview of the Pocket iOS prototype.',
    },
    media: {
      src: '/media/pocket',
      width: 1280,
      height: 720,
      formats: ['mp4'],
      alt: 'A 50-second demonstration of the Pocket native iOS prototype.',
    },
  },
  {
    id: 'google-play',
    title: 'Google Play Prototypes',
    kind: 'UX Engineering · Google',
    oneLiner:
      'A prototyping platform for testing new Google Play features with real users.',
    body: [
      'I worked with designers across Google Ads and Google Japan to turn Figma designs into interactive React prototypes. I built shared MUI components for those screens and connected Firebase so UX researchers could see how people used them.',
    ],
    role: 'UX Engineer (contractor), prototyping team',
    highlight: 'went in front of real users',
    stack: ['React', 'Redux', 'TypeScript', 'MUI', 'Framer Motion', 'Figma'],
    // Deliberately no links: title and photo aren't clickable.
    links: {},
    media: {
      src: '/media/google-play',
      width: 480,
      height: 1076,
      alt: 'Screen recording of a Google Play prototype switching between tabs.',
    },
  },
  {
    id: 'lily',
    highlight: 'shows its work as a live document',
    title: 'Lily',
    kind: 'AI Voice Assistant',
    oneLiner:
      'A voice-first sales assistant that turns a spoken conversation into notes and follow-up tasks.',
    body: [
      'I designed the call screen as a live document. You can read the transcript and check each note or task as Lily creates it. I used WebRTC to stream the audio during the conversation.',
    ],
    role: 'Solo · design + engineering',
    stack: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'shadcn/ui',
      'OpenAI Realtime API',
      'WebRTC',
    ],
    links: {
      live: 'https://voice-first-chat.vercel.app/',
      code: 'https://github.com/baidiwang/voice-first-chat',
    },
    media: {
      src: '/media/lily',
      width: 720,
      height: 386,
      alt: 'Screen recording of Lily transcribing a call and listing captured tasks.',
    },
  },
  {
    id: 'breadcrumb',
    highlight: 'the train of thought you left behind',
    title: 'Breadcrumb',
    kind: 'AI Desktop App',
    oneLiner:
      'A desktop companion for ADHD brains that remembers what you were thinking when your attention drifted.',
    body: [
      'I built Breadcrumb for the moment I switch tasks and forget where I left off. A little desktop toaster marks the switch without reading my screen. When I return, it offers a short reminder. A later hackathon experiment explored recalling older work with vector search.',
    ],
    role: 'Solo · design + engineering',
    stack: [
      'Tauri (Rust)',
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'IndexedDB',
      'Claude API',
    ],
    links: { code: 'https://github.com/baidiwang/breadcrumb' },
    // The complete desktop GIF, framed around the toaster and its prompt.
    previewMedia: {
      src: '/media/breadcrumb-preview', width: 370, height: 260, formats: ['mp4'],
      alt: 'The Breadcrumb desktop toaster opens a “Where was I?” reminder.',
    },
    media: {
      src: '/media/breadcrumb',
      width: 720,
      height: 468,
      alt: 'Screen recording of Breadcrumb running on a desktop.',
    },
  },
  {
    id: 'look-closer',
    highlight: 'tells you something new',
    title: 'Look Closer',
    kind: 'AI Hackathon · Art Viewer',
    oneLiner: 'An AI art viewer where your attention is the interface.',
    body: [
      'I designed and built Look Closer at an AI hackathon. Linger on a detail in a painting and its story opens. Return to the same spot and the viewer remembers the visit, offering another detail.',
    ],
    role: 'Solo · design + engineering',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'OpenAI API'],
    links: {
      live: 'https://look-closer-masterpiece.vercel.app/',
      code: 'https://github.com/baidiwang/LookCloser',
    },
    media: {
      src: '/media/look-closer',
      width: 720,
      height: 330,
      alt: 'Screen recording of Look Closer opening a story on The Last Supper.',
    },
  },
]

/** DATA VISUALIZATION: one entry, after Selected work. */
export const otherProjects: OtherProject[] = [
  {
    id: 'data-visualization',
    highlight: 'I made the calls on chart type, colour and hierarchy',
    title: 'Data Visualization at Axios',
    kind: 'Data Visualization Engineer · Axios',
    media: { src: '/media/axios-map', width: 720, height: 606, still: true, alt: 'An Axios map showing percentage change in population of U.S. cities, with map credit to Baidi Wang/Axios.' },
    oneLiner:
      'Interactive graphics and visual reporting for the Axios newsroom.',
    body: [
      'I chose chart types, colors and visual hierarchy within the Axios design system. My work ranged from interactive D3 graphics to Datawrapper charts and Illustrator illustrations. The map shown here compares population change across U.S. cities.',
    ],
    stack: [
      'JavaScript',
      'D3.js',
      'Datawrapper',
      'Illustrator',
      'Python (Pandas)',
      'R',
    ],
    href: 'https://medium.com/@WangPortfolio/daily-data-viz-graphics-bc698435092a',
    linkLabel: 'Writeup',
  },
]

/** GAMES & XR: full entries, after Data Visualization, before the closing. */
export const gameProjects: Project[] = [
  {
    id: 'little-helper',
    title: 'Little Helper',
    kind: 'Narrative Puzzle Game',
    oneLiner:
      'Interact with everyday objects around a young girl’s home to help her discover a surprise left by her late grandmother.',
    body: [
      'I implemented all levels, object interactions, and gameplay code in Unity and C#. My teammate created the art and environments, and we developed the level concepts together.',
    ],
    role: 'Game design · Gameplay engineering',
    stack: ['Unity', 'C#'],
    links: {
      writeup: 'https://medium.com/@WangPortfolio/game-developmet-2cb0240c5d72',
    },
    media: {
      src: '/media/little-helper',
      width: 720,
      height: 382,
      alt: 'Gameplay recording of Little Helper.',
    },
  },
  {
    id: 'desol',
    title: 'Desol',
    kind: '3D Exploration Game',
    oneLiner:
      'A third-person exploration game about finding your way across a shifting desert without a map.',
    body: [
      'I built the Unity systems that let players navigate by landmarks. Activating a landmark can change a path or reveal a shortcut. I used ScriptableObjects for the data and editor Gizmos so designers and artists could adjust these interactions in the scene.',
    ],
    role: 'Gameplay engineer',
    stack: ['Unity', 'C#', 'ScriptableObject'],
    links: {
      live: 'https://store.steampowered.com/app/4666960/desol/',
      liveLabel: 'Steam',
    },
    media: {
      src: '/media/desol',
      width: 720,
      height: 398,
      alt: 'Gameplay recording of Desol crossing the desert.',
    },
  },
]

/** One line under the games: "More XR experiments: A ↗ · B ↗". */
export const xrExperiments = {
  label: 'More XR experiments:',
  links: [
    {
      title: 'Mixed Reality Cooking',
      href: 'https://horizon.meta.com/shares/razQmQWo0sTLh5O2I6TLr9u0vKvz7Y',
    },
    { title: 'Spatial Jam', href: 'https://devpost.com/software/async-jam' },
  ],
}

/** Number of destinations, also used by the retained typewriter components. */
export function linkCount(links: ProjectLinks): number {
  return [links.live, links.code, links.writeup].filter(Boolean).length
}

/** The main link for a project: where its media and title point. */
export function primaryHref(links: ProjectLinks): string | undefined {
  return links.live ?? links.code ?? links.writeup
}

export const homeIntroduction = {
  name: site.name,
  role: 'Design engineer in New York',
  sentences: [
    {
      lead: 'I design and build web and mobile ',
      work: [
        { label: 'interfaces', projectIds: ['lily', 'breadcrumb', 'look-closer'], after: ', ' },
        { label: 'prototypes', projectIds: ['google-play'], after: ', and ' },
        { label: 'products', projectIds: ['pocket', 'breadcrumb'], after: '.' },
      ],
    },
    {
      lead: 'I also make creative stuff in ',
      work: [
        { label: 'data visualization', projectIds: ['data-visualization'], after: ', ' },
        { label: 'games', projectIds: ['games'], after: ', and ' },
        { label: 'XR', projectIds: ['games'], after: '.' },
      ],
    },
  ],
  musicLead: 'Usually with ',
  music: 'K-pop',
  musicEnd: ' playing in the background.',
}
export type WorkCategory = typeof homeIntroduction.sentences[number]['work'][number]
