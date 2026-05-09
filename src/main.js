/**
 * Portfolio interactions: Lenis smooth scroll, GSAP reveals, Typed.js hero line,
 * theme persistence, scroll spy, lightweight particles, EmailJS contact form.
 */
import './style.css'
import 'lenis/dist/lenis.css'

import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import emailjs from '@emailjs/browser'

gsap.registerPlugin(ScrollTrigger)

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = window.matchMedia('(pointer: fine)').matches

const THEME_KEY = 'portfolio-theme'
const HEADER_OFFSET = 82

/** Scroll easing — smooth deceleration into section anchors */
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t))

/** Boot ------------------------------------------------------------------ */
function initYear() {
  const el = document.getElementById('year')
  if (el) el.textContent = String(new Date().getFullYear())
}

function initTheme() {
  const root = document.documentElement
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') {
    root.setAttribute('data-theme', saved)
  }
  syncThemeColor()

  const btn = document.getElementById('theme-toggle')
  btn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-theme', next)
    localStorage.setItem(THEME_KEY, next)
    syncThemeColor()
    ScrollTrigger.refresh()
  })
}

function syncThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]')
  const isLight = document.documentElement.getAttribute('data-theme') === 'light'
  meta?.setAttribute('content', isLight ? '#f8fafc' : '#0b0f19')
}

/** Loader --------------------------------------------------------------- */
function initLoader() {
  const loader = document.getElementById('loader')
  if (!loader) return

  let hidden = false
  const hide = () => {
    if (hidden) return
    hidden = true
    loader.classList.add('is-done')
  }

  if (prefersReducedMotion) {
    hide()
    return
  }

  const hideSoon = () => requestAnimationFrame(() => requestAnimationFrame(hide))

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideSoon, { once: true })
  } else {
    hideSoon()
  }

  /* Safety cap — never block interaction waiting on fonts/images */
  window.setTimeout(hide, 900)
}

/** Lenis + ScrollTrigger ------------------------------------------------ */
function initSmoothScroll() {
  if (prefersReducedMotion) return null

  const lenis = new Lenis({
    duration: 1.5,
    easing: easeOutExpo,
    smoothWheel: true,
    syncTouch: true,
    syncTouchLerp: 0.055,
    lerp: 0.068,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.12,
  })

  lenis.on('scroll', ScrollTrigger.update)

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })
  gsap.ticker.lagSmoothing(0)

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href')
      if (!hash || hash === '#') return
      const target = document.querySelector(hash)
      if (!target) return
      e.preventDefault()
      lenis.scrollTo(target, {
        offset: -HEADER_OFFSET,
        duration: 2,
        easing: easeOutExpo,
      })

      const toggle = document.getElementById('nav-toggle')
      const panel = document.getElementById('mobile-nav')
      if (toggle && panel && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false')
        panel.hidden = true
      }
    })
  })

  return lenis
}

function initScrollProgress() {
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      document.documentElement.style.setProperty('--scroll-progress', String(self.progress))
    },
  })
}

/** Navigation ----------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle')
  const panel = document.getElementById('mobile-nav')
  if (!toggle || !panel) return

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true'
    toggle.setAttribute('aria-expanded', String(!expanded))
    panel.hidden = expanded
  })
}

function initNavSpy() {
  const links = gsap.utils.toArray('.nav-list a')
  const sections = gsap.utils.toArray('main section[id]')

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: ({ isActive }) => {
        if (!isActive) return
        const id = section.getAttribute('id')
        links.forEach((a) => {
          const href = a.getAttribute('href')
          a.classList.toggle('is-active', href === `#${id}`)
        })
      },
    })
  })
}

/** Hero typing (code-split — loads after first paint) ------------------ */
async function initTyped() {
  const el = document.getElementById('typed-roles')
  if (!el) return

  if (prefersReducedMotion) {
    el.textContent = 'Enterprise CRM • REST APIs • Angular UX.'
    return
  }

  const { default: Typed } = await import('typed.js')
  new Typed(el, {
    strings: [
      'Enterprise CRM platforms.',
      'REST APIs & SQL craftsmanship.',
      'Angular interfaces with polish.',
      'Reporting that earns trust.',
    ],
    typeSpeed: 42,
    backSpeed: 28,
    backDelay: 1700,
    loop: true,
    smartBackspace: true,
    showCursor: true,
    cursorChar: '|',
  })
}

/** Reveal + counters + skill bars --------------------------------------- */
function initReveals() {
  if (prefersReducedMotion) return

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.95,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    })
  })
}

function initSkillBars() {
  document.querySelectorAll('[data-skill]').forEach((row) => {
    const fill = row.querySelector('.skill-fill')
    const pct = row.getAttribute('data-skill') || '0'
    if (!fill) return

    if (prefersReducedMotion) {
      fill.style.width = `${pct}%`
      return
    }

    gsap.fromTo(
      fill,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 1.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true,
        },
      },
    )
  })
}

/** Magnetic buttons (subtle pull toward cursor) --------------------------- */
function initMagnetic() {
  if (prefersReducedMotion || !finePointer) return

  const strength = 0.22

  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect()
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength
      gsap.to(btn, { x: dx, y: dy, duration: 0.35, ease: 'power3.out' })
    })
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.55)' })
    })
  })
}

/** Cursor glow ---------------------------------------------------------- */
function initCursorGlow() {
  const glow = document.querySelector('.cursor-glow')
  if (!glow || prefersReducedMotion || !finePointer) return

  document.body.classList.add('is-fine-pointer')
  glow.classList.add('is-active')

  gsap.set(glow, {
    x: innerWidth / 2,
    y: innerHeight / 2,
    xPercent: -50,
    yPercent: -50,
  })

  window.addEventListener(
    'mousemove',
    (e) => {
      gsap.to(glow, {
        x: e.clientX,
        y: e.clientY,
        xPercent: -50,
        yPercent: -50,
        duration: 0.65,
        ease: 'power3.out',
      })
    },
    { passive: true },
  )
}

/** Lightweight particle canvas ------------------------------------------ */
function initParticles() {
  const canvas = document.getElementById('particles')
  if (!canvas || prefersReducedMotion) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const dots = []
  const count = () => (innerWidth < 768 ? 22 : 40)

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(innerWidth * dpr)
    canvas.height = Math.floor(innerHeight * dpr)
    canvas.style.width = `${innerWidth}px`
    canvas.style.height = `${innerHeight}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    dots.length = 0
    const n = count()
    for (let i = 0; i < n; i += 1) {
      dots.push({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.4 + 0.35,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        a: Math.random() * 0.35 + 0.15,
      })
    }
  }

  let raf = 0

  function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    const theme = document.documentElement.getAttribute('data-theme')
    const light = theme === 'light'
    dots.forEach((d) => {
      d.x += d.vx
      d.y += d.vy
      if (d.x < -10) d.x = innerWidth + 10
      if (d.x > innerWidth + 10) d.x = -10
      if (d.y < -10) d.y = innerHeight + 10
      if (d.y > innerHeight + 10) d.y = -10

      ctx.fillStyle = light ? `rgba(15, 23, 42, ${d.a * 0.35})` : `rgba(148, 163, 184, ${d.a})`
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
      ctx.fill()
    })
    raf = requestAnimationFrame(loop)
  }

  resize()
  loop()

  window.addEventListener('resize', () => {
    cancelAnimationFrame(raf)
    resize()
    loop()
  })
}

/** Particles after idle — keeps first interaction snappy ------------------ */
function scheduleParticles() {
  if (prefersReducedMotion) return
  const run = () => initParticles()
  if ('requestIdleCallback' in window) {
    requestIdleCallback(run, { timeout: 2400 })
  } else {
    window.setTimeout(run, 320)
  }
}

/** EmailJS -------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form')
  const status = document.getElementById('form-status')
  const hint = document.getElementById('emailjs-hint')

  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
  const configured = Boolean(publicKey && serviceId && templateId)

  if (configured) {
    emailjs.init({ publicKey })
  }

  /* Developer-only nudge: Vercel/Netlify production builds omit .env unless you set vars there */
  if (hint) {
    if (!configured && import.meta.env.DEV) {
      hint.hidden = false
      hint.textContent =
        'Add VITE_EMAILJS_* keys in a .env file to enable sending (see .env.example).'
    } else {
      hint.textContent = ''
      hint.hidden = true
    }
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (!status) return

    if (!publicKey || !serviceId || !templateId) {
      status.textContent = 'EmailJS is not configured yet — reach out via raimahamid23@gmail.com.'
      status.classList.add('is-error')
      return
    }

    status.classList.remove('is-error', 'is-success')
    status.textContent = 'Sending…'

    try {
      await emailjs.sendForm(serviceId, templateId, form)
      status.textContent = 'Thanks — your message is on its way.'
      status.classList.add('is-success')
      form.reset()
    } catch {
      status.textContent = 'Something went wrong. Please email directly.'
      status.classList.add('is-error')
    }
  })
}

/** Compose -------------------------------------------------------------- */
initYear()
initTheme()
initLoader()
initMobileNav()
initScrollProgress()
initNavSpy()
void initTyped()
initSkillBars()
initReveals()
initMagnetic()
initCursorGlow()
scheduleParticles()
initContactForm()

initSmoothScroll()

/* Refresh triggers after webfonts / layout settle */
window.addEventListener('load', () => ScrollTrigger.refresh())

/* Lenis isn't controlling scroll when reduced motion — keep anchor jumps pleasant */
if (prefersReducedMotion) {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const hash = anchor.getAttribute('href')
      if (!hash || hash === '#') return
      const target = document.querySelector(hash)
      if (!target) return
      e.preventDefault()
      target.scrollIntoView({ behavior: 'auto', block: 'start' })

      const toggle = document.getElementById('nav-toggle')
      const panel = document.getElementById('mobile-nav')
      if (toggle && panel && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false')
        panel.hidden = true
      }
    })
  })
}
