import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { watchUrl } from '../live/link'
import type { HostShare, ShareStatus } from '../live/useHostShare'

const STATUS: Record<ShareStatus, string> = {
  idle: 'Your link stays on. Friends who have it will see the next game when you start it.',
  sending: 'Sending the latest scores… If you’re offline, friends will catch up when you reconnect.',
  live: 'Friends with the link see the latest scores.',
  error: 'Couldn’t send the latest scores. Your game is still saved on this phone.',
  denied: 'This link can’t be updated from this browser any more. Make a new one and share it again.',
  stopping: 'Removing the link… This needs an internet connection.',
}

const BADGE: Record<ShareStatus, string> = { idle: 'On', live: 'On', sending: 'Sending', error: 'Problem', denied: 'Problem', stopping: 'Stopping' }

export function SharePanel({ share }: { share: HostShare }) {
  // Show the code right after sharing starts, but keep it tucked away after a refresh.
  const [showCode, setShowCode] = useState(!share.id)
  const [copied, setCopied] = useState(false)

  if (!share.id) {
    return (
      <section className="card">
        <h2>Let friends follow along</h2>
        <p className="hint">Share a link so everyone can watch the scores on their own phone. Only this phone can change them.</p>
        <button type="button" className="secondary" onClick={share.start}>
          Share live scores
        </button>
      </section>
    )
  }

  const url = watchUrl(share.id, window.location.href)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the link is on screen to copy by hand.
      setShowCode(true)
    }
  }

  return (
    <section className="card">
      <h2>
        Live scores <span className={`badge ${BADGE[share.status] === 'On' ? 'live' : ''}`}>{BADGE[share.status]}</span>
      </h2>
      <p className={share.status === 'error' || share.status === 'denied' ? 'error' : 'hint'} role="status">
        {STATUS[share.status]}
      </p>
      {showCode && share.status !== 'denied' && (
        <div className="share-code">
          <QRCodeSVG value={url} size={200} marginSize={4} title="QR code for the live scores link" />
          <a href={url} target="_blank" rel="noreferrer">
            {url}
          </a>
        </div>
      )}
      <div className="actions">
        {share.status === 'error' && (
          <button type="button" className="secondary" onClick={share.retry}>
            Try again
          </button>
        )}
        {share.status === 'denied' ? (
          <button type="button" className="secondary" onClick={share.start}>
            Make a new link
          </button>
        ) : (
          <>
            <button type="button" className="secondary" onClick={() => setShowCode(!showCode)}>
              {showCode ? 'Hide QR code' : 'Show QR code'}
            </button>
            <button type="button" className="secondary" onClick={copy}>
              {copied ? 'Copied!' : 'Copy link'}
            </button>
            {'share' in navigator && (
              <button type="button" className="secondary" onClick={() => navigator.share({ title: 'Wizard live scores', url }).catch(() => {})}>
                Send link
              </button>
            )}
          </>
        )}
        <button type="button" className="secondary" disabled={share.status === 'stopping'} onClick={share.stop}>
          Stop sharing
        </button>
      </div>
    </section>
  )
}
