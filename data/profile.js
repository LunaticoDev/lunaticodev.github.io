const stack = [
  {
    c: '#ff5a36',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M8.5 13h.01M15.5 13h.01M9 16h6"/></svg>',
    t: { en: 'RPA & Automation', es: 'RPA y automatización' },
    d: {
      en: 'End-to-end bot architecture, governance and production stability.',
      es: 'Arquitectura de bots de extremo a extremo, gobierno y estabilidad en producción.',
    },
    items: [
      { en: 'UiPath Studio', es: 'UiPath Studio' },
      { en: 'UiPath Cloud Orchestrator', es: 'UiPath Cloud Orchestrator' },
      { en: 'REFramework', es: 'REFramework' },
      { en: 'SAP Automation', es: 'Automatización SAP' },
      { en: 'PDD & UAT', es: 'PDD y UAT' },
      { en: 'Licences & Governance', es: 'Licencias y gobierno' },
    ],
  },
  {
    c: '#3d8fe0',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg>',
    t: { en: 'Languages & Data', es: 'Lenguajes y datos' },
    d: {
      en: 'Scripting, data processing and integrations beyond UI automation.',
      es: 'Scripting, procesamiento de datos e integraciones más allá de la UI.',
    },
    items: [
      { en: 'Python', es: 'Python' },
      { en: 'Pandas', es: 'Pandas' },
      { en: 'LINQ', es: 'LINQ' },
      { en: 'Java', es: 'Java' },
      { en: 'Google Apps Script', es: 'Google Apps Script' },
      { en: 'MySQL', es: 'MySQL' },
      { en: 'Elasticsearch', es: 'Elasticsearch' },
    ],
  },
  {
    c: '#4f9a33',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/></svg>',
    t: { en: 'Cloud, DevOps & Systems', es: 'Cloud, DevOps y sistemas' },
    d: {
      en: 'Automated deployments, source control and robot host administration.',
      es: 'Despliegues automatizados, control de versiones y administración de máquinas.',
    },
    items: [
      { en: 'Azure Pipelines (CI/CD)', es: 'Azure Pipelines (CI/CD)' },
      { en: 'Azure', es: 'Azure' },
      { en: 'Git', es: 'Git' },
      { en: 'Windows Server', es: 'Windows Server' },
      { en: 'Ubuntu Server', es: 'Ubuntu Server' },
      { en: 'Robot Infrastructure', es: 'Infraestructura de robots' },
    ],
  },
  {
    c: '#e09f3e',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14l2 2-2 2M13 18h4"/></svg>',
    t: { en: 'Web Development', es: 'Desarrollo web' },
    d: {
      en: 'Frontend foundations and interactive UI work alongside DAW studies.',
      es: 'Bases de frontend e interfaces interactivas junto con el grado en DAW.',
    },
    items: [
      { en: 'HTML5', es: 'HTML5' },
      { en: 'CSS3', es: 'CSS3' },
      { en: 'JavaScript', es: 'JavaScript' },
      { en: 'DAW (In progress)', es: 'DAW (En curso)' },
    ],
  },
];
// experience and education, from alexsandev.com and the CV (resume.pdf); roles at the same company share one card
const xp = [
  {
    co: 'inkoova',
    at: { en: 'Project: IberiaExpress · Madrid, Spain', es: 'Proyecto: IberiaExpress · Madrid, España' },
    c: '#ff5a36',
    roles: [
      {
        t: 'RPA Architect (UiPath)',
        y: { en: 'Dec 2025 – Present', es: 'dic 2025 – actualidad' },
        now: true,
        tags: {
          en: ['UiPath Cloud Orchestrator', 'RPA Frameworks', 'Licences & Roles', 'Bot Infrastructure'],
          es: [
            'UiPath Cloud Orchestrator',
            'Frameworks RPA',
            'Licencias y roles',
            'Infraestructura de bots',
          ],
        },
        l: {
          en: [
            'Management of the UiPath Cloud Orchestrator and its licences',
            'User and role administration',
            'Maintenance of the robot machines',
            'Development, maintenance and deployment of new bots',
            'Maintenance and continuous improvement of the automation frameworks',
          ],
          es: [
            'Gestión del Orchestrator de UiPath (Cloud) y sus licencias',
            'Creación de usuarios y roles',
            'Mantenimiento de las máquinas',
            'Desarrollo, mantenimiento y despliegue de nuevos bots',
            'Mantenimiento y mejora continua de los frameworks de automatización',
          ],
        },
      },
      {
        t: 'RPA Developer (UiPath & Python)',
        y: { en: 'Mar 2024 – Dec 2025', es: 'mar 2024 – dic 2025' },
        tags: {
          en: ['UiPath Studio', 'Python', 'Azure Pipelines', 'CI/CD', 'PDD'],
          es: ['UiPath Studio', 'Python', 'Azure Pipelines', 'CI/CD', 'PDD'],
        },
        l: {
          en: [
            'Configuration and adoption of UiPath Cloud Orchestrator',
            'Refactoring legacy code to the latest version of UiPath Studio',
            'Migration of processes to Python',
            'Process documentation (PDD and technical documentation)',
            'Request analysis and requirements gathering',
            'Development of solutions using UiPath and Python',
            'Maintenance and continuous improvement of all production bots',
            'Implementation of CI/CD in the Orchestrator using Azure Pipelines and Releases',
          ],
          es: [
            'Configuración y adopción de UiPath Cloud Orchestrator',
            'Refactorización de código heredado a la última versión de UiPath Studio',
            'Migración de procesos a Python',
            'Documentación de procesos (PDD y documentación técnica)',
            'Análisis de peticiones y toma de requisitos',
            'Desarrollo de soluciones con UiPath y Python',
            'Mantenimiento y mejora continua de todos los bots en producción',
            'Implantación de CI/CD en el Orchestrator con Azure Pipelines y Releases',
          ],
        },
      },
    ],
  },
  {
    co: 'Capgemini Engineering',
    at: {
      en: 'Project: Airbus Defence and Space · Madrid, Spain',
      es: 'Proyecto: Airbus Defence and Space · Madrid, España',
    },
    c: '#3d8fe0',
    roles: [
      {
        t: 'RPA Developer (UiPath & Python)',
        y: { en: 'Jul 2022 – Mar 2024', es: 'jul 2022 – mar 2024' },
        tags: {
          en: ['UiPath', 'SAP', 'Python', 'Pandas', 'Google Apps Script', 'PDD / UAT'],
          es: ['UiPath', 'SAP', 'Python', 'Pandas', 'Google Apps Script', 'PDD / UAT'],
        },
        l: {
          en: [
            'SAP automation using UiPath',
            'Analysis of new robots and requirements gathering',
            'End-to-end project documentation covering the full robot lifecycle (PDD, UAT)',
            'Development with Python and Pandas',
            'Development using Google Apps Script in the Google environment',
          ],
          es: [
            'Automatización de SAP con UiPath',
            'Análisis de nuevos robots y toma de requisitos',
            'Documentación completa de los proyectos, cubriendo todo el ciclo de vida del robot (PDD, UAT)',
            'Desarrollo con Python y Pandas',
            'Desarrollo con Google Apps Script en el entorno de Google',
          ],
        },
      },
    ],
  },
  {
    co: 'Orange',
    at: null,
    c: '#e07a00',
    roles: [
      {
        t: 'RPA Developer (UiPath)',
        y: { en: 'Jun 2019 – Jul 2022', es: 'jun 2019 – jul 2022' },
        tags: {
          en: ['UiPath', 'RPA', 'Production Deployments', 'PDD'],
          es: ['UiPath', 'RPA', 'Despliegues en producción', 'PDD'],
        },
        l: {
          en: [
            'Development of new robots and enhancements',
            'Maintenance of the existing processes',
            'Deployments to production',
            'Design and update of process documentation (PDD)',
          ],
          es: [
            'Desarrollo de nuevos robots y evolutivos',
            'Mantenimiento de los procesos existentes',
            'Despliegues en producción',
            'Diseño y actualización de la documentación de procesos (PDD)',
          ],
        },
      },
    ],
  },
];
const edu = [
  {
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    t: {
      en: 'Higher degree in Web Application Development',
      es: 'Grado Superior en Desarrollo de Aplicaciones Web',
    },
    k: 'DAW',
    y: { en: 'Sep 2024 – Present', es: 'sep 2024 – actualidad' },
    now: true,
    at: 'Arcipreste de Hita · Azuqueca de Henares',
    d: {
      en: 'Currently studying web application development, learning technologies such as HTML, CSS and JavaScript.',
      es: 'Cursando el ciclo de desarrollo de aplicaciones web, con tecnologías como HTML, CSS y JavaScript.',
    },
    c: '#4f9a33',
  },
  {
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    t: {
      en: 'Medium degree in Microcomputer Systems and Networks',
      es: 'Grado Medio en Sistemas Microinformáticos y Redes',
    },
    k: 'SMR',
    y: { en: 'Sep 2011 – Jun 2013', es: 'sep 2011 – jun 2013' },
    at: 'Brianda de Mendoza · Guadalajara',
    d: {
      en: 'Computer assembly, maintenance and networks.',
      es: 'Montaje y mantenimiento de equipos, y redes.',
    },
    c: '#9b6a43',
  },
  {
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    t: {
      en: 'UiPath Automation Developer Associate Training',
      es: 'UiPath Automation Developer Associate Training',
    },
    k: 'RPA',
    y: { en: 'Certification', es: 'Certificación' },
    at: 'UiPath',
    d: {
      en: 'UiPath training path for automation developers.',
      es: 'Itinerario de formación de UiPath para desarrolladores de automatizaciones.',
    },
    c: '#c2410c',
  },
];
export { stack, xp, edu };
