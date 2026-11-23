import { init, track } from '@plausible-analytics/tracker'

const siteUrl = import.meta.env.PUBLIC_SITE_URL || 'tsoris.com'
const endpoint = import.meta.env.PUBLIC_ENDPOINT || 'https://track.tsor.is'
const siteVersion = import.meta.env.SITE_VERSION

let timeEntered = null
let socialDockTimeEntered = null
let analyticsSetupComplete = false

init({
  domain: siteUrl,
  endpoint: endpoint,
  outboundLinks: true,
  customProperties: {
    siteVersion,
  },
})

export function setupBusinessCardTracking() {
  const businessCard = document.querySelector('.business-card')

  if (businessCard) {
    businessCard.addEventListener('mouseenter', mouseEnteredBusinessCard)
    businessCard.addEventListener('mouseleave', mouseLeftBusinessCard)
  }
}

export function setupSocialDockTracking() {
  const socialDock = document.querySelector('.social-dock-container')

  if (socialDock) {
    socialDock.addEventListener('mouseenter', mouseEnteredSocialDock)
    socialDock.addEventListener('mouseleave', mouseLeftSocialDock)
  }
}

export function setupPageTracking() {
  const pathname = window.location.pathname
  const isBlogPost = pathname.startsWith('/blog/') && pathname !== '/blog/'
  const isNotFound = /^404\b/i.test(document.title)
  const eventName = isNotFound ? '404 Page Viewed' : isBlogPost ? 'Blog Post Viewed' : 'Page Viewed'
  const props = {
    page: pathname,
    path: pathname,
    title: document.title,
    category: isNotFound ? '404' : isBlogPost ? 'Blog Post' : 'Page',
    status: isNotFound ? 404 : undefined,
  }

  track(eventName, { props })
}

export function setupInteractionTracking() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element
      ? event.target.closest('a, button')
      : null

    if (!target) return

    const label = target.textContent?.trim() || target.getAttribute('aria-label') || 'Unlabeled'

    if (target instanceof HTMLButtonElement) {
      const eventName = 'Button Clicked'
      const props = {
        label,
        page: window.location.pathname,
      }

      track(eventName, { props })
      return
    }

    if (target instanceof HTMLAnchorElement) {
      const url = new URL(target.href, window.location.origin)
      const eventName = url.origin === window.location.origin
        ? 'Internal Link Clicked'
        : 'External Link Clicked'
      const props = {
        label,
        href: target.href,
        page: window.location.pathname,
      }

      track(eventName, { props })
    }
  })
}

export function setupBlogReadingTracking() {
  const pathname = window.location.pathname
  if (!pathname.startsWith('/blog/') || pathname === '/blog/') return

  const thresholds = [25, 50, 75, 100]
  const reached = new Set()

  window.addEventListener('scroll', () => {
    const documentHeight = document.documentElement.scrollHeight - window.innerHeight
    const progress = documentHeight <= 0
      ? 100
      : Math.min(100, Math.round((window.scrollY / documentHeight) * 100))

    thresholds.forEach((threshold) => {
      if (progress < threshold || reached.has(threshold)) return
      reached.add(threshold)
      track('Blog Reading Progress', {
        props: {
          page: pathname,
          title: document.title,
          progressPercent: threshold,
        },
      })
    })
  }, { passive: true })
}

export function setupAnalytics() {
  if (analyticsSetupComplete) return

  analyticsSetupComplete = true
  setupPageTracking()
  setupInteractionTracking()
  setupBlogReadingTracking()
  setupBusinessCardTracking()
  setupSocialDockTracking()
}

export function mouseEnteredBusinessCard() {
  timeEntered = Date.now()
  const eventName = 'Mouse Entered Business Card'
  const props = {
    category: 'Business Card',
    label: 'User hovered over the business card',
  }

  track(eventName, { props })
}

export function mouseLeftBusinessCard() {
  const durationMilliseconds = timeEntered === null ? 0 : Date.now() - timeEntered
  const durationSeconds = (durationMilliseconds / 1000).toFixed(1)
  const eventName = 'Mouse Left Business Card'
  const props = {
    category: 'Business Card',
    label: 'User left the business card',
    durationSeconds,
  }

  track(eventName, { props })
  timeEntered = null
}

export function mouseEnteredSocialDock() {
  socialDockTimeEntered = Date.now()
  track('Mouse Entered Social Dock', {
    props: {
      category: 'Social Dock',
      label: 'User hovered over the social dock',
      page: window.location.pathname,
    },
  })
}

export function mouseLeftSocialDock() {
  const durationMilliseconds = socialDockTimeEntered === null
    ? 0
    : Date.now() - socialDockTimeEntered
  const durationSeconds = (durationMilliseconds / 1000).toFixed(1)

  track('Mouse Left Social Dock', {
    props: {
      category: 'Social Dock',
      label: 'User left the social dock',
      durationSeconds,
      page: window.location.pathname,
    },
  })
  socialDockTimeEntered = null
}