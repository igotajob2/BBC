import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { LiveClock } from './LiveClock';
import { assetUrl } from '@/lib/assetUrl';

/**
 * The permanent editorial frontispiece. It stays useful with an empty database:
 * real photography, a ticking clock and a clear identity carry the page before
 * any stories are published.
 */
export function EditorialHero() {
  return (
    <section className="frame-corners relative my-6 overflow-hidden border border-border bg-[#080808] text-white">
      <div className="grid gap-0 md:grid-cols-[1.08fr_0.92fr]">
        <div className="reveal flex flex-col justify-between gap-10 p-8 md:p-10 lg:p-14">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
              <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-gold" />
              <span>BBC News / World Service</span>
            </div>
            <h1 className="news-headline mt-6 max-w-2xl text-5xl sm:text-6xl lg:text-7xl">
              The world, <span className="text-gradient">reported.</span>
            </h1>
            <div className="rule-draw mt-8 h-px w-28 bg-gold" />
          </div>

          <div>
            <p className="max-w-lg text-base leading-relaxed text-white/65 md:text-lg">
              Independent reporting, live coverage and analysis from across the world.
            </p>
            <Link
              to="/live-news"
              className="rule-link mt-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold"
            >
              Follow live <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
            <span className="flex items-center gap-2 text-gold"><span className="live-dot h-1.5 w-1.5 rounded-full bg-gold" />On air</span>
            <span>London <LiveClock /></span>
            <span className="hidden sm:inline">Broadcasting since 1922</span>
          </div>
        </div>

        <div
          className="reveal image-zoom scan-line relative h-[260px] border-t border-white/15 md:h-[340px] md:border-l md:border-t-0"
          style={{ '--delay': '110ms' } as React.CSSProperties}
        >
          <img
            src={assetUrl('/images/bbc-sign.jpg')}
            alt="BBC signage"
            className="photo-gold absolute inset-0 h-full w-full object-contain p-5"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
          <div className="absolute right-0 top-0 p-5">
            <span className="font-mono text-[10px] tracking-[0.2em] text-gold">01 / 03</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
            <p className="utility-label !text-white/55">BBC / On air</p>
            <p className="news-headline mt-2 text-2xl md:text-3xl">The signal, worldwide.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
