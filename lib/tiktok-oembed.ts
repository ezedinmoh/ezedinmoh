import https from "https"

/**
 * Robustly extracts a numeric TikTok video ID from any TikTok URL variant or direct ID.
 */
export function extractTikTokId(url: string): string | null {
  if (!url) return null
  const trimmed = url.trim()

  // If already numeric ID
  if (/^\d{15,22}$/.test(trimmed)) {
    return trimmed
  }

  // Matches /video/{id}, /photo/{id}, /v/{id}
  const pathMatch = trimmed.match(/\/(?:video|photo|v)\/(\d{15,22})/)
  if (pathMatch) return pathMatch[1]

  // Matches query parameters like item_id= or video_id=
  const paramMatch = trimmed.match(/[?&](?:item_id|video_id|aweme_id)=(\d{15,22})/)
  if (paramMatch) return paramMatch[1]

  // Matches any sequence of 18-21 digits
  const generalMatch = trimmed.match(/(\d{18,21})/)
  if (generalMatch) return generalMatch[1]

  return null
}

/**
 * Checks whether a URL is a shortened TikTok link (e.g. vt.tiktok.com, vm.tiktok.com, tiktok.com/t/...).
 */
export function isShortTikTokUrl(url: string): boolean {
  const trimmed = url.trim()
  return /^https?:\/\/(?:vm|vt|www)?\.?tiktok\.com\/(?:t\/)?[A-Za-z0-9_-]+\/?(?:\?.*)?$/i.test(trimmed)
}

/**
 * Follows redirects for short TikTok URLs (vt.tiktok.com, vm.tiktok.com, tiktok.com/t/...)
 * and returns the final resolved URL.
 */
export async function resolveTikTokUrl(url: string): Promise<string> {
  const trimmed = url.trim()
  if (!trimmed || extractTikTokId(trimmed)) {
    return trimmed
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }

  // 1. Follow redirects with fetch (handles 301/302/307/308 chains)
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 7000)
    try {
      const res = await fetch(trimmed, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      })
      if (res.body) {
        await res.body.cancel().catch(() => {})
      }
      if (res.url && extractTikTokId(res.url)) {
        return res.url
      }
    } finally {
      clearTimeout(timer)
    }
  } catch {
    // Fallback below
  }

  // 2. Manual Location header fallback (no body download)
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 6000)
    try {
      const res = await fetch(trimmed, {
        method: "HEAD",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
      })
      const location = res.headers.get("location")
      if (location) {
        return location
      }
    } finally {
      clearTimeout(timer)
    }
  } catch {
    // ignore
  }

  return trimmed
}

/**
 * Resolves a TikTok URL (including short links like vt.tiktok.com) or numeric ID
 * into its numeric video ID and canonical URL.
 */
export async function resolveTikTokId(
  urlOrId: string
): Promise<{ tiktokId: string; resolvedUrl: string } | null> {
  if (!urlOrId) return null
  const trimmed = urlOrId.trim()

  const directId = extractTikTokId(trimmed)
  if (directId) {
    const canonical =
      trimmed.includes("tiktok.com/") && /\/(?:video|photo|v)\/\d+/.test(trimmed)
        ? trimmed.split("?")[0]
        : `https://www.tiktok.com/@ezedinmoh/video/${directId}`
    return { tiktokId: directId, resolvedUrl: canonical }
  }

  if (isShortTikTokUrl(trimmed) || /tiktok\.com/i.test(trimmed)) {
    const resolved = await resolveTikTokUrl(trimmed)
    const id = extractTikTokId(resolved)
    if (id) {
      const canonical =
        resolved.includes("tiktok.com/") && /\/(?:video|photo|v)\/\d+/.test(resolved)
          ? resolved.split("?")[0]
          : `https://www.tiktok.com/@ezedinmoh/video/${id}`
      return { tiktokId: id, resolvedUrl: canonical }
    }
  }

  return null
}

export interface TikTokOEmbed {
  title: string
  author_name: string
  author_url: string
  thumbnail_url: string
  thumbnail_width: number
  thumbnail_height: number
  html: string
}

export interface TikTokVideoMetadata {
  tiktokId: string
  tiktokUrl?: string
  title: string | null
  caption: string | null
  thumbnail: string | null
  views: number
  likes: number
  comments: number
  shares: number
  duration: number
  authorName: string | null
  authorUsername: string | null
  authorAvatar: string | null
  musicTitle: string | null
}

/**
 * Fetch rich TikTok metadata (views, likes, comments, shares, thumbnail, title)
 * via TikWM with fallback to TikTok oEmbed.
 * Supports full URLs, short URLs (vt.tiktok.com, vm.tiktok.com, /t/...), and numeric IDs.
 */
export async function fetchTikTokMetadata(urlOrId: string): Promise<TikTokVideoMetadata | null> {
  const resolved = await resolveTikTokId(urlOrId)
  if (!resolved) return null

  const { tiktokId, resolvedUrl } = resolved
  const canonicalUrl = resolvedUrl || `https://www.tiktok.com/@ezedinmoh/video/${tiktokId}`

  // 1. Try TikWM API with 6s timeout
  try {
    const tikwmPromise = new Promise<any>((resolve) => {
      const req = https.get(
        `https://www.tikwm.com/api/?url=${encodeURIComponent(canonicalUrl)}`,
        { timeout: 6000 },
        (res) => {
          let data = ""
          res.on("data", (chunk) => (data += chunk))
          res.on("end", () => {
            try {
              const parsed = JSON.parse(data)
              resolve(parsed.code === 0 && parsed.data ? parsed.data : null)
            } catch {
              resolve(null)
            }
          })
        }
      )
      req.on("error", () => resolve(null))
      req.on("timeout", () => {
        req.destroy()
        resolve(null)
      })
    })

    const data = await tikwmPromise

    if (data) {
      const cover = data.cover || data.origin_cover || data.ai_dynamic_cover || null
      return {
        tiktokId,
        tiktokUrl: canonicalUrl,
        title: data.title || null,
        caption: data.title || null,
        thumbnail: cover,
        views: Number(data.play_count) || 0,
        likes: Number(data.digg_count) || 0,
        comments: Number(data.comment_count) || 0,
        shares: Number(data.share_count) || 0,
        duration: Number(data.duration) || 0,
        authorName: data.author?.nickname || "Ezedin Moh",
        authorUsername: data.author?.unique_id || "ezedinmoh",
        authorAvatar: data.author?.avatar || null,
        musicTitle: data.music_info?.title || null,
      }
    }
  } catch (err) {
    console.error("[TikTok API] TikWM error:", err)
  }

  // 2. Fallback to TikTok oEmbed
  const oembed = await fetchTikTokOEmbed(canonicalUrl)
  if (oembed) {
    return {
      tiktokId,
      tiktokUrl: canonicalUrl,
      title: oembed.title || null,
      caption: oembed.title || null,
      thumbnail: oembed.thumbnail_url || null,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
      duration: 0,
      authorName: oembed.author_name || "Ezedin Moh",
      authorUsername: "ezedinmoh",
      authorAvatar: null,
      musicTitle: null,
    }
  }

  return null
}

/** Fetch TikTok oEmbed metadata. Returns null on any error. */
export async function fetchTikTokOEmbed(url: string): Promise<TikTokOEmbed | null> {
  try {
    const endpoint = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`
    const res = await fetch(endpoint, {
      next: { revalidate: 86400 }, // cache 24h
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    })
    if (!res.ok) return null
    const data = await res.json()
    return data as TikTokOEmbed
  } catch {
    return null
  }
}
