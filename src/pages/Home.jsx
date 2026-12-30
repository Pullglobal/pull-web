import FeatureCarousel from '../components/FeatureCarousel.jsx'
import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
 
function WarpGrid() {
  const canvasRef = useRef(null)
 
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animFrame
    let t = 0
    const lineColor = getComputedStyle(document.documentElement).getPropertyValue('--yellow').trim()
 
    const draw = () => {
      const W = canvas.width
      const H = canvas.height
      ctx.clearRect(0, 0, W, H)
      ctx.strokeStyle = lineColor
      ctx.globalAlpha = 0.4
      ctx.lineWidth = 1
 
      const cols = 22
      const rows = 16
      const cellW = W / cols
      const cellH = H / rows
 
      for (let i = 0; i <= cols; i++) {
        ctx.beginPath()
        for (let j = 0; j <= rows; j++) {
          const x = i * cellW + Math.sin(j * 0.4 + t + i * 0.2) * 18
          const y = j * cellH
          if (j === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
 
      for (let j = 0; j <= rows; j++) {
        ctx.beginPath()
        for (let i = 0; i <= cols; i++) {
          const x = i * cellW
          const y = j * cellH + Math.sin(i * 0.35 + t * 0.8 + j * 0.25) * 14
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
 
      t += 0.008
      animFrame = requestAnimationFrame(draw)
    }
 
    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
 
    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(animFrame)
      window.removeEventListener('resize', resize)
    }
  }, [])
 
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  )
}
 
export default function Home() {
  return (
    <div style={styles.page}>
 
      {/* HERO */}
      <section style={styles.hero}>
        <div style={styles.gridWrapper}>
          <WarpGrid />
        </div>
 
        <div style={styles.heroInner}>
          {/* LEFT — existing content */}
          <div style={styles.heroLeft}>
            <p style={styles.eyebrow}>Putting Music on the Map.</p>
            <h1 style={styles.headline}>
              What's your<br />Pull?
            </h1>
            <p style={styles.sub}>
              Pull lets artists plant audio in real locations on a 3-D map,
              allowing superfans to experience music where it belongs... in the real world. Watch the video to learn more.
            </p>
            <div style={styles.heroActions}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Link to="/onboarding" style={styles.ctaPrimary}>
                  Apply to Drop →
                </Link>
                <span style={styles.desktopOnly}>email info@pull.global for bespoke services</span>
              </div>
 
              <a
                href="https://apps.apple.com/app/id6776660921"
                target="_blank"
                rel="noreferrer"
                style={styles.ctaDownload}
              >
                Download App ↓
              </a>
 
            </div>
          </div>
 
          {/* RIGHT — video embed */}
          <div style={styles.heroRight}>
            <div style={styles.videoWrapper}>
              <iframe
                style={styles.videoFrame}
                                src="https://www.youtube.com/embed/aHby47n9itw"
                title="Pull — music lives here"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      <FeatureCarousel />
 
 
      {/* DIVIDER */}
      <div style={styles.divider} />
 
      {/* WHY PULL */}
      <section style={styles.section}>
        <p style={styles.sectionLabel}> why pull</p>
        <div style={styles.twoCol}>
          <div>
            <h2 style={styles.h2}>
              Music belongs<br />in the real world.
            </h2>
          </div>
          <div>
            <p style={styles.bodyText}>
              Streaming flattened music into an infinite scroll. Pull pulls music out of the matrix and puts it back where it belongs: with the people.
              Songs become tethered to places and moments that actually matter.
            </p>
            <p style={styles.bodyText}>
              For artists, Pull is here to revolutionize the release strategy. Songs don't belong in bios, they belong in the real world.
              As artists ourselves, our hope is that you will tell new stories, find new ways to prosper and rewrite the future of music with the tools this app offers.
              For listeners, Pull is an adventure waiting to happen. Get out to experience a drop by your favorite artist or venture out to hear something new. 
            </p>
            <p style={styles.bodyText}>
              This isn't about racking up followers or appeasing an algorithm, it's about getting music out for the people and getting people out for the music.
            </p>
          </div>
        </div>
      </section>
 
      {/* DIVIDER */}
      <div style={styles.divider} />
 
 
      {/* FOOTER */}
      <footer style={styles.footer}>
        <span style={styles.footerLogo}>PULL</span>
        <span style={styles.footerTag}>putting music on the map</span>
        <a href="mailto:info@pull.global" style={styles.footerLink}>info@pull.global</a>
      </footer>
 
    </div>
  )
}
 
const styles = {
  page: {
    paddingTop: '64px',
  },
 
  // HERO
  hero: {
    position: 'relative',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
  },
  gridWrapper: {
    position: 'absolute',
    inset: 0,
    opacity: 0.6,
    // Fade the grid out so the hero runs straight into the globe
    WebkitMaskImage: 'linear-gradient(to bottom, #000 65%, transparent)',
    maskImage: 'linear-gradient(to bottom, #000 65%, transparent)',
  },
  heroInner: {
    position: 'relative',
    zIndex: 2,
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '80px 40px',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '64px',
    alignItems: 'center',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
  },
  heroRight: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
   videoWrapper: {
    position: 'relative',
    width: '100%',
    maxWidth: '340px',
    aspectRatio: '9 / 16',
    margin: '0 auto',
    borderRadius: '16px',
    overflow: 'hidden',
    background: '#000',
  },
  videoFrame: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    border: 'none',
  },
 
  eyebrow: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    letterSpacing: '0.1em',
    marginBottom: '24px',
    opacity: 0.6,
  },
  headline: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'clamp(40px, 6vw, 80px)',
    fontWeight: 700,
    lineHeight: 1.0,
    letterSpacing: '-0.02em',
    marginBottom: '32px',
  },
  sub: {
    fontFamily: 'var(--font-body)',
    fontSize: 'clamp(15px, 1.6vw, 18px)',
    fontWeight: 300,
    lineHeight: 1.7,
    maxWidth: '480px',
    marginBottom: '48px',
    opacity: 0.85,
  },
  heroActions: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  ctaPrimary: {
    fontFamily: 'var(--font-mono)',
    fontSize: '15px',
    fontWeight: 700,
    background: 'var(--fg)',
    color: 'var(--bg)',
    padding: '16px 32px',
    borderRadius: '2px',
    letterSpacing: '0.04em',
    display: 'inline-block',
    textAlign: 'center',
    justifyContent: 'center',
  },
  desktopOnly: {
    fontFamily: 'var(--font-mono)',
    fontSize: '10px',
    letterSpacing: '0.08em',
    opacity: 0.65,
    textAlign: 'center',
    display: 'block',
  },
  ctaDownload: {
    fontFamily: 'var(--font-mono)',
    fontSize: '15px',
    fontWeight: 700,
    background: 'transparent',
    color: 'var(--fg)',
    padding: '16px 32px',
    borderRadius: '2px',
    letterSpacing: '0.04em',
    display: 'inline-block',
    border: '1.5px solid var(--fg)',
  },
  ctaSecondary: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    letterSpacing: '0.06em',
    borderBottom: '1.5px solid var(--fg)',
    paddingBottom: '2px',
    opacity: 0.7,
    alignSelf: 'center',
  },
 
  // SECTIONS
  section: {
    padding: '100px 40px',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  sectionLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    letterSpacing: '0.1em',
    opacity: 0.65,
    marginBottom: '48px',
  },
  divider: {
    borderTop: '1.5px solid var(--fg)',
    opacity: 0.3,
    margin: '0 40px',
  },
 
  // HOW IT WORKS
  steps: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '48px',
  },
  step: {
    borderTop: '1.5px solid var(--fg)',
    paddingTop: '24px',
  },
  stepNum: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    opacity: 0.65,
    letterSpacing: '0.1em',
    display: 'block',
    marginBottom: '16px',
  },
  stepTitle: {
    fontFamily: 'var(--font-mono)',
    fontSize: '18px',
    fontWeight: 700,
    marginBottom: '12px',
    letterSpacing: '-0.01em',
  },
  stepBody: {
    fontFamily: 'var(--font-body)',
    fontSize: '15px',
    fontWeight: 300,
    lineHeight: 1.7,
    opacity: 0.8,
  },
 
  // WHY PULL
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '64px',
    alignItems: 'start',
  },
  h2: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'clamp(24px, 3vw, 36px)',
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.02em',
  },
  bodyText: {
    fontFamily: 'var(--font-body)',
    fontSize: '16px',
    fontWeight: 300,
    lineHeight: 1.8,
    opacity: 0.8,
    marginBottom: '20px',
  },
 
  // PRICING
  pricingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2px',
    background: 'var(--fg)',
    border: '1.5px solid var(--fg)',
  },
  pricingCard: {
    background: 'var(--bg)',
    padding: '32px 28px',
  },
  pricingLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    letterSpacing: '0.1em',
    opacity: 0.65,
    marginBottom: '12px',
  },
  pricingValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '8px',
  },
  pricingNote: {
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    opacity: 0.6,
    lineHeight: 1.5,
  },
 
  // FOOTER
  footer: {
    borderTop: '1.5px solid var(--fg)',
    padding: '40px',
    display: 'flex',
    alignItems: 'center',
    gap: '32px',
    flexWrap: 'wrap',
  },
  footerLogo: {
    fontFamily: 'var(--font-mono)',
    fontWeight: 700,
    fontSize: '18px',
    letterSpacing: '0.12em',
  },
  footerTag: {
    fontFamily: 'var(--font-body)',
    fontSize: '13px',
    opacity: 0.65,
    flex: 1,
    fontStyle: 'italic',
  },
  footerLink: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    letterSpacing: '0.06em',
    opacity: 0.65,
    borderBottom: '1px solid currentColor',
    paddingBottom: '1px',
  },
}
