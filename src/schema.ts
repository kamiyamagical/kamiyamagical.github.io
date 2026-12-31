import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const month = z.string().regex(/^\d{4}-(0[1-9]|1[012])$/);
const url = z.url({ protocol: /^https$/ }).refine((value) => {
  const link = URL.parse(value);
  return link !== null && !link.username && !link.password;
});
const link = z.strictObject({ label: text, url });
export const profileSchema = z.strictObject({
  name: text,
  role: text,
  intro: text.optional(),
  areas: z.array(text),
  links: z.array(link),
});
const period = z.strictObject({ start: month, end: month.optional() });
const validRange = ({ start, end }: { start: string; end?: string }) => !end || start <= end;
export const experienceSchema = period
  .extend({
    role: text,
    organization: text.optional(),
    challenge: text,
    approach: text,
    result: text.optional(),
    stack: z.array(text).default([]),
  })
  .refine(validRange, '終了年月が開始年月より前です');
export const projectSchema = z.strictObject({
  name: text,
  order: z.number().int(),
  summary: text,
  challenge: text,
  decision: text,
  result: text.optional(),
  status: z.enum(['開発中', '試作版', '検証中', '公開済み', '開発終了']),
  stack: z.array(text).min(1),
  github: url.optional(),
  demo: url.optional(),
  image: z
    .strictObject({
      src: z.string().regex(/^\/images\/[\w-]+\.(png|webp|jpe?g|avif)$/i),
      alt: text,
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })
    .optional(),
});
export const detailsSchema = z.strictObject({
  skills: z.array(
    z.strictObject({
      category: text,
      entries: z
        .array(
          z.strictObject({
            type: z.enum(['実務経験', '個人開発', '学習中']),
            items: z.array(text).min(1),
          }),
        )
        .min(1),
    }),
  ),
  education: z.array(
    period
      .partial({ start: true })
      .extend({ name: text, description: text.optional() })
      .refine(({ start, end }) => (start ? validRange({ start, end }) : !end)),
  ),
  certifications: z.array(
    z
      .strictObject({
        name: text,
        issuer: text,
        acquired: month,
        expires: month.optional(),
        url: url.optional(),
      })
      .refine(({ acquired, expires }) => !expires || acquired <= expires, {
        path: ['expires'],
        message: '有効期限が取得年月より前です',
      }),
  ),
});
export const sampleSchema = detailsSchema.extend({
  intro: text,
  extraLinks: z.array(link),
  experience: z.array(experienceSchema),
  projects: z.array(projectSchema),
});
