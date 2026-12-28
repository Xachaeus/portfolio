import { Project } from '../../models/project.model';

export const scaffoldlm: Project = {
  slug: 'scaffoldlm',
  name: 'ScaffoldLM',
  tagline:
    'A structured language for vibe coding, powered by compiler technology. Automatically builds prompts, fetches contexts, and efficiently deploys agents in parallel.',
  description:
    'ScaffoldLM is a way to build software with AI by describing the project instead of chatting about it. You write ' +
    'down what you want: the features, the data, the technologies you care about, and the rules the result has to ' +
    'follow. ScaffoldLM turns that description into a plan, hands the work to AI coding agents, and checks what comes back.\n' +
    'Building something large through a chat window tends to fall apart over time. The reasons behind a ' +
    'project end up scattered across old conversations, the AI forgets what was already settled, and a small request can ' +
    'quietly change something that used to work. With ScaffoldLM, the description is the lasting record of the project. ' +
    'Anyone can read it to see what the software is supposed to do, and changing the software starts with changing the description.\n' +
    'You can be as exact or as loose as you like. Some parts can be spelled out word for word, others can be left as ' +
    'preferences, and anything you have no opinion on can be marked as an open decision. The AI settles those, and its ' +
    'choices are remembered so they don\'t change from one build to the next. If you don\'t like one, you can ask for ' +
    'another or replace it with your own.\n' +
    'When the description changes, only the parts of the project affected by that change are worked on. You see the plan ' +
    'and an estimate of its cost before anything runs, and you can set a budget or have it stop for your review along the ' +
    'way. Afterward, the finished work is graded against the description, so you find out what does and doesn\'t hold ' +
    'up instead of having to take the AI\'s word for it.\n' +
    'ScaffoldLM is a work in progress. It can already take a project from a description to checked, working code, and I\'m ' +
    'still adding to both the language and the tools around it.',
  technologies: ['AI Agents', 'Developer Tools', 'Language Design', 'LLM Integration', 'Code Generation'],
  highlights: [
    {
      title: 'Builds only what changed',
      description:
        'Editing one feature doesn\'t mean regenerating the whole project. ScaffoldLM works out which parts a change ' +
        'touches, including the ones that depend on it, and leaves everything else alone.',
    },
    {
      title: 'Checks its own work',
      description:
        'A description can say how to tell whether each part is right, and every build is graded on it. When you spot a ' +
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
        'Larger projects can be split between several AI agents working at the same time, each with its own role. You ' +
        'choose which AI models fill those roles, including ones running on your own hardware.',
    },
    {
      title: 'Explains what went wrong',
      description:
        'When a build fails or the finished program misbehaves, ScaffoldLM can investigate, explain the cause, and ' +
        'suggest changes to the description. It can also keep trying fixes until the problem is gone.',
    },
    {
      title: 'Shareable building blocks',
      description:
        'Rules, instructions, and tools that are useful in more than one project can be packaged up and reused. ' +
        'Packages from outside a project have to be approved before they are used in a build.',
    },
    {
      title: 'A visual way to build',
      description:
        'ScaffoldLM Studio lets you put a description together by dragging parts into place, on a computer or a phone, ' +
        'and shows what would be built as you go. There is also an editor extension for people who would rather type.',
    },
  ],
  conciseHighlights: [
    {
      title: 'Description-Driven Development',
      description: 'Lets developers describe software in a purpose-built language and has AI agents build it, updating only what a change affects.',
    },
    {
      title: 'Verified Results',
      description: 'Grades every build against its description, and turns reported problems into lasting checks.',
    },
    {
      title: 'Developer Control',
      description: 'Shows plans and cost estimates up front, remembers design decisions, and protects code written by hand.',
    },
  ],
  date: '2026-12-26',
  featured: true,
  status: 'in-progress',
};
