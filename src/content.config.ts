import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const homepage = defineCollection({
    loader: glob({ pattern: 'homepage.md', base: './src/content/homepage' }),
    schema: z.object({
        name: z.string(),
        title: z.string(),
        company: z.string(),
        description: z.string().trim().min(1),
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
        description: z.string().trim().min(1),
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
        description: z.string().trim().min(1),
        author: z.string(),
        datePublished: z.coerce.date(),
        dateModified: z.preprocess(
            (value) => value === '' || value == null ? undefined : value,
            z.coerce.date().optional(),
        ),
        tags: z.array(z.string()).optional().default([]),
        publicOrPrivate: z.enum(['public', 'private']).default('public'),
    }),
});

const siteconfig = defineCollection({
    loader: glob({ pattern: 'siteconfig.md', base: './src/content/siteconfig' }),
    schema: z.object({
        blogDescription: z.string().trim().min(1),
        footerEnabled: z.boolean().default(true),
        versionEnabled: z.boolean().default(true),
        businessCard3d: z.object({
            enabled: z.boolean().default(true),
            reverse: z.boolean().default(true),
            max: z.number().default(8),
            startX: z.number().default(0),
            startY: z.number().default(0),
            perspective: z.number().default(1000),
            scale: z.number().default(1),
            speed: z.number().default(10),
            transition: z.boolean().default(true),
            axis: z.enum(['', 'x', 'y']).default(''),
            reset: z.boolean().default(false),
            resetToStart: z.boolean().default(true),
            easing: z.string().default('cubic-bezier(.03,.98,.52,.99)'),
            glare: z.boolean().default(false),
            maxGlare: z.number().default(1),
            glarePrerender: z.boolean().default(false),
            fullPageListening: z.boolean().default(false),
            mouseEventElement: z.string().default(''),
            gyroscope: z.boolean().default(true),
            gyroscopeMinAngleX: z.number().default(-45),
            gyroscopeMaxAngleX: z.number().default(45),
            gyroscopeMinAngleY: z.number().default(-45),
            gyroscopeMaxAngleY: z.number().default(45),
            gyroscopeSamples: z.number().default(10),
        }).default({
            enabled: true,
            reverse: true,
            max: 8,
            startX: 0,
            startY: 0,
            perspective: 1000,
            scale: 1,
            speed: 10,
            transition: true,
            axis: '',
            reset: false,
            resetToStart: true,
            easing: 'cubic-bezier(.03,.98,.52,.99)',
            glare: false,
            maxGlare: 1,
            glarePrerender: false,
            fullPageListening: false,
            mouseEventElement: '',
            gyroscope: true,
            gyroscopeMinAngleX: -45,
            gyroscopeMaxAngleX: 45,
            gyroscopeMinAngleY: -45,
            gyroscopeMaxAngleY: 45,
            gyroscopeSamples: 10,
        }),
        links: z.array(
            z.object({
                label: z.string(),
                href: z.string().url(),
                openInNewTab: z.boolean().default(false),
            }),
        ).optional().default([]),
    }),
});

export const collections = { homepage, about, blog, siteconfig };
