export const site = {
  name: 'Wechirok',
  email: 'contact@wechirok.com' as const,
  language: 'en',
  title: 'Wechirok',
  description:
    'Everything you wanted (and didn’t want) to know about me and my projects!',
  skipLink: 'Skip to content',
};

export const footer = {
  development: 'Development',
  translations: 'Translations',
  contact: 'Contact & support',
  source: 'My website’s source code is public!',
};

export const introduction = {
  greeting: 'Hello there!',
  heading: "I'm Artur Vechir",
  description: 'Building projects and maintaining systems.',
};

export const navigation = {
  label: 'Explore',
  menu: 'Menu',
  home: 'Home',
};

export const sections = {
  projects: {
    title: 'Projects',
    description: 'Minecraft mods, modpacks and community tools by Wechirok.',
    paragraphs: ['Personal hobby projects, modding, and a few tools.'],
  },
  work: {
    title: 'What I do',
    description:
      'System administration, software, localization, design, video and audio.',
    paragraphs: [
      'A few areas I keep coming back to through my own projects and hobbies.',
    ],
  },
  about: {
    title: 'About me',
    description: 'A little about Wechirok and the things I spend my time on.',
    paragraphs: [
      "I'm Artur Vechir, sometimes also known as Wechirok / Katzeyoru. My interests revolve around sysadmin work, software, and infrastructure, mostly out of curiosity about how things work, a desire to try something new, and finding ways to put what I've learned into my own projects.",
      "Much of my experience comes from personal projects and maintaining my own homelab. This includes self-hosted services, bots, and game servers, with attention to how everything is set up, configured, maintained, and backed up. Outside of infrastructure, there's also Minecraft modding and modpacks, contributions to Ukrainian localization projects, and occasional photo, video, and audio editing.",
    ],
  },
} as const;

export type SectionName = keyof typeof sections;

export const translationContributions = {
  title: 'My translation contributions',
  description: 'I contribute to Ukrainian localization for a few projects.',
  projects: [
    {
      name: 'Prism Launcher',
      platform: 'Weblate',
      category: 'Launcher',
      description:
        'An open-source Minecraft launcher for managing instances, accounts and mods.',
      url: 'https://hosted.weblate.org/translate/prismlauncher/launcher/uk/?q=changed_by%3Awechirok',
    },
    {
      name: 'Fabulously Optimized',
      platform: 'Crowdin',
      category: 'Modpack',
      description:
        'A Minecraft modpack focused on performance and graphics improvements, aka an OptiFine alternative.',
      url: 'https://crowdin.com/project/fabulously-optimized/activity-stream?lang=52',
    },
  ],
} as const;

export const toolkit = {
  title: 'Toolkit',
  description: 'What I’ve used / still use today.',
  items: [
    {
      technologies: [{ name: 'AI agents', icon: 'bot' }],
      details: 'Claude & Codex for coding',
    },
    {
      technologies: [{ name: 'Java', icon: 'java' }],
      details: 'Fabric, Forge, NeoForge, Paper, Velocity',
    },
    {
      technologies: [{ name: 'JavaScript', icon: 'javascript' }],
      details: 'Astro, TypeScript, Vue, Nuxt',
    },
    {
      technologies: [{ name: 'Python 3', icon: 'python' }],
      details: 'discord.py, aiohttp, Pydantic',
    },
    {
      technologies: [{ name: 'C#', icon: 'csharp' }],
      details: 'SCP SL plugins: EXILED, LabAPI, Harmony',
    },
    {
      technologies: [{ name: 'HTML5', icon: 'html5' }],
      details: '',
    },
    {
      technologies: [{ name: 'CSS3', icon: 'css3' }],
      details: '',
    },
    {
      technologies: [
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'SQLite', icon: 'sqlite' },
        { name: 'MySQL', icon: 'mysql' },
      ],
      details: '',
    },
    {
      technologies: [{ name: 'Blender', icon: 'blender' }],
      details: '',
    },
    {
      technologies: [{ name: 'Blockbench', icon: 'blockbench' }],
      details: '',
    },
    {
      technologies: [{ name: 'Aseprite', icon: 'aseprite' }],
      details: '',
    },
    {
      technologies: [{ name: 'Illustrator', icon: 'adobeillustrator' }],
      details: '',
    },
    {
      technologies: [{ name: 'Photoshop', icon: 'adobephotoshop' }],
      details: '',
    },
    {
      technologies: [{ name: 'Premiere', icon: 'adobepremierepro' }],
      details: '',
    },
    {
      technologies: [{ name: 'After Effects', icon: 'adobeaftereffects' }],
      details: '',
    },
    {
      technologies: [{ name: 'Audition', icon: 'adobeaudition' }],
      details: '',
    },
  ],
} as const;

export const workAreas = [
  {
    title: 'Systems & infrastructure',
    icon: 'server',
    description:
      'Linux administration, server infrastructure, automation and databases.',
  },
  {
    title: 'Software & modding',
    icon: 'code-xml',
    description:
      'Small tools, Discord integrations, Minecraft mods, modpacks and server content.',
  },
  {
    title: 'Localization',
    icon: 'languages',
    description:
      'Contributing to software translations into Ukrainian so projects are accessible to more people.',
  },
  {
    title: 'Design & media',
    icon: 'palette',
    description:
      'Graphic design, photo and poster editing, video editing, animation and audio processing.',
  },
] as const;

export const combatComparison = {
  on: 'On',
  off: 'Off',
  description:
    'The same weapon with Better Combat enabled on the left and disabled on the right.',
};

export const projectActivity = {
  present: 'present',
};

export const projectAttribution = {
  forkOf: 'A fork of',
};

export const projectActions = {
  website: 'Website',
  wiki: 'Wiki',
  repository: 'Repository',
  downloads: 'Downloads',
  lastAvailable: 'Last available count',
  loading: 'Loading download count',
  unavailable: 'Unavailable',
};

export const reniceGroup = 'ReniceMC';
export const reniceGroupDescription =
  'I maintain two Fabric modpacks under the ReniceMC name. Both improve Minecraft’s performance and graphics. Cubed adds gameplay extras, while Squared keeps only the ones that offer no gameplay advantage.';

export const communityGroup = 'METHADRENALINE Group';
export const communityGroupDescription =
  'A private community I run for a small circle of people who take their entertainment just seriously enough to build an entire ecosystem around it. Game servers, Minecraft modpacks, bots, the works.';

export const projects = [
  {
    name: 'Nekogenix',
    startYear: '2026',
    category: 'Mod',
    description:
      'A NeoForge mod that gives you a cat’s abilities and biological traits, changing how you experience Minecraft and opening up a completely different perspective on the game. It also adds laboratory equipment for creating the injection that starts your transformation. I maintain the project with my best friend, who is also a fellow dev. I also develop the mod’s website and write its wiki.',
    website: 'https://nekogenix.github.io/',
    wiki: 'https://nekogenix.github.io/wiki/',
    url: 'https://github.com/nekogenix/nekogenix-mod',
  },
  {
    name: 'Renice Shot',
    startYear: '2026',
    category: 'Mod',
    description:
      'High-resolution Minecraft screenshots with configurable output sizes, formats and HUD visibility. I adapt the Fabric mod to new game versions, fix issues in the original and add useful',
    featureLabel: 'new features',
    featureUrl: 'https://github.com/wechirok/renice-shot/issues/11',
    upstream: {
      name: 'Fabrishot',
      url: 'https://github.com/ramidzkh/fabrishot',
    },
    url: 'https://github.com/wechirok/renice-shot',
  },
  {
    name: 'Better Selective Combat',
    startYear: '2026',
    category: 'Mod',
    description:
      'Weapon-by-weapon control over Better Combat, with personal toggles and server commands. I built the selection and configuration features for players and administrators, then expanded support across Minecraft versions and the Fabric, Forge and NeoForge loaders.',
    url: 'https://github.com/wechirok/better-selective-combat',
  },
  {
    name: 'Renice Cubed',
    group: reniceGroup,
    startYear: '2024',
    category: 'Modpack',
    description:
      'A Fabric modpack combining performance and graphics improvements with building tools and everyday conveniences. As its maintainer, I choose and configure the mods, tune keybindings, resolve compatibility issues and prepare releases for the latest game versions. I also look after the project’s wiki.',
    wiki: 'https://renice-cubed.gitbook.io/wiki',
    url: 'https://github.com/ReniceMC/renice-cubed',
  },
  {
    name: 'Renice Squared',
    group: reniceGroup,
    startYear: '2026',
    category: 'Modpack',
    description:
      'My official fork of Renice Cubed leaves out features that give players a gameplay advantage while retaining performance and visual improvements. I adapt the mod selection and defaults, update dependencies and prepare releases alongside Cubed for the supported Minecraft versions.',
    url: 'https://github.com/ReniceMC/renice-squared',
  },
  {
    name: 'Do U Know De Y',
    startYear: '2026',
    category: 'Mod',
    description:
      'A powerful experimental mod for fast flight that aims to reduce server load. It’s highly unstable. Above a configurable altitude, players, Sable ships, and other entities stop triggering terrain loading and generation along their route. Machinery on board keeps running, and terrain loads again on descent.',
    url: 'https://github.com/wechirok/do-u-know-de-y',
  },
  {
    name: 'Shelley',
    group: communityGroup,
    startYear: '2025',
    category: 'Discord Bot',
    description:
      'Quite literally the soul of our Discord server. Shelley awards points for text and voice activity. In our community, her voice activity tracking has worked more efficiently and reliably than larger bots. There are also leaderboards and a dedicated bridge between Minecraft chat and Discord. It automates plenty of other things too, but the full list would be far too long to put here. I host Shelley myself and handle all updates, maintenance and troubleshooting.',
    url: 'https://github.com/METHADRENALINE/Shelley',
  },
  {
    name: 'SMP & Creative',
    group: communityGroup,
    startYear: '2023',
    category: 'PaperMC plugins, resources',
    description:
      'We won’t wipe the world. It’s nearly four years old as I write this, and I plan to keep the servers running to the very end. I host the SMP and Creative servers on my own hardware and handle maintenance and backups. I built the cross-server chat and designed a shared PostgreSQL database that keeps player settings and cosmetics consistent across servers.',
    url: 'https://github.com/METHADRENALINE/SMP-Creative',
  },
  {
    name: 'SCP: SL server',
    group: communityGroup,
    startYear: '2026',
    category: 'Server plugins',
    description:
      'This is our group’s only public project. Anyone can join a round (unless you’ve been banned, of course). We build server plugins that let players decide how a round plays out. They can stick with the game’s usual rules or vote for one of our custom modes, like facility-wide hide-and-seek or a round with perks. Our plugins add mechanics, items, and objects you won’t find on other servers. We build them ourselves. Even longtime players have told us they’ve never played rounds quite like ours.',
    url: 'https://github.com/METHADRENALINE/SCP-SL',
  },
  {
    name: 'Bizarre Machinery',
    group: communityGroup,
    startYear: '2026',
    category: 'Modpack',
    description:
      'A Minecraft modpack built around Create, its add-ons, and magic. I run the server and help the team pick mods that feel at home in the pack. I test which versions run reliably together. A friend of mine writes the KubeJS scripts. We all work on the pack together and love playing it.',
    url: 'https://github.com/METHADRENALINE/bizarre-machinery',
  },
] as const;

// Public profile URLs from https://github.com/wechirok/Wechirok/blob/main/README.md.
export const profiles = [
  {
    name: 'Ko-fi',
    icon: 'kofi',
    description: 'Support my work.',
    url: 'https://ko-fi.com/wechirok',
  },
  {
    name: 'GitHub',
    icon: 'github',
    description: 'Code, projects and issues.',
    url: 'https://github.com/wechirok',
  },
  {
    name: 'Modrinth',
    icon: 'modrinth',
    description: 'Modding projects.',
    url: 'https://modrinth.com/user/Wechirok',
  },
  {
    name: 'CurseForge',
    icon: 'curseforge',
    description: 'Another place for modding projects.',
    url: 'https://www.curseforge.com/members/wechirok',
  },
  {
    name: 'Crowdin',
    icon: 'crowdin',
    description: 'Localization and translation contributions.',
    url: 'https://crowdin.com/profile/katzeyoru',
  },
  {
    name: 'Weblate',
    icon: 'weblate',
    description:
      'Another place for localization and translation contributions.',
    url: 'https://hosted.weblate.org/user/wechirok/',
  },
  {
    name: 'Discord',
    icon: 'discord',
    description: 'A place to get in touch.',
    url: 'https://discord.com/users/526310915549691905',
  },
  {
    name: site.email,
    icon: 'mail',
    description: 'Send me an email.',
    url: `mailto:${site.email}`,
  },
] as const;

export const notFound = {
  title: 'Page not found',
  heading: 'Nothing here, stranger',
  description:
    'That page may have moved, or the address might be a little off.',
  link: 'Back to my personal space',
};

export const preferences = {
  language: 'Language',
  theme: 'Theme',
  dark: 'Dark',
  light: 'Light',
};
