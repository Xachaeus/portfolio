import { Project } from '../../models/project.model';

export const xstd: Project = {
  slug: 'xstd',
  name: 'XSTD',
  tagline:
    'A personal standard library and ecosystem: a set of apps, tools, and shared parts that make my microcluster work as one system.',
  description:
    'XSTD is a personal standard library. Programming languages come with a standard library so that nobody has to rewrite ' +
    'the basics for every program. XSTD does the same for everything I build and every device I use: my computers, a ' +
    'small cluster at home, my phone, and a pair of XR glasses.\n' +
    'Every new project comes with the same chores. An app needs an interface, somewhere to run, a way to stay running, and ' +
    'a way to get onto my phone, and none of that has much to do with the idea behind it. XSTD solves those problems ' +
    'once. A new idea can start with a finished look, run on whichever machine suits it, and show up on my phone without ' +
    'going through an app store.\n' +
    'It is made of five parts, each useful by itself. Kit covers how apps look and behave, Depot gets them onto my ' +
    'devices, Fleet looks after the machines and whatever is running on them, Orbit puts my screens into XR glasses, and ' +
    'Visor is the heads-up display that goes with them. The parts also know about each other, so something running on a ' +
    'computer at home can be checked from the glasses, and an app built with Kit can show what my machines are doing.\n' +
    'It is also private. XSTD runs on hardware I own, and its control panel can only be opened from my ' +
    'own devices.\n' +
    'XSTD is a work in progress, and new pieces are still being added to every part of it.',
  technologies: ['Developer Tools', 'Self-Hosting', 'XR', 'Design Systems', 'Device Management', 'Mobile'],
  highlights: [
    {
      title: 'Kit: a shared look and feel',
      description:
        'Kit is the collection of interface parts, themes, and everyday logic that my apps are made from. It covers ' +
        'websites, phone apps, and Windows programs, adapts to the size of the screen, and lets each product have its own ' +
        'style without being rebuilt from nothing.',
    },
    {
      title: 'Depot: a personal app store',
      description:
        'Depot starts new apps, brings in existing ones, and installs them on my phone, watch, or PC. Once an app is ' +
        'installed, new versions reach the phone without it being plugged in, and never while the app is being used.',
    },
    {
      title: 'Fleet: every machine in one place',
      description:
        'Fleet is a control panel for my computers and the projects on them. I can start, stop, and schedule work, keep ' +
        'services running, open files and terminals, and move a project from one machine to another, all from a phone. It ' +
        'lets me know when something fails, and it can run AI coding sessions on any of the machines.',
    },
    {
      title: 'Orbit: screens without monitors',
      description:
        'Orbit places virtual screens in the space around me through XR glasses. Windows from my PC can float wherever I ' +
        'put them, at any size, and stay there as I look around. It works with a PC or with just a phone.',
    },
    {
      title: 'Visor: a heads-up display',
      description:
        'Visor shows the things I would normally take my phone out for, such as the time, upcoming events, messages, ' +
        'notifications, and the state of my machines. The layout is mine to arrange, and it can be controlled by hand, ' +
        'watch, or voice.',
    },
  ],
  conciseHighlights: [
    {
      title: 'Unified Personal Platform',
      description: 'Brings computers, a home cluster, phones, and XR glasses together as one self-hosted system.',
    },
    {
      title: 'Machine Management',
      description: 'Runs, schedules, monitors, and moves projects across machines from a single private control panel.',
    },
    {
      title: 'App Creation and Delivery',
      description: 'Provides shared interface parts for web, mobile, and Windows apps, and delivers apps and updates to personal devices.',
    },
  ],
  date: '2026-12-25',
  featured: true,
  status: 'in-progress',
};
