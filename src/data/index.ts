// ─── Portfolio Data ───────────────────────────────────────────────────────────

export const PERSON = {
  name: 'Saideep Sunil Gopale',
  title: 'MERN Stack Developer',
  tagline:
    'Aspiring Full Stack Developer building scalable web applications with clean, efficient code.',
  location: 'Pune, India',
  phone: '+91 9322369301',
  email: 'saideepgopale2216@gmail.com',
  linkedin: 'https://linkedin.com',
  github: 'https://github.com',
  resume: '/Saideep_Resume.pdf',
};

export const NAV = ['About', 'Skills', 'Projects', 'Experience', 'Education', 'Contact'];

export const SKILLS = {
  technical: [
    'HTML',
    'CSS',
    'JavaScript',
    'React.js',
    'Tailwind CSS',
    'Node.js',
    'Express.js',
    'MongoDB',
    'Firebase',
  ],
  tools: [
    'Git',
    'GitHub',
    'Postman',
    'Thunder Client',
    'VS Code',
    'Razorpay',
    'Cloudinary',
    'Vercel',
    'Twilio API',
  ],
};

export const PROJECTS = [
  {
    name: 'Carnomia',
    subtitle: 'Pre-Delivery Inspection Application',
    description:
      'A responsive full-stack web application for managing Pre-Delivery Inspections of vehicles. Implements secure OTP-based login authentication using Twilio API, ensuring user verification. Features a CRUD-enabled admin dashboard to manage admins and engineers efficiently.',
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'Twilio API'],
    image:
      'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=800',
    highlight: 'OTP Auth · Admin Dashboard · CRUD',
  },
  {
    name: 'Prescripto',
    subtitle: 'Doctor Appointment Booking System',
    description:
      'Full-stack appointment system with role-based access for doctors and patients. Features dynamic doctor listings with filters, modals, and profile previews. RESTful APIs built with Express.js and MongoDB handle doctor registration, login, appointment scheduling, and profile management.',
    tech: ['React.js', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB'],
    image:
      'https://images.pexels.com/photos/7089401/pexels-photo-7089401.jpeg?auto=compress&cs=tinysrgb&w=800',
    highlight: 'Role-Based Access · REST API · Full Stack',
  },
];

export const EXPERIENCE = [
  {
    role: 'Intern — E-commerce Application',
    company: 'SMART SOFTWARE SERVICES (I) Pvt. Ltd.',
    location: 'Pune',
    period: 'May 2025 – Aug 2025',
    description:
      'Developed a dynamic e-commerce web application as part of a real-time industrial project. Gained hands-on experience in full-stack development, SDLC processes, and professional coding standards. Collaborated with technical teams under a professional guide.',
    tags: ['Full Stack', 'SDLC', 'E-commerce'],
    current: true,
  },
  {
    role: 'Frontend Development Intern',
    company: 'MRND Lab Pvt. Ltd.',
    location: 'Pune',
    period: 'Jul 2022 – Aug 2022',
    description:
      'Completed 6-week industrial training focused on web development for the LPG GAS KYC Form system. Contributed to improving the digital onboarding process through UI/UX enhancements using HTML, CSS, and JavaScript.',
    tags: ['HTML', 'CSS', 'JavaScript', 'UI/UX'],
    current: false,
  },
];

export const EDUCATION = [
  {
    degree: 'B.Tech — Computer Science Engineering',
    institution: "PCET's Pimpri Chinchwad University",
    location: 'Pune',
    period: 'Sept 2023 – May 2026',
    score: 'CGPA: 7.79',
    icon: '🎓',
  },
  {
    degree: 'Diploma — Computer Science',
    institution: 'Y. B. Patil Polytechnic, Akurdi',
    location: 'Pune',
    period: 'Jun 2023',
    score: '75.00%',
    icon: '📜',
  },
  {
    degree: 'Class X',
    institution: 'Shri Dharmnath Vidyalaya, Jawala',
    location: 'Tal. Parner, Dist. Ahilyanagar',
    period: 'Mar 2020',
    score: '85.40%',
    icon: '🏫',
  },
];

export const CERTS = [
  { name: 'Mastering React and Node.js Firebase Authentication', year: '2025' },
  { name: 'MERN Stack Bootcamp 2025', year: '2025' },
];
