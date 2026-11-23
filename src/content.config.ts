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
        ).optional().default([]),
    }),
});

const about = defineCollection({
    loader: glob({ pattern: 'about.md', base: './src/content/about' }),
    schema: z.object({
        name: z.string(),
        title: z.string(),
        company: z.string(),
        links: z.array(
            z.object({
                label: z.string(),
                href: z.string(),
                openInNewTab: z.boolean().default(false),
            }),
        ).default([]),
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

const siteconfig = defineCollection({
    loader: glob({ pattern: 'siteconfig.md', base: './src/content/siteconfig' }),
    schema: z.object({
        footerEnabled: z.boolean().default(true),
        versionEnabled: z.boolean().default(true),
        links: z.array(
            z.object({
                label: z.string(),
                href: z.string().url(),
                openInNewTab: z.boolean().default(false),
            }),
        ),
    }),
});

export const collections = { homepage, about, blog, siteconfig };
