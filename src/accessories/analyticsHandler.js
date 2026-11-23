import { init, track } from '@plausible-analytics/tracker'

const siteUrl = import.meta.env.PUBLIC_SITE_URL || 'tsoris.com'
const endpoint = import.meta.env.PUBLIC_ENDPOINT || 'https://track.tsor.is'

let timeEntered = null
let analyticsSetupComplete = false

init({
  domain: siteUrl,
  endpoint: endpoint,
  outboundLinks: true,
})

export function setupBusinessCardTracking() {
  const businessCard = document.querySelector('.business-card')

  if (businessCard) {
    businessCard.addEventListener('mouseenter', mouseEnteredBusinessCard, { once: true })
    businessCard.addEventListener('mouseleave', mouseLeftBusinessCard, { once: true })
  }
}

export function setupPageTracking() {
  const pathname = window.location.pathname
  const isBlogPost = pathname.startsWith('/blog/') && pathname !== '/blog/'
  const eventName = isBlogPost ? 'Blog Post Viewed' : 'Page Viewed'
  const props = {
    page: pathname,
    title: document.title,
    category: isBlogPost ? 'Blog Post' : 'Page',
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

export function setupAnalytics() {
  if (analyticsSetupComplete) return

  analyticsSetupComplete = true
  setupPageTracking()
  setupInteractionTracking()
  setupBusinessCardTracking()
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