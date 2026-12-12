// A terminal command for Bambo, in the browser's own terminal: typing `bambo` in the DevTools console wakes him (a
// getter on window, so the word alone does it), and what it returns lists what else he answers to there:
// bambo.dance(), bambo.party(), bambo.sleep(), bambo.achievements(), bambo.bye(). DevTools' eager evaluation (the
// preview as you type) skips getters with side effects, so he wakes only when Enter is pressed.
// create-m3ui's Bambo lives in a terminal too: this is the docs' end of the two recognizing each other (see useBambo.ts).

export interface BamboConsoleActions {
  /** Wakes him (from the console); true if he was asleep or away */
  wake: () => boolean
  dance: () => void
  party: () => void
  sleep: () => void
  achievements: () => void
  bye: () => void
}

const GREETED = 'm3ui-docs-bambo-console'

export function installBamboConsole(actions: BamboConsoleActions): () => void {
  // The word alone wakes him; a command right after a wake waits for him to finish bouncing in
  let wokeAt = 0
  const later = (fn: () => void) => () => {
    if (Date.now() - wokeAt < 1200) setTimeout(fn, 1200)
    else fn()
    return '🍪'
  }
  const api = {
    says: 'Hi! I\'m up, look at the page. Here I also answer to:',
    dance: later(actions.dance),
    party: later(actions.party),
    sleep: later(actions.sleep),
    achievements: later(actions.achievements),
    bye: () => (actions.bye(), 'Bye! Type bambo to call me back.'),
  }
  Object.defineProperty(window, 'bambo', {
    configurable: true,
    get() {
      if (actions.wake()) wokeAt = Date.now()
      return api
    },
  })

  // One quiet hint per browser session, for whoever opens the console
  try {
    if (!sessionStorage.getItem(GREETED)) {
      sessionStorage.setItem(GREETED, '1')
      // The console can't read CSS variables: the theme's colors as they are now
      const css = getComputedStyle(document.documentElement)
      const primary = css.getPropertyValue('--color-primary').trim() || '#6750a4'
      const onPrimary = css.getPropertyValue('--color-on-primary').trim() || '#fff'
      console.log(
        '%c( •‿• )%c  Psst, a cookie lives here. Type %cbambo%c and press Enter.',
        `background:${primary};color:${onPrimary};border-radius:999px;padding:2px 8px;font-weight:bold`,
        '',
        'font-family:monospace;font-weight:bold',
        '',
      )
    }
  } catch { /* storage unavailable: no hint */ }

  return () => {
    delete (window as { bambo?: unknown }).bambo
  }
}
