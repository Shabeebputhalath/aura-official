import { useEffect, useState } from 'react';
import { Quote } from 'lucide-react';
import { useReveal } from '@/hooks/useReveal';
import { supabase, type Testimonial } from '@/lib/supabase';

/* ── Star renderer ──────────────────────────────────────────────────────── */
function StarRating({ rating }: { rating: number }) {
  const r = Math.min(5, Math.max(1, Math.round(rating)));
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <svg key={n} width="14" height="14" viewBox="0 0 24 24"
          fill={n <= r ? '#a89aff' : 'none'}
          stroke={n <= r ? '#a89aff' : 'rgba(255,255,255,0.2)'}
          strokeWidth="1.5">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

/* ── Fallback ───────────────────────────────────────────────────────────── */
const FALLBACK: Testimonial[] = [
  {
    id: 'f1', client_name: 'Sarah Chen', company: 'VOLT Industries',
    position: 'VP of Marketing', rating: 5,
    quote: 'AURA AI transformed our brand campaign into something that felt like a Hollywood production — at a fraction of the cost and timeline.',
    avatar_url: 'https://images.pexels.com/photos/38197025/pexels-photo-38197025.jpeg?auto=compress&cs=tinysrgb&w=200',
    is_published: true, sort_order: 1, created_at: '', updated_at: '',
  },
  {
    id: 'f2', client_name: 'Marcus Webb', company: 'Lumière',
    position: 'Creative Director', rating: 5,
    quote: 'We needed a product film that felt premium and otherworldly. What they delivered exceeded every expectation. It became our highest-performing ad creative.',
    avatar_url: 'https://images.pexels.com/photos/36687799/pexels-photo-36687799.jpeg?auto=compress&cs=tinysrgb&w=200',
    is_published: true, sort_order: 2, created_at: '', updated_at: '',
  },
  {
    id: 'f3', client_name: 'Elena Rodriguez', company: 'Atelier Noir',
    position: 'Head of Brand', rating: 5,
    quote: "The level of artistic direction combined with AI generation is unmatched. They don't just use AI — they direct it like filmmakers.",
    avatar_url: 'https://images.pexels.com/photos/36623225/pexels-photo-36623225.jpeg?auto=compress&cs=tinysrgb&w=200',
    is_published: true, sort_order: 3, created_at: '', updated_at: '',
  },
];

export default function Testimonials() {
  const { ref, visible } = useReveal();
  const [items, setItems] = useState<Testimonial[]>(FALLBACK);

  useEffect(() => {
    supabase
      .from('testimonials')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setItems(data as Testimonial[]);
        }
      });
  }, []);

  return (
    <section className="relative py-24 lg:py-32" style={{ background: '#050507' }}>
      <div className="mx-auto max-w-7xl px-6 lg:px-10">

        <div ref={ref} style={{ marginBottom: '4rem', padding: '0 clamp(0.5rem,2vw,1.5rem)' }}>
          <p className={`reveal section-label transition-all duration-700 ${visible ? 'reveal-visible' : ''}`}>
            Testimonials
          </p>
          <h2
            className={`reveal mt-6 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl transition-all duration-700 ${visible ? 'reveal-visible' : ''}`}
            style={{ transitionDelay: '100ms' }}
          >
            What Our <span className="text-gradient-accent">Clients Say</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {items.map((t, i) => (
            <TestimonialCard key={t.id} testimonial={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial, index }: { testimonial: Testimonial; index: number }) {
  const { ref, visible } = useReveal();

  return (
    <div
      ref={ref}
      className={`reveal flex flex-col rounded-2xl border border-white/[0.06] bg-ink-850 p-8 transition-all duration-700 hover:border-white/[0.12] hover:bg-ink-800 ${visible ? 'reveal-visible' : ''}`}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      <div className="flex items-center justify-between">
        <Quote className="h-7 w-7 text-accent-500/40" />
        {/* Stars */}
        <StarRating rating={testimonial.rating ?? 5} />
      </div>

      <p className="mt-6 flex-1 text-base leading-relaxed text-ink-100">
        "{testimonial.quote}"
      </p>

      <div className="mt-8 flex items-center gap-4 border-t border-white/[0.06] pt-6">
        {testimonial.avatar_url ? (
          <img
            src={testimonial.avatar_url}
            alt={testimonial.client_name}
            className="h-12 w-12 rounded-full object-cover border border-white/10"
            loading="lazy"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500/20 to-accent-700/20 text-sm font-semibold text-accent-300">
            {testimonial.client_name.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <div className="font-display text-sm font-semibold text-white">{testimonial.client_name}</div>
          <div className="text-xs text-ink-300">
            {testimonial.position}{testimonial.company ? `, ${testimonial.company}` : ''}
          </div>
        </div>
      </div>
    </div>
  );
}
