import { Project } from '../../models/project.model';

export const scaffoldlm: Project = {
  slug: 'scaffoldlm',
  name: 'ScaffoldLM',
  tagline:
    'A structured language for vibe coding, powered by compiler technology. Automatically builds prompts, fetches contexts, and efficiently deploys agents in parallel.',
  description:
    'ScaffoldLM applies compiler technology to vibe coding, so that AI resources go toward the work that actually needs ' +
    'them. Instead of chatting with an AI, you write a script that lays out what you want: the features, the data, the ' +
    'technologies you care about, and the rules the result has to follow. ScaffoldLM compiles that structured script into ' +
    'a plan, hands the work to AI coding agents, and checks what comes back.\n' +
    'Building something large through a chat window tends to fall apart over time. The reasons behind a ' +
    'project end up scattered across old conversations, the AI forgets what was already settled, and a small request can ' +
    'quietly change something that used to work. Additionally, it can be hard to effectively parallelize work across agents, as they frequently ' +
    'clash with each other and create conflicts. With ScaffoldLM, the script is the lasting record of the project. ' +
    'Anyone can read it to see what the software is supposed to do, and changing the software starts with changing the script.\n' +
    'Compilers have spent decades getting good at avoiding wasted work, and ScaffoldLM brings the same discipline to AI. ' +
    'It catches mistakes in a script before any AI is involved, rebuilds only what a change affects, gives each agent the ' +
    'context its task calls for, and works out what can safely be done at the same time. Planning costs nothing, because ' +
    'the compiler does it instead of a model. The AI\'s time and tokens are saved for writing and checking code.\n' +
    'You can be as exact or as loose as you like. Some parts can be spelled out word for word, others can be left as ' +
    'preferences, and anything you have no opinion on can be marked as an open decision. The AI settles those, and its ' +
    'choices are remembered so they don\'t change from one build to the next. If you don\'t like one, you can ask for ' +
    'another or replace it with your own.\n' +
    'You see the plan and an estimate of its cost before anything runs, and you can set a budget or have it stop for your ' +
    'review along the way. Afterward, the finished work is graded against the script, so you find out what does and doesn\'t hold ' +
    'up instead of having to take the AI\'s word for it.\n' +
    'ScaffoldLM is a work in progress. It can already take a project from a script to checked, working code, and I\'m ' +
    'still adding to both the language and the tools around it.',
  technologies: ['AI Agents', 'Developer Tools', 'Language Design', 'LLM Integration', 'Code Generation', 'Rust', 'Compilers'],
  highlights: [
    {
      title: 'Builds only what changed',
      description:
        'Editing one feature doesn\'t mean regenerating the whole project. ScaffoldLM works out which parts a change ' +
        'touches, including the ones that depend on it, and leaves everything else alone. Small edits ' +
        'stay small, in time and in cost.',
    },
    {
      title: 'Grows with your script',
      description:
        'A script isn\'t a one-time prompt. You can keep changing it between runs, and ScaffoldLM compares the new version ' +
        'with what has already been built to figure out exactly what was added, changed, moved, or removed. It then ' +
        'works out the steps that take the project from its current implementation to the new one, and gives the agents ' +
        'instructions for making that change instead of starting over. Earlier decisions carry forward, so a project can be ' +
        'built up one revision at a time.',
    },
    {
      title: 'Catches mistakes before they cost anything',
      description:
        'Scripts are checked the way a compiler checks code. Errors, broken references, and conflicting rules are pointed ' +
        'out right where they are, before an agent spends any time on them.',
    },
    {
      title: 'Checks its own work',
      description:
        'A script can say how to tell whether each part is right, and every build is graded on it. When you spot a ' +
        'problem yourself, you can flag it in plain words. ScaffoldLM has it fixed, confirms the fix, and keeps ' +
        'checking for that problem from then on.',
    },
    {
      title: 'Respects code written by hand',
      description:
        'You can still open the code and change it yourself. ScaffoldLM notices, and asks what to do before it ' +
        'rebuilds that part. You can also claim parts of a project as your own, and the AI won\'t edit them.',
    },
    {
      title: 'Puts a team of agents to work',
      description:
        'Larger projects can be split between several AI agents working at the same time, each with its own role. The work ' +
        'is scheduled so that they don\'t get in each other\'s way. You choose which AI models fill those roles, so simple ' +
        'jobs can go to cheaper models or ones running on your own hardware.',
    },
    {
      title: 'Explains what went wrong',
      description:
        'When a build fails or the finished program misbehaves, ScaffoldLM can investigate, explain the cause, and ' +
        'suggest changes to the script. It can also keep trying fixes until the problem is gone.',
    },
    {
      title: 'Shareable building blocks',
      description:
        'Rules, instructions, and tools that are useful in more than one project can be packaged up and reused. ' +
        'Packages from outside a project have to be approved before they are used in a build.',
    },
    {
      title: 'ScaffoldLM Studio: a visual way to build',
      description:
        'Studio is the graphical interface I built for ScaffoldLM. Scripts are put together by dragging parts into place, on ' +
        'a computer or a phone, and can be switched to plain text at any time. As a script takes shape, Studio points out ' +
        'mistakes and shows exactly what a build would do, before any AI is used. It runs on XSTD, my development platform: ' +
        'Fleet opens the projects on all of my machines, supplies the AI providers, and runs the builds, Depot puts Studio ' +
        'on my phone, and Kit provides the interface. There is also an editor extension for people who would rather type.',
    },
  ],
  conciseHighlights: [
    {
      title: 'Compiler-Driven AI Development',
      description: 'Compiles scripts into plans for AI agents, rebuilding only what a change affects to save time and tokens.',
    },
    {
      title: 'Efficient Parallel Agents',
      description: 'Gives each agent the context its task needs, and schedules work so that agents don\'t conflict with each other.',
    },
    {
      title: 'Developer Control',
      description: 'Shows plans and cost estimates up front, grades every build against its script, and protects code written by hand.',
    },
  ],
  date: '2026-12-26',
  featured: true,
  status: 'in-progress',
};
