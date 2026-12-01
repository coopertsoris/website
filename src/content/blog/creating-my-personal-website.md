---
title: Creating my personal website
description: How I created my personal website with Astro, SveltiaCMS, and Docker running on a Debian VPS
author: Cooper Tsoris
datePublished: November 29, 2026
dateModified: ''
tags:
  - Astro
  - Sveltia CMS
  - Docker
  - Self-hosting
publicOrPrivate: public
---

This article covers how I created this website, what inspired it, and the web technologies that power it.

![Screenshot of Website](/images/Personal%20Website.png)

## Inspiration

I originally set out to design a website that could serve as a "virtual business card." I then came up with the idea of literally having a business card on the homepage, which is what I created. Fun fact: the "business card element," as I call it, is actually the size of a standard business card (1.75:1 aspect ratio). I then came up with the idea of making the card interactive; for example, it moves when you move your mouse, as if it were a tangible card you could move in your hand.

## Tech Stack

![Diagram of web architecture](/images/stack-visualization.png)

The website is built on Astro, a web framework that renders to simple HTML, resulting in fast load times because it removes client-side JavaScript, which can be slow. All website content (descriptions, titles, blog posts, etc.) is managed with SveltiaCMS, which stores it in .md files in the Git repository. The website itself is fully self-hosted in a Docker container on my Debian VPS, similar to my [self-hosted Plausible Analytics instance](/blog/creating-power-bi-dashboard-for-web-analytics/). Internet traffic is proxied through Cloudflare.

## Design Process

Unlike previous projects where I created a mockup in Figma, I designed this project directly with code. I chose an off-white paper-inspired color palette for the website. I chose Futura for the headings as that was the standard font for my "brand identity" (i.e., resumes, cover letters, etc.). The idea being that my Resume, Cover Letter, and Website share a consistent theme. I used a mono-style font as my secondary font because it tied in nicely with the paper aesthetic and gave a typewriter feel, owing to the computer's early predecessor: the typewriter.

## Conclusion

I started with the idea of a virtual business card and turned it into a website that reflects my style and interests. Building it helped me learn more about Astro, SveltiaCMS, and self-hosting with Docker. 

## Glossary

| Acronym | Term | Definition |
| :---: | :---: | :---: |
| VPS | Virtual Private Server | Virtual machine instance running on a server |
| CMS | Content Management System | Editor, publisher, keeper of digital content like articles or images|
|  | Debian | Operating system based on Linux |
| | Self-hosted | Fully managed not managed by a third party |
| |Proxy | A server that sits in between a client (user) and a destination (server) |
| | Firewall | System that sets rules that allow or disallow traffic to enter a network |
