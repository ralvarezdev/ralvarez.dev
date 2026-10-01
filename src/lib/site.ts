/**
 * Site identity and links.
 *
 * Mirrors docs/profile.md, which is the source of truth. If these two drift,
 * profile.md wins — update it first.
 */

export const identity = {
  name: 'Ramón Álvarez',
  namePlain: 'Ramon Alvarez',
  title: 'Computer engineer building future solutions',
  location: 'Maracaibo, Venezuela',
  nationality: 'Spanish',
  role: 'Backend Engineer',
  company: 'Automation Labs',
  /** Employment is remote and current. Never describe the work itself. */
  confidentiality:
    'Automation Labs work is confidential. Nothing about their projects, ' +
    'systems, or clients appears on this site.',
  languages: ['Spanish', 'English'],
  coding: ['Go', 'Python', 'JavaScript', 'C++'],
  /** Rust is limited per profile.md — excluded from language listings. */
  bio: {
    en: [
      "I'm Ramón Álvarez, a computer engineer from Maracaibo, Venezuela, building future solutions.",
      'I recently graduated from Universidad Rafael Urdaneta and work remotely as a Backend Engineer at Automation Labs, where we build AI solutions for industry.',
      'I care about distributed systems, clean architecture and developer tooling, and I have led teams to national robotics competitions, designing the architecture, programming the robots and training their models.',
    ],
    es: [
      'Soy Ramón Álvarez, ingeniero en computación de Maracaibo, Venezuela, construyendo soluciones del futuro.',
      'Me gradué recientemente de la Universidad Rafael Urdaneta y trabajo de forma remota como Backend Engineer en Automation Labs, donde desarrollamos soluciones de IA para la industria.',
      'Me interesan los sistemas distribuidos, la arquitectura limpia y las herramientas para desarrolladores, y he liderado equipos hasta competencias nacionales de robótica, diseñando la arquitectura, programando los robots y entrenando sus modelos.',
    ],
  },
} as const;

export const links = {
  github: 'https://github.com/ralvarezdev',
  linkedin: 'https://www.linkedin.com/in/ralvarezdev',
  email: 'inquiries@ralvarez.dev',
} as const;

/** Route metadata. Nav renders from this. */
export const routes = {
  home: { href: '/', label: 'home' },
  projects: { href: '/projects', label: 'projects' },
  now: { href: '/now', label: 'now' },
  about: { href: '/about', label: 'about' },
  /**
   * The route exists and renders its empty state, so it is linked. The mockup's
   * four articles were never written and are not reproduced — see
   * docs/ui-proposals/README.md. Remove this entry to unlist the section.
   */
  writing: { href: '/writing', label: 'writing' },
} as const;