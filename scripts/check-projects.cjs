const projects = require('../data/projects.json');

// These two pages were already published when the editorial minimum was adopted.
// An explicit slug check also applies the minimum to either page during a rewrite.
const previouslyPublished = new Set([
  'heavy-texture-ceiling-removal-dundas',
  'popcorn-ceiling-removal-burlington-room-and-hallway',
]);
const slug = process.argv[2];
const selected = slug
  ? projects.filter(project => project.slug === slug)
  : projects.filter(project => project.status === 'published' && !previouslyPublished.has(project.slug));

if (slug && selected.length !== 1) throw new Error('Expected one project for ' + slug);
for (const project of selected) {
  const prose = [project.summary, ...project.sections.flatMap(section => section.paragraphs)].join(' ');
  const words = prose.match(/[\p{L}\p{N}]+(?:[’'‑-][\p{L}\p{N}]+)*/gu) || [];
  console.log(project.slug + ' — ' + words.length + ' words');
  if (words.length < 2200) throw new Error('Project prose must contain at least 2,200 words.');
}
