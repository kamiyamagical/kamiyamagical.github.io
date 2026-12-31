import { getCollection, render } from 'astro:content';
import { profileSchema, detailsSchema, sampleSchema } from './schema';
import profileData from './data/profile.json';
import skills from './data/skills.json';
import education from './data/education.json';
import certifications from './data/certifications.json';

export async function portfolio() {
  const profile = profileSchema.parse(profileData);
  const sample =
    import.meta.env.DEV && import.meta.env.MODE === 'sample'
      ? sampleSchema.parse((await import('../tests/fixtures/preview.json')).default)
      : null;
  const details = sample ?? detailsSchema.parse({ skills, education, certifications });
  const experience = sample
    ? sample.experience.map((data) => ({ data, Content: null }))
    : await Promise.all(
        (await getCollection('experience')).map(async (entry) => ({
          data: entry.data,
          Content: (await render(entry)).Content,
        })),
      );
  const projects = sample
    ? sample.projects.map((data) => ({ data, Content: null }))
    : await Promise.all(
        (await getCollection('projects')).map(async (entry) => ({
          data: entry.data,
          Content: (await render(entry)).Content,
        })),
      );
  return {
    sample: !!sample,
    profile,
    intro: sample?.intro ?? profile.intro,
    links: [...profile.links, ...(sample?.extraLinks ?? [])],
    experience: experience.sort((a, b) => b.data.start.localeCompare(a.data.start)),
    projects: projects.sort((a, b) => a.data.order - b.data.order),
    skills: details.skills,
    education: details.education.sort((a, b) => (b.start ?? '').localeCompare(a.start ?? '')),
    certifications: details.certifications.sort((a, b) => b.acquired.localeCompare(a.acquired)),
  };
}
