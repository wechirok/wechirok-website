import * as en from './en';
export { communityGroup, reniceGroup } from './en';
export const reniceGroupDescription =
  'Unter dem Namen ReniceMC pflege ich zwei Fabric-Modpacks für Minecraft. Beide verbessern die Leistung und die Grafik. Cubed bietet zusätzliche Spielfunktionen. In Squared bleiben nur die, die keinen spielerischen Vorteil bringen.';
export const communityGroupDescription =
  'Ich leite eine private Community im kleinen Kreis. Wir nehmen unser Vergnügen gerade ernst genug, um uns dafür ein ganzes Ökosystem zu bauen. Eigene Spielserver, Minecraft-Modpacks, Bots und alles, was dazugehört.';

export const site = {
  ...en.site,
  language: 'de',
  description:
    'Alles, was ihr über mich und meine Projekte wissen wolltet (oder auch nicht)!',
  skipLink: 'Zum Inhalt springen',
};

export const footer = {
  development: 'Entwicklung',
  translations: 'Übersetzungen',
  contact: 'Kontakt & Support',
  source: 'Der Quellcode meiner Website ist öffentlich!',
};

export const introduction = {
  greeting: 'Hallo!',
  heading: 'Ich bin Artur Vechir',
  description: 'Ich entwickle Projekte und betreue Systeme.',
};

export const navigation = {
  label: 'Navigation',
  menu: 'Menü',
  home: 'Startseite',
};

export const sections = {
  about: {
    title: 'Über mich',
    description:
      'Ein bisschen über Wechirok und das, womit ich mich beschäftige.',
    paragraphs: [
      'Ich bin Artur Vechir, manchmal auch als Wechirok / Katzeyoru bekannt. Meine Interessen drehen sich um Systemadministration, Software und Infrastruktur, vor allem aus Neugier darauf, wie Dinge funktionieren, dem Wunsch, etwas Neues auszuprobieren, und der Suche nach Möglichkeiten, das Gelernte in eigenen Projekten anzuwenden.',
      'Ein großer Teil meiner Erfahrung stammt aus eigenen Projekten und dem Betrieb meines Homelabs. Dazu gehören selbst gehostete Dienste, Bots und Spielserver, wobei ich darauf achte, wie alles eingerichtet, konfiguriert, gewartet und gesichert wird. Neben Infrastruktur beschäftige ich mich auch mit Minecraft-Modding und Modpacks, wirke an ukrainischen Lokalisierungsprojekten mit und bearbeite gelegentlich Fotos, Videos und Audio.',
    ],
  },
  work: {
    title: 'Was ich mache',
    description:
      'Systemadministration, Software, Lokalisierung, Design, Video und Audio.',
    paragraphs: [
      'Ein paar Themen, zu denen ich bei meinen Projekten und Hobbys immer wieder zurückkomme.',
    ],
  },
  projects: {
    title: 'Projekte',
    description: 'Minecraft-Mods, Modpacks und Community-Tools von Wechirok.',
    paragraphs: ['Eigene Hobbyprojekte, Modding und ein paar Tools.'],
  },
};

const translationCopy = {
  'Prism Launcher': {
    category: 'Launcher',
    description:
      'Ein quelloffener Minecraft-Launcher zur Verwaltung von Instanzen, Konten und Mods.',
  },
  'Fabulously Optimized': {
    category: 'Modpack',
    description:
      'Ein Minecraft-Modpack mit Fokus auf Performance und Grafikverbesserungen, aka eine OptiFine-Alternative.',
  },
} satisfies Record<
  (typeof en.translationContributions.projects)[number]['name'],
  { category: string; description: string }
>;
export const translationContributions = {
  title: 'Meine Übersetzungsbeiträge',
  description:
    'Bei einigen Projekten helfe ich mit der ukrainischen Lokalisierung.',
  projects: en.translationContributions.projects.map((project) => ({
    ...project,
    ...translationCopy[project.name],
  })),
};

export const toolkit = {
  ...en.toolkit,
  title: 'Werkzeuge',
  description: 'Was ich früher verwendet habe / heute verwende.',
  items: en.toolkit.items.map((item) => {
    const [technology] = item.technologies;
    if (technology.icon === 'bot') {
      return {
        technologies: [{ ...technology, name: 'KI-Agenten' }],
        details: 'Claude und Codex zum Programmieren',
      };
    }
    return technology.icon === 'csharp'
      ? {
          ...item,
          details: 'Plugins für SCP SL: EXILED, LabAPI, Harmony',
        }
      : item;
  }),
};

const workCopy = {
  server: {
    title: 'Systeme & Infrastruktur',
    description:
      'Linux-Administration, Serverinfrastruktur, Automatisierung und Datenbanken.',
  },
  'code-xml': {
    title: 'Software & Modding',
    description:
      'Kleine Tools, Discord-Integrationen, Minecraft-Mods, Modpacks und Serverinhalte.',
  },
  languages: {
    title: 'Lokalisierung',
    description:
      'Ich helfe bei Softwareübersetzungen ins Ukrainische, damit mehr Menschen die Projekte nutzen können.',
  },
  palette: {
    title: 'Design & Medien',
    description:
      'Grafikdesign, Foto- und Posterbearbeitung, Videoschnitt, Animation und Audiobearbeitung.',
  },
} satisfies Record<
  (typeof en.workAreas)[number]['icon'],
  { title: string; description: string }
>;
export const workAreas = en.workAreas.map((area) => ({
  ...area,
  ...workCopy[area.icon],
}));

export const combatComparison = {
  on: 'An',
  off: 'Aus',
  description:
    'Dieselbe Waffe mit aktiviertem Better Combat links und deaktiviertem Better Combat rechts.',
};

export const projectActivity = {
  present: 'heute',
};

export const projectAttribution = {
  forkOf: 'Ein Fork von',
};

export const projectActions = {
  website: 'Website',
  wiki: 'Wiki',
  repository: 'Repository',
  downloads: 'Downloads',
  lastAvailable: 'Zuletzt verfügbare Anzahl',
  loading: 'Downloadzahl wird geladen',
  unavailable: 'Nicht verfügbar',
};

const projectCopy = {
  'Renice Cubed': {
    category: 'Modpack',
    description:
      'Ein Fabric-Modpack, das Performance- und Grafikverbesserungen mit Bauhilfen und mehr Komfort beim Spielen verbindet. Als Maintainer wähle ich die Mods aus, konfiguriere sie, passe Tastenbelegungen an, behebe Kompatibilitätsprobleme und bereite Releases für die neuesten Spielversionen vor. Auch das Wiki des Projekts betreue ich.',
  },
  'Renice Squared': {
    category: 'Modpack',
    description:
      'Mein offizieller Fork von Renice Cubed verzichtet auf Funktionen, die Spielern einen spielerischen Vorteil verschaffen, und behält Performance- und Grafikverbesserungen bei. Dafür passe ich die Modauswahl und Standardeinstellungen an, aktualisiere Abhängigkeiten und bereite parallel zu Cubed Releases für die unterstützten Minecraft-Versionen vor.',
  },
  'Renice Shot': {
    category: 'Mod',
    description:
      'Hochauflösende Minecraft-Screenshots mit einstellbarer Ausgabegröße, verschiedenen Formaten und optional ausgeblendetem HUD. Ich passe den Fabric-Mod an neue Spielversionen an, behebe Probleme des Originals und ergänze',
    featureLabel: 'nützliche neue Funktionen',
  },
  'Better Selective Combat': {
    category: 'Mod',
    description:
      'Better Combat für jede Waffe einzeln steuern, mit persönlichen Schaltern und Serverbefehlen. Ich habe die Auswahl- und Einstellungsfunktionen für Spieler und Administratoren umgesetzt und anschließend die Unterstützung auf weitere Minecraft-Versionen sowie Fabric, Forge und NeoForge ausgeweitet.',
  },
  Nekogenix: {
    category: 'Mod',
    description:
      'Ein NeoForge-Mod, der dir die Fähigkeiten und biologischen Eigenschaften einer Katze verleiht. Dadurch verändert sich dein Minecraft-Erlebnis und du entdeckst das Spiel aus einer völlig anderen Perspektive. Mit Laborausrüstung stellst du die Injektion her, die deine Verwandlung auslöst. Ich betreue das Projekt gemeinsam mit meinem besten Freund, der ebenfalls Entwickler ist. Außerdem entwickle ich die Website des Mods und schreibe das Wiki dazu.',
  },
  'Do U Know De Y': {
    category: 'Mod',
    description:
      'Eine leistungsstarke experimentelle Mod, die den Server bei schnellen Flügen entlasten soll. Sie läuft derzeit sehr instabil. Ab einer einstellbaren Höhe lädt oder erzeugt der Server für Spieler, Sable-Schiffe und andere Entitäten keine Gelände-Chunks mehr. Die Maschinen an Bord laufen weiter, und im Sinkflug wird das Gelände wieder geladen.',
  },
  Shelley: {
    category: 'Discord-Bot',
    description:
      'Buchstäblich die Seele unseres Discord-Servers. Shelley vergibt Punkte für Aktivität in Text- und Sprachkanälen. Bei uns hat die Erfassung der Sprachaktivität effizienter und zuverlässiger funktioniert als bei größeren Bots. Dazu kommen Ranglisten und eine eigene Verbindung zwischen Minecraft-Chat und Discord. Vieles andere läuft ebenfalls automatisch, aber die vollständige Liste wäre für diese Seite viel zu lang. Ich hoste Shelley selbst und kümmere mich um den gesamten Betrieb, von Updates bis zur Fehlerbehebung.',
  },
  'SMP & Creative': {
    category: 'PaperMC-Plugins, Ressourcen',
    description:
      'Bei uns wird es keinen Weltreset geben. Während ich das schreibe, ist unsere Welt schon fast vier Jahre alt. Ich will die Server bis zum Schluss weiterbetreiben. Die SMP- und Creative-Server laufen bei mir zu Hause auf eigener Hardware. Ich kümmere mich um Wartung und Backups, habe den serverübergreifenden Chat eingerichtet und eine gemeinsame PostgreSQL-Datenbank für Spielereinstellungen und kosmetische Gegenstände entworfen.',
  },
  'SCP: SL server': {
    category: 'Server-Plugins',
    description:
      'Das ist das einzige öffentliche Projekt unserer Gruppe. Hier können alle mitspielen (außer natürlich, ihr wurdet gebannt). Wir entwickeln Server-Plugins, mit denen die Spieler selbst entscheiden, wie eine Runde abläuft. Sie können bei den gewohnten Spielregeln bleiben oder für einen unserer Spielmodi stimmen und zum Beispiel im ganzen Komplex Verstecken spielen oder eine Runde mit Perks starten. Unsere Plugins bringen Spielmechaniken, Gegenstände und Objekte ins Spiel, die es auf anderen Servern nicht gibt. Wir entwickeln sie selbst. Selbst langjährige Spieler haben uns erzählt, dass sie solche Runden sonst nirgends erlebt haben.',
  },
  'Bizarre Machinery': {
    category: 'Modpack',
    description:
      'Ein Minecraft-Modpack rund um Create, seine Erweiterungen und Magie. Ich betreibe den Server und suche mit dem Team Mods aus, die zum Thema und zur Atmosphäre des Packs passen. Dann teste ich, welche Versionen zusammen stabil laufen. Ein Freund von mir schreibt die KubeJS-Skripte. Wir entwickeln das Pack gemeinsam weiter und spielen es auch selbst gern.',
  },
} satisfies Record<
  (typeof en.projects)[number]['name'],
  { category: string; description: string; featureLabel?: string }
>;
export const projects = en.projects.map((project) => ({
  ...project,
  ...projectCopy[project.name],
}));

const profileDescriptions = {
  'Ko-fi': 'Meine Arbeit unterstützen.',
  GitHub: 'Code, Projekte und Issues.',
  Crowdin: 'Beiträge zu Lokalisierungen und Übersetzungen.',
  Weblate:
    'Noch ein Ort, an dem ich bei Lokalisierungen und Übersetzungen mithelfe.',
  Modrinth: 'Modding-Projekte.',
  CurseForge: 'Noch ein Ort für Modding-Projekte.',
  Discord: 'Hier kannst du mich erreichen.',
  [en.site.email]: 'Schreib mir eine E-Mail.',
} satisfies Record<(typeof en.profiles)[number]['name'], string>;
export const profiles = en.profiles.map((profile) => ({
  ...profile,
  description: profileDescriptions[profile.name],
}));

export const notFound = {
  title: 'Seite nicht gefunden',
  heading: 'Hier gibt’s nichts, Fremder',
  description:
    'Vielleicht ist die Seite umgezogen oder die Adresse stimmt nicht ganz.',
  link: 'Zurück zu meiner Ecke im Netz',
};

export const preferences = {
  language: 'Sprache',
  theme: 'Darstellung',
  dark: 'Dunkel',
  light: 'Hell',
};
