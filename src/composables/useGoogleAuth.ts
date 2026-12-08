// src/composables/useGoogleAuth.ts
// On-demand Google Identity Services (GIS) loader & button renderer.
// Never loads on initial page boot and never invokes global One Tap prompt().

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

interface GoogleCredentialResponse {
  credential?: string
  select_by?: string
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
  }) => void
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon'
      theme?: 'outline' | 'filled_blue' | 'filled_black'
      size?: 'large' | 'medium' | 'small'
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
      shape?: 'rectangular' | 'pill' | 'circle' | 'square'
      logo_alignment?: 'left' | 'center'
      width?: number
      locale?: string
    }
  ) => void
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId
      }
    }
  }
}

const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

let scriptLoadPromise: Promise<GoogleAccountsId> | null = null

export function isGoogleAuthConfigured(): boolean {
  return Boolean(googleClientId)
}

function loadGsiScript(): Promise<GoogleAccountsId> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google Identity Services requires a browser environment'))
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id)
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise<GoogleAccountsId>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SCRIPT_SRC}"]`)
    if (existing) {
      existing.addEventListener(
        'load',
        () => {
          if (window.google?.accounts?.id) {
            resolve(window.google.accounts.id)
          } else {
            scriptLoadPromise = null
            reject(new Error('Google Identity Services failed to initialize'))
          }
        },
        { once: true }
      )
      existing.addEventListener(
        'error',
        () => {
          scriptLoadPromise = null
          reject(new Error('Failed to load Google Identity Services script'))
        },
        { once: true }
      )
      return
    }

    const script = document.createElement('script')
    script.src = GSI_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google.accounts.id)
      } else {
        scriptLoadPromise = null
        reject(new Error('Google Identity Services unavailable after script load'))
      }
    }
    script.onerror = () => {
      scriptLoadPromise = null
      reject(new Error('Failed to load Google Identity Services script'))
    }
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export interface RenderGoogleButtonOptions {
  onCredential: (credential: string) => void
  onError?: (err: Error) => void
  isDark?: boolean
  locale?: string
}

export async function renderGoogleSignInButton(
  container: HTMLElement,
  options: RenderGoogleButtonOptions
): Promise<void> {
  if (!googleClientId) {
    return
  }

  const gsi = await loadGsiScript()
  gsi.initialize({
    client_id: googleClientId,
    auto_select: false,
    cancel_on_tap_outside: true,
    callback: (response) => {
      const credential = response?.credential?.trim()
      if (!credential) {
        options.onError?.(new Error('Missing Google credential'))
        return
      }
      options.onCredential(credential)
    },
  })

  container.innerHTML = ''
  const width = Math.min(Math.max(Math.floor(container.clientWidth || 320), 220), 380)

  gsi.renderButton(container, {
    type: 'standard',
    theme: options.isDark ? 'filled_black' : 'outline',
    size: 'large',
    shape: 'pill',
    text: 'signin_with',
    logo_alignment: 'left',
    width,
    locale: options.locale === 'en' ? 'en' : 'zh_CN',
  })
}

export function useGoogleAuth() {
  return {
    isGoogleAuthEnabled: isGoogleAuthConfigured(),
    renderGoogleSignInButton,
  }
}
