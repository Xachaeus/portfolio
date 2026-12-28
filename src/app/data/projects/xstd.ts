import { Project } from '../../models/project.model';

export const xstd: Project = {
  slug: 'xstd',
  name: 'XSTD',
  tagline:
    'A personal standard library and ecosystem: a set of apps, tools, and shared parts that make my microcluster work as one system.',
  description:
    'XSTD is an all-in-one platform for hobby development. It\'s an ecosystem of connected applications that cover the ' +
    'whole life of a project: building it, running it, keeping an eye on it, and putting it on the devices I use.\n' +
    'Hobby projects tend to waste the resources behind them. One computer struggles while others sit idle, a long job ' +
    'needs someone at the desk to watch it, and every new idea begins with the same setup work. XSTD puts all of that ' +
    'hardware and effort to better use. Work can run on whichever machine suits it, jobs can be started and checked from ' +
    'anywhere, and a new project begins with the setup already done.\n' +
    'Four applications make up the ecosystem. Fleet controls the machines and everything running on them, Depot creates ' +
    'apps and delivers them to my devices, Kit gives those apps their interface, and Orbit puts my screens into XR ' +
    'glasses. Each one is useful by itself, but the real advantage is in how they connect. An app made with Depot can ' +
    'get its look from Kit, run on a machine that Fleet manages, use an AI model hosted on another, and be checked on ' +
    'from my phone or glasses.\n' +
    'Connecting AI is just as simple. Fleet stands between my software and every AI provider I use, local or cloud, so powering a ' +
    'project with AI is trivial. There are no API keys to pass around and no chat formats to adapt to. An app just asks for a ' +
    'model, and Fleet takes care of the rest.\n' +
    'Privacy is built in. XSTD runs on hardware I own, and its control panel can only be opened from my own devices.\n' +
    'Separate software can be built on top of the platform. One example is Visor, my heads-up display for XR glasses, which is ' +
    'its own project powered by XSTD and Orbit. Another is ScaffoldLM Studio, the graphical interface I built for ScaffoldLM, ' +
    'which runs with Fleet, Depot, and Kit.\n' +
    'XSTD is a work in progress, and new pieces are still being added to every part of it.',
  technologies: ['Developer Tools', 'Self-Hosting', 'Local AI', 'XR', 'Design Systems', 'Device Management', 'Mobile'],
  highlights: [
    {
      title: 'Development on the go',
      description:
        'Programming doesn\'t have to stop when I leave my desk. From a phone, I can start a build, follow its output, ' +
        'edit a file, try out a project while it runs, or hand a task to an AI coding session. When a job fails or ' +
        'something needs an answer, I get a notification.',
    },
    {
      title: 'Local AI clusters',
      description:
        'XSTD makes it simple to turn a group of ordinary computers into a private AI cluster. Models run on whichever ' +
        'machines can handle them, and their status, speed, and usage are all visible in one place. Several models can ' +
        'be available at once, each doing the job it\'s best at.',
    },
    {
      title: 'Any AI provider, one connection',
      description:
        'Every AI provider comes with its own keys, its own chat format, and its own quirks. Fleet hides all of that. I ' +
        'set a provider up once, whether it\'s a model on my own hardware or a cloud service, and from then on my apps ' +
        'only need to know its name. They never handle an API key or token, and never have to adapt to a different chat ' +
        'format. Switching an app to another provider is as simple as choosing a different name, and changing what\'s ' +
        'behind a name updates every app that uses it. If a provider stops working, Fleet can pinpoint the cause.',
    },
    {
      title: 'Fleet: every machine in one place',
      description:
        'Fleet is a single control panel for all of my computers. It shows what each one is doing, and lets me start, ' +
        'stop, and schedule jobs, keep services running, open files and terminals, and move a project from one machine to ' +
        'another. Adding a new computer takes one command.',
    },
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
      title: 'Orbit: screens without monitors',
      description:
        'Orbit places virtual screens in the space around me through XR glasses. Windows from my PC can float wherever I ' +
        'put them, at any size, and stay there as I look around. It works with a PC or with just a phone.',
    },
    {
      title: 'In action: ScaffoldLM Studio',
      description:
        'Studio is the graphical interface I built for ScaffoldLM, my language for building software with AI agents, and it ' +
        'shows what the platform makes possible. Kit provides its interface, Depot puts it on my phone, and Fleet connects ' +
        'it to every project, machine, and AI provider I have. I can put a script together by dragging parts into place on ' +
        'my phone, choose which AI models do the work, and start the build on a machine at home.',
    },
  ],
  conciseHighlights: [
    {
      title: 'All-in-One Ecosystem',
      description: 'Connects apps for building software, running and monitoring jobs, and controlling every machine from a phone.',
    },
    {
      title: 'Effortless AI Integration',
      description: 'Connects any app to local or cloud AI models by name, with no API keys or chat formats to handle.',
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
