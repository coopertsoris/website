import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const homepage = defineCollection({
    loader: glob({ pattern: 'homepage.md', base: './src/content/homepage' }),
    schema: z.object({
        name: z.string(),
        title: z.string(),
        company: z.string(),
        links: z.array(
            z.object({
                label: z.string(),
                href: z.string().url(),
                openInNewTab: z.boolean().default(false),
            }),
        ),
    }),
});

const blog = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
    schema: z.object({
        title: z.string(),
        author: z.string(),
        datePublished: z.coerce.date(),
        dateModified: z.coerce.date().optional(),
        publicOrPrivate: z.enum(['public', 'private']).default('public'),
    }),
});

export const collections = { homepage, blog };
