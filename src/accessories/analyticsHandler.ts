type AnalyticsProperty = string | number | undefined;
type AnalyticsProps = Record<string, AnalyticsProperty>;

declare global {
  interface Window {
    plausible: (eventName: string, options: { props: AnalyticsProps }) => void;
  }
}

const siteVersion = import.meta.env.SITE_VERSION;

let timeEntered: number | null = null;
let socialDockTimeEntered: number | null = null;
let analyticsSetupComplete = false;

// Track events with Plausible Analytics
function track(eventName: string, options: { props?: AnalyticsProps } = {}) {
  window.plausible(eventName, {
    props: {
      siteVersion,
      ...options.props,
    },
  })
}

// Tracking for business card 
export function setupBusinessCardTracking() {
  const businessCard = document.querySelector('.business-card');

  if (businessCard) {
    businessCard.addEventListener('mouseenter', mouseEnteredBusinessCard);
    businessCard.addEventListener('mouseleave', mouseLeftBusinessCard);
  }
}

// Tracking for social dock
export function setupSocialDockTracking() {
  const socialDock = document.querySelector('.social-dock-container');

  if (socialDock) {
    socialDock.addEventListener('mouseenter', mouseEnteredSocialDock);
    socialDock.addEventListener('mouseleave', mouseLeftSocialDock);
  }
}

// Track page views
export function setupPageTracking() {
  const pathname = window.location.pathname;
  const isBlogPost = pathname.startsWith('/blog/') && pathname !== '/blog/';
  const isNotFound = /^404\b/i.test(document.title);
  const eventName = isNotFound ? '404 Page Viewed' : isBlogPost ? 'Blog Post Viewed' : 'Page Viewed';
  const props = {
    page: pathname,
    path: pathname,
    title: document.title,
    category: isNotFound ? '404' : isBlogPost ? 'Blog Post' : 'Page',
    status: isNotFound ? 404 : undefined,
  };

  track(eventName, { props });
}

// Track interactions with buttons and links
export function setupInteractionTracking() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element
      ? event.target.closest('a, button')
      : null;

    if (!target) return;

    const label = target.textContent?.trim() || target.getAttribute('aria-label') || 'Unlabeled';

    if (target instanceof HTMLButtonElement) {
      const eventName = 'Button Clicked';
      const props = {
        label,
        page: window.location.pathname,
      };

      track(eventName, { props });
      return;
    }

    if (target instanceof HTMLAnchorElement) {
      const url = new URL(target.href, window.location.origin);
      const eventName = url.origin === window.location.origin
        ? 'Internal Link Clicked'
        : 'External Link Clicked';
      const props = {
        label,
        href: target.href,
        page: window.location.pathname,
      };

      track(eventName, { props });
    }
  });
}

// Track blog reading progress
export function setupBlogReadingTracking() {
  const pathname = window.location.pathname;
  if (!pathname.startsWith('/blog/') || pathname === '/blog/') return;

  const thresholds = [25, 50, 75, 100];
  const reached = new Set<number>();

  window.addEventListener('scroll', () => {
    const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = documentHeight <= 0
      ? 100
      : Math.min(100, Math.round((window.scrollY / documentHeight) * 100));

    thresholds.forEach((threshold) => {
      if (progress < threshold || reached.has(threshold)) return;
      reached.add(threshold);
      track('Blog Reading Progress', {
        props: {
          page: pathname,
          title: document.title,
          progressPercent: threshold,
        },
      });
    });
  }, { passive: true });
}

// Initialize analytics tracking
export function setupAnalytics() {
  if (analyticsSetupComplete) return;

  analyticsSetupComplete = true;
  setupPageTracking();
  setupInteractionTracking();
  setupBlogReadingTracking();
  setupBusinessCardTracking();
  setupSocialDockTracking();
}

// Track mouse entered the business card and record the time
export function mouseEnteredBusinessCard() {
  timeEntered = Date.now();
  const eventName = 'Mouse Entered Business Card';
  const props = {
    category: 'Business Card',
    label: 'User hovered over the business card',
  };

  track(eventName, { props });
}

// Track mouse left the business card and calculate duration
export function mouseLeftBusinessCard() {
  const durationMilliseconds = timeEntered === null ? 0 : Date.now() - timeEntered;
  const durationSeconds = (durationMilliseconds / 1000).toFixed(1);
  const eventName = 'Mouse Left Business Card';
  const props = {
    category: 'Business Card',
    label: 'User left the business card',
    durationSeconds,
  };

  track(eventName, { props });
  timeEntered = null;
}

// Track mouse entered social dock and record the time
export function mouseEnteredSocialDock() {
  socialDockTimeEntered = Date.now();
  track('Mouse Entered Social Dock', {
    props: {
      category: 'Social Dock',
      label: 'User hovered over the social dock',
      page: window.location.pathname,
    },
  });
}

// Track mouse left social dock and calculate duration
export function mouseLeftSocialDock() {
  const durationMilliseconds = socialDockTimeEntered === null
    ? 0
    : Date.now() - socialDockTimeEntered;
  const durationSeconds = (durationMilliseconds / 1000).toFixed(1);

  track('Mouse Left Social Dock', {
    props: {
      category: 'Social Dock',
      label: 'User left the social dock',
      durationSeconds,
      page: window.location.pathname,
    },
  });
  socialDockTimeEntered = null;
}