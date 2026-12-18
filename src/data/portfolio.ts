export interface SkillItemDetail {
  name: string;
  contextTag: string;
  implementationNote: string;
}

export interface SkillCategory {
  id: 'languages' | 'frontend' | 'backend' | 'tools' | 'core';
  label: string;
  summary: string;
  items: SkillItemDetail[];
  lightColor: string;
  darkColor: string;
}

export interface ProjectItem {
  id: 'smarthelpdesk' | 'iris-knn' | 'hotel-booking';
  title: string;
  year: string;
  subtitle: string;
  stack: string[];
  secondaryStack?: string[];
  summary: string;
  highlights: string[];
  outcome: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  type: string;
  highlights: string[];
  stack: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  scoreLabel: string;
  scoreValue: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  where: string;
  detail: string;
  badge: string;
}

export const PORTFOLIO_DATA = {
  identity: {
    name: 'Laveena Gupta',
    firstName: 'Laveena',
    lastName: 'Gupta',
    headlineRole: 'Full Stack Developer',
    subRole: 'B.Tech CSE, 2023–2027',
    location: 'Jaipur, Rajasthan',
    portraitSrc: '/images/laveena.jpg',
    objective:
      'Motivated B.Tech CSE student with a strong academic record and practical experience building full-stack web applications. Skilled in frontend and backend development, API integration, and database management. Seeking to contribute as a Full Stack Developer through hands-on problem solving and product development.',
  },
  contact: {
    phoneDisplay: '+91-8005834739',
    phoneHref: 'tel:+918005834739',
    email: 'glaveena29@gmail.com',
    emailHref: 'mailto:glaveena29@gmail.com',
    // Paste your profile links here whenever you want them shown in the footer
    linkedinUrl: '',
    githubUrl: '',
  },
  quickFacts: [
    { value: '9.44', label: 'CGPA at SKIT Jaipur' },
    { value: '100+', label: 'DSA problems on LeetCode & GFG' },
    { value: '86.7%', label: 'KNN accuracy on Iris dataset' },
    { value: '30%', label: 'fewer steps in hotel booking flow' },
  ],
  skills: [
    {
      id: 'languages',
      label: 'Languages',
      summary: 'C and C++ for problem-solving speed; JavaScript across the browser and server.',
      lightColor: '#a63a2b',
      darkColor: '#d96248',
      items: [
        {
          name: 'C',
          contextTag: 'Foundations',
          implementationNote: 'Used for pointers, memory layout, and core systems coursework.',
        },
        {
          name: 'C++',
          contextTag: 'DSA & STL',
          implementationNote: 'My primary language for 100+ LeetCode and GFG problems using STL, recursion, and binary search.',
        },
        {
          name: 'JavaScript',
          contextTag: 'Web & ML UI',
          implementationNote: 'Built interactive UI modules at Bussibees Ed.Tech, multi-step booking logic, and the Iris web interface.',
        },
      ],
    },
    {
      id: 'frontend',
      label: 'Frontend',
      summary: 'Responsive, accessible interfaces that stay consistent across screen sizes.',
      lightColor: '#2d4a36',
      darkColor: '#8fb573',
      items: [
        {
          name: 'HTML',
          contextTag: 'Markup',
          implementationNote: 'Structured the 5-page Hotel Booking site and 2+ production web modules during internships.',
        },
        {
          name: 'CSS',
          contextTag: 'Styling & Fixes',
          implementationNote: 'Debugged and fixed 10+ frontend layout issues at Bussibees Ed.Tech to stabilize the UI.',
        },
        {
          name: 'Bootstrap',
          contextTag: 'Responsive Grid',
          implementationNote: 'Shipped 3+ cross-device pages at SKIT Jaipur and the hospitality listing pages.',
        },
        {
          name: 'React',
          contextTag: 'UI State',
          implementationNote: 'Built the SmartHelpDesk frontend for raising, sorting, and tracking support tickets.',
        },
        {
          name: 'Tailwind CSS',
          contextTag: 'Styling System',
          implementationNote: 'Styled the SmartHelpDesk ticket queues, status badges, and prioritization dashboard.',
        },
      ],
    },
    {
      id: 'backend',
      label: 'Backend & Database',
      summary: 'API routes, ticket workflows, and structured relational schemas.',
      lightColor: '#b08230',
      darkColor: '#d4a853',
      items: [
        {
          name: 'Node.js',
          contextTag: 'Server Runtime',
          implementationNote: 'Powers the SmartHelpDesk backend handling ticket lifecycle and status transitions.',
        },
        {
          name: 'Express.js',
          contextTag: 'REST APIs',
          implementationNote: 'Wrote Express routes to categorize, prioritize, and update support tickets cleanly.',
        },
        {
          name: 'MySQL',
          contextTag: 'Relational DB',
          implementationNote: 'Managed hotel listings, room availability details, and customer reservation data.',
        },
      ],
    },
    {
      id: 'core',
      label: 'Core Computer Science',
      summary: 'Coursework that backs up day-to-day engineering decisions.',
      lightColor: '#365f6b',
      darkColor: '#6ba3b5',
      items: [
        {
          name: 'DSA',
          contextTag: 'Algorithms',
          implementationNote: 'Solved 100+ problems covering arrays, strings, binary search, recursion, and STL.',
        },
        {
          name: 'OOPs',
          contextTag: 'Code Structure',
          implementationNote: 'Applied clean abstraction and modular entity design across C++ and backend code.',
        },
        {
          name: 'DBMS',
          contextTag: 'Data Modeling',
          implementationNote: 'Designed normalized tables and relational queries for the Hotel Booking web app.',
        },
        {
          name: 'OS',
          contextTag: 'Systems',
          implementationNote: 'Studied process scheduling, memory management, and concurrency fundamentals.',
        },
        {
          name: 'Computer Networks',
          contextTag: 'Protocols',
          implementationNote: 'Applied HTTP request/response lifecycles and status codes when integrating APIs.',
        },
      ],
    },
    {
      id: 'tools',
      label: 'Daily Tools',
      summary: 'Version control and local debugging workflow.',
      lightColor: '#6e5a49',
      darkColor: '#b99f89',
      items: [
        {
          name: 'GitHub',
          contextTag: 'Version Control',
          implementationNote: 'Collaborated on branches, PR workflows, and codebase history across team projects.',
        },
        {
          name: 'VS Code',
          contextTag: 'Editor',
          implementationNote: 'Daily driver for writing React, Node.js, C++, and debugging UI issues.',
        },
      ],
    },
  ] as SkillCategory[],
  projects: [
    {
      id: 'smarthelpdesk',
      title: 'SmartHelpDesk',
      year: '2026',
      subtitle: 'IT support ticket management system',
      stack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js'],
      summary:
        'An IT helpdesk platform where users can raise technical support requests, route them by category and priority, and follow live status updates from open to resolved.',
      highlights: [
        'Built ticket categorization and prioritization workflows so incoming support issues stay organized.',
        'Designed the Node.js & Express.js backend to manage ticket operations and keep user status updates clear.',
        'Currently expanding full-stack features with React, Vite, and Tailwind CSS.',
      ],
      outcome: 'Active 2026 full-stack build',
    },
    {
      id: 'iris-knn',
      title: 'Iris Flower Classification',
      year: 'Jul 2025',
      subtitle: 'KNN classifier & decision boundary visualization',
      stack: ['HTML', 'CSS', 'JavaScript'],
      secondaryStack: ['K-Nearest Neighbors', 'Matplotlib'],
      summary:
        'A machine learning classification project trained on 150+ samples to distinguish three Iris species, paired with feature-distribution and decision-boundary plots.',
      highlights: [
        'Trained a K-Nearest Neighbors model on 150+ samples, reaching 86.7% classification accuracy.',
        'Ran the full ML workflow: data preprocessing, train-test split, model training, and accuracy evaluation.',
        'Plotted feature distributions and decision boundaries in Matplotlib to interpret how the model separates classes.',
      ],
      outcome: '86.7% accuracy across 3 species',
    },
    {
      id: 'hotel-booking',
      title: 'Hotel Booking Website',
      year: 'Jul 2024',
      subtitle: '5-page responsive hospitality booking app',
      stack: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'MySQL'],
      summary:
        'A responsive 5-page web app covering hotel listings, room details, and a simplified multi-step booking flow backed by MySQL.',
      highlights: [
        'Built 5 responsive pages connecting curated hotel listings and room details to a multi-step reservation form.',
        'Trimmed redundant form friction to cut user booking steps by 30%, making checkout faster on mobile and desktop.',
      ],
      outcome: '30% fewer booking steps',
    },
  ] as ProjectItem[],
  experience: [
    {
      id: 'bussibees',
      role: 'Full Stack Intern',
      organization: 'Bussibees Ed.Tech Pvt. Ltd.',
      period: '2025',
      type: 'Internship',
      highlights: [
        'Developed 2+ web modules using HTML, CSS, and JavaScript, and debugged 10+ frontend issues to improve UI stability.',
        'Worked inside a full-stack team codebase, learning real project structure, Git workflows, and cross-team collaboration.',
      ],
      stack: ['HTML', 'CSS', 'JavaScript'],
    },
    {
      id: 'skit-intern',
      role: 'Web Developer Intern',
      organization: 'Swami Keshavanand Institute of Technology, Jaipur',
      period: '2024',
      type: 'Campus Internship',
      highlights: [
        'Built 3+ responsive web pages with HTML, CSS, and Bootstrap, tightening layout consistency across desktop and mobile viewports.',
      ],
      stack: ['HTML', 'CSS', 'Bootstrap'],
    },
  ] as ExperienceItem[],
  education: [
    {
      id: 'btech',
      degree: 'B.Tech in Computer Science',
      institution: 'Swami Keshwanand Institute of Technology, Jaipur',
      period: '2023 – 2027',
      scoreLabel: 'CGPA',
      scoreValue: '9.44',
    },
    {
      id: 'xii',
      degree: 'Class XII (CBSE)',
      institution: "Children's Academy Convent School, Alwar",
      period: '2022',
      scoreLabel: 'Score',
      scoreValue: '90%',
    },
    {
      id: 'x',
      degree: 'Class X (CBSE)',
      institution: 'St. Anselms Sr. Sec. School, Alwar',
      period: '2020',
      scoreLabel: 'Score',
      scoreValue: '89.6%',
    },
  ] as EducationItem[],
  achievements: [
    {
      id: 'dsa',
      title: '100+ DSA Problems Solved',
      where: 'LeetCode & GeeksforGeeks',
      detail:
        'Consistent practice across arrays, strings, binary search, recursion, and C++ Standard Template Library (STL).',
      badge: '100+ Solved',
    },
    {
      id: 'paniit',
      title: 'PAN IIT AI for Bharat Hackathon',
      where: 'Bengaluru',
      detail:
        'Represented college in Bengaluru and presented an AI-powered prototype focused on the fintech domain.',
      badge: 'National Finalist / Presenter',
    },
  ] as AchievementItem[],
};
