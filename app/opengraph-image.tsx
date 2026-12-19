import { ImageResponse } from 'next/og'

// The picture shown when a page of the site is shared on WhatsApp, Facebook, LinkedIn or X.
// Course pages show their own course picture instead. It is drawn once, when the site is built.

export const alt = 'Learn4Skill Academy: online courses and free career tools'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const emerald = { 300: '#6ee7b7', 500: '#10b981', 700: '#047857' }

const TEXT = {
  headline: 'Online courses and free career tools',
  line: 'From beginner to career ready.',
  address: 'learn4skill.academy',
}

type Weight = 400 | 600 | 700 | 900

/**
 * The site's font, Geist, in the weights the picture uses, with only the letters it needs.
 * Without them the picture is drawn in plain regular text, so a failed download can't stop
 * the site from building.
 */
async function geist(weights: Weight[]) {
  try {
    const letters = encodeURIComponent(`LEARN4SKILLACADEMYacademy${Object.values(TEXT).join('')}`)
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Geist:wght@${weights.join(';')}&text=${letters}`)
    ).text()
    const faces = [...css.matchAll(/font-weight: (\d+);[^}]*?src: url\((.+?)\) format\('(?:truetype|opentype)'\)/g)]
    return await Promise.all(
      faces.map(async ([, weight, url]) => ({
        name: 'Geist',
        data: await (await fetch(url)).arrayBuffer(),
        weight: Number(weight) as Weight,
        style: 'normal' as const,
      })),
    )
  } catch (error) {
    console.warn('The share picture is drawn without the Geist font:', error)
    return []
  }
}

export default async function Image() {
  const fonts = await geist([400, 600, 700, 900])
  return new ImageResponse(
    (
      <div style={{ position: 'relative', display: 'flex', width: '100%', height: '100%', background: emerald[500] }}>
        {/* The same shapes as the home page banner */}
        <div style={{ position: 'absolute', left: 640, top: 15, width: 600, height: 600, borderRadius: 300, border: `3px solid ${emerald[300]}` }} />
        <div style={{ position: 'absolute', left: 740, top: 115, width: 400, height: 400, borderRadius: 200, border: `3px solid ${emerald[300]}` }} />
        <div style={{ position: 'absolute', left: 880, top: 40, width: 330, height: 330, borderRadius: 50, background: 'rgba(59, 130, 246, 0.85)', transform: 'rotate(45deg)' }} />
        <div style={{ position: 'absolute', left: 820, top: 270, width: 280, height: 280, borderRadius: 44, background: emerald[700], transform: 'rotate(12deg)' }} />

        {/* The white card */}
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 85,
            width: 700,
            height: 460,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '52px 56px',
            borderRadius: 28,
            background: 'white',
            boxShadow: '0 24px 60px rgba(4, 120, 87, 0.35)',
          }}
        >
          {/* The logo, as in app/components/logo.tsx */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 42, fontWeight: 900, letterSpacing: -1, color: '#0f172a' }}>
            LEARN4SKILL
            <div style={{ width: 14, height: 14, borderRadius: 7, background: emerald[500] }} />
            <span style={{ fontSize: 25, fontWeight: 600, letterSpacing: 0, color: emerald[500], textTransform: 'uppercase' }}>
              academy
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, color: '#0f172a' }}>
              {TEXT.headline}
            </div>
            <div style={{ fontSize: 30, color: '#475569' }}>{TEXT.line}</div>
          </div>

          <div style={{ fontSize: 26, fontWeight: 700, color: emerald[700] }}>{TEXT.address}</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  )
}
