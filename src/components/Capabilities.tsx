import { useEffect, useRef, useState } from 'react';
import { useReveal } from '@/hooks/useReveal';
import { supabase } from '@/lib/supabase';

/* ── Types ───────────────────────────────────────────────────────────────── */
interface Reel {
  id: string;
  label: string;
  video_url: string | null;
  embed_code: string | null;   // stores the social link (Instagram, YouTube, etc.)
  sort_order: number;
  is_active: boolean;
}

/* ── The 8 local videos — always shown ──────────────────────────────────── */
const LOCAL_VIDEOS: Reel[] = [
  { id: 'v1', label: 'Camel',     video_url: '/videos/camel.mp4',   embed_code: null, sort_order: 1, is_active: true },
  { id: 'v2', label: 'Fragrance', video_url: '/videos/frag.mp4',    embed_code: null, sort_order: 2, is_active: true },
  { id: 'v3', label: 'Grandpa',   video_url: '/videos/grandpa.mp4', embed_code: null, sort_order: 3, is_active: true },
  { id: 'v4', label: 'Grapo',     video_url: '/videos/grapo.mp4',   embed_code: null, sort_order: 4, is_active: true },
  { id: 'v5', label: 'Laban',     video_url: '/videos/laban.mp4',   embed_code: null, sort_order: 5, is_active: true },
  { id: 'v6', label: 'Nahdi',     video_url: '/videos/nahdi.mp4',   embed_code: null, sort_order: 6, is_active: true },
  { id: 'v7', label: 'Onam',      video_url: '/videos/Onam.mp4',    embed_code: null, sort_order: 7, is_active: true },
  { id: 'v8', label: 'Watch',     video_url: '/videos/watch.mp4',   embed_code: null, sort_order: 8, is_active: true },
];

/* ── Section ─────────────────────────────────────────────────────────────── */
export default function Capabilities() {
  const { ref, visible } = useReveal();
  // Always start with the 8 local videos
  const [reels, setReels] = useState<Reel[]>(LOCAL_VIDEOS);
  const [dbLoaded, setDbLoaded] = useState(false);

  /* Fetch from DB and merge social links into the fixed 8 local videos */
  useEffect(() => {
    supabase
      .from('capabilities')
      .select('id, label, video_url, embed_code, sort_order, is_active')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          // Merge: for each local video, pick up embed_code (social link) from
          // the matching DB row (matched by label, case-insensitive).
          // The local video_url is always used — DB video_url is ignored.
          const dbMap = new Map(
            (data as Reel[]).map(r => [r.label.toLowerCase(), r])
          );
          setReels(
            LOCAL_VIDEOS.map(local => {
              const dbRow = dbMap.get(local.label.toLowerCase());
              return {
                ...local,
                // Only carry over the social link from DB
                embed_code: dbRow?.embed_code ?? local.embed_code,
              };
            })
          );
        }
        setDbLoaded(true);
      });
  }, []);

  return (
    <section
      id="works"
      style={{
        background: '#020202',
        padding: 'clamp(3rem,6vw,5rem) 0 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        ref={ref}
        style={{
          position: 'relative', zIndex: 1,
          padding: '0 clamp(1.25rem,4vw,2.5rem)',
          marginBottom: 'clamp(2rem,4vw,3rem)',
        }}
      >
        <p className={`reveal section-label transition-all duration-700 ${visible ? 'reveal-visible' : ''}`}>
          Selected Work
        </p>

        <div style={{ display:'flex', flexWrap:'wrap', alignItems:'flex-end', justifyContent:'space-between', gap:'1rem', marginTop:'1rem' }}>
          <h2
            className={`reveal font-display font-bold leading-[1.07] tracking-tight text-white transition-all duration-700 ${visible ? 'reveal-visible' : ''}`}
            style={{ fontSize:'clamp(2rem,4.5vw,3.75rem)', margin:0, transitionDelay:'80ms' }}
          >
            Stories in{' '}
            <em className="text-gradient-accent" style={{ fontStyle:'italic' }}>vertical</em>
            {' '}frames
          </h2>

          <p style={{ fontSize:'14px', color:'rgba(255,255,255,0.45)', maxWidth:'36ch', lineHeight:1.65, margin:0 }}>
            AI-crafted reels built for Instagram, TikTok and Shorts — cinematic from the very first second.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div
        className="reel-grid"
        style={{
          position: 'relative', zIndex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '2px',
          width: '90%',
          margin: '0 auto',
          alignItems: 'start',
        }}
      >
        <style>{`
          @media(max-width:900px){ .reel-grid{ grid-template-columns:repeat(2,minmax(0,1fr))!important } }
          .reel-card:hover { transform:translateY(-6px)!important; border-color:rgba(124,92,255,0.45)!important; box-shadow:0 20px 60px rgba(124,92,255,0.2)!important; }
        `}</style>

        {reels.map((reel, i) => (
          <ReelCard key={reel.id} reel={reel} index={i} />
        ))}
      </div>

      {/* Loading indicator — fades away once DB responds */}
      {!dbLoaded && (
        <div style={{ position:'absolute', bottom:'1rem', left:0, right:0, textAlign:'center',
          fontSize:'11px', color:'rgba(255,255,255,0.2)', pointerEvents:'none' }}>
          Loading…
        </div>
      )}
    </section>
  );
}

/* ── Reel card ────────────────────────────────────────────────────────────── */
function ReelCard({ reel, index }: { reel: Reel; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed,  setFailed]  = useState(false);

  /* embed_code column stores the social link (Instagram, YouTube, TikTok, etc.) */
  const socialHref = reel.embed_code?.trim() || null;
  const isExternal = Boolean(socialHref && socialHref.startsWith('http'));
  const offsetStyle = index % 2 === 1 ? { marginTop: 'clamp(1.5rem,3vw,3rem)' } : {};

  const play  = () => { videoRef.current?.play().catch(() => {}); setPlaying(true); };
  const pause = () => {
    if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 0; }
    setPlaying(false);
  };

  const cardStyle: React.CSSProperties = {
    display: 'block',
    textDecoration: 'none',
    position: 'relative',
    aspectRatio: '9/16',
    cursor: 'pointer',
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.06)',
    background: '#0a0a0f',
    transition: 'transform 0.45s ease, border-color 0.3s, box-shadow 0.3s',
    ...offsetStyle,
  };

  const inner = (
    <>
      {/* Video */}
      {reel.video_url && (
        <video
          ref={videoRef}
          src={reel.video_url}
          loop playsInline preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', display:'block' }}
        />
      )}

      {/* Fallback / error */}
      {(!reel.video_url || failed) && (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center',
          background:'#17131f', color:'rgba(255,255,255,0.3)', fontSize:'0.75rem', padding:'1rem', textAlign:'center' }}>
          {failed ? 'Could not load video' : 'No video'}
        </div>
      )}

      {/* Gradient */}
      <div aria-hidden="true" style={{ position:'absolute', inset:0, pointerEvents:'none',
        background:'linear-gradient(to bottom,rgba(0,0,0,0.35) 0%,transparent 35%,transparent 55%,rgba(0,0,0,0.82) 100%)' }} />

      {/* Top: label + index */}
      <div aria-hidden="true" style={{ position:'absolute', top:'1rem', left:'1rem', right:'1rem',
        display:'flex', alignItems:'center', justifyContent:'space-between', pointerEvents:'none' }}>
        <span style={{ background:'rgba(0,0,0,0.55)', backdropFilter:'blur(8px)', WebkitBackdropFilter:'blur(8px)',
          border:'1px solid rgba(255,255,255,0.12)', borderRadius:'9999px', padding:'4px 12px',
          fontSize:'10px', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase',
          color:'rgba(255,255,255,0.85)', whiteSpace:'nowrap' }}>
          {reel.label}
        </span>
        <span style={{ fontFamily:"'Figtree',sans-serif", fontStyle:'italic', fontSize:'1.1rem',
          fontWeight:600, color:'rgba(160,140,255,0.95)' }}>
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      {/* Play icon — hidden when playing */}
      {!playing && !failed && reel.video_url && (
        <span aria-hidden="true" style={{ position:'absolute', top:'50%', left:'50%',
          transform:'translate(-50%,-50%)', width:56, height:56, borderRadius:'50%',
          background:'rgba(124,92,255,0.35)', border:'1px solid rgba(124,92,255,0.6)',
          backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center',
          pointerEvents:'none' }}>
          <svg viewBox="0 0 24 24" width="22" height="22" style={{ marginLeft:3 }}>
            <path d="M8 5v14l11-7z" fill="white" />
          </svg>
        </span>
      )}

      {/* Instagram / social link indicator */}
      {isExternal && (
        <span aria-hidden="true" style={{ position:'absolute', top:'1rem', right:'1rem',
          width:28, height:28, borderRadius:'50%', background:'rgba(0,0,0,0.6)',
          backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="white">
            <path d="M7 17L17 7M9 7h8v8" stroke="white" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
        </span>
      )}

      {/* Bottom title */}
      <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'1.25rem 1rem', pointerEvents:'none' }}>
        <h3 style={{ fontFamily:"'Figtree',sans-serif", fontWeight:700,
          fontSize:'clamp(0.85rem,1.5vw,1.1rem)', color:'#ffffff', margin:0, lineHeight:1.2 }}>
          {reel.label}
        </h3>
      </div>
    </>
  );

  /* If social link → clicking opens it in new tab + still plays video on hover */
  if (isExternal) {
    return (
      <a href={socialHref!} target="_blank" rel="noopener noreferrer"
        className="reel-card" style={cardStyle}
        onMouseEnter={play} onMouseLeave={pause}>
        {inner}
      </a>
    );
  }

  /* No link → play/pause on hover & click */
  return (
    <a href="#" className="reel-card" style={cardStyle}
      onClick={e => { e.preventDefault(); playing ? pause() : play(); }}
      onMouseEnter={play} onMouseLeave={pause}>
      {inner}
    </a>
  );
}
