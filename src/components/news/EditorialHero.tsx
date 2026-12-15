import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

/**
 * A permanent editorial frontispiece. It stays useful with an empty database:
 * the structure and identity carry the page even before stories are published.
 */
export function EditorialHero() {
  return (
    <section className="frame-corners relative my-6 border border-border bg-[#080808] text-white">
      <div className="grid gap-10 p-8 md:grid-cols-[1.5fr_1fr] md:p-10 lg:p-16">
        <div className="reveal flex flex-col justify-between gap-10">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-gold">
              <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-gold" />
              <span>BBC News / World Service</span>
            </div>
            <h1 className="news-headline mt-6 max-w-3xl text-5xl sm:text-6xl lg:text-7xl">
              The world, <span className="text-gradient">reported.</span>
            </h1>
            <div className="rule-draw mt-8 h-px w-28 bg-gold" />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-lg text-base leading-relaxed text-white/60 md:text-lg">
              Independent reporting, live coverage and analysis from across the world.
            </p>
            <Link
              to="/live-news"
              className="rule-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold"
            >
              Follow live <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="reveal flex flex-col justify-between gap-8 border-white/15 md:border-l md:pl-8 lg:pl-10" style={{ '--delay': '110ms' } as React.CSSProperties}>
          <div className="space-y-5">
            {[
              { index: '01', label: 'Live', detail: 'Updates as they happen' },
              { index: '02', label: 'Analysis', detail: 'Context, not noise' },
              { index: '03', label: 'World Service', detail: 'Reporting without borders' },
            ].map(item => (
              <div key={item.index} className="flex items-start gap-4 border-b border-white/10 pb-5 last:border-0">
                <span className="font-mono text-[10px] text-gold pt-1">{item.index}</span>
                <div>
                  <p className="font-headline text-xl leading-none">{item.label}</p>
                  <p className="utility-label mt-2 !text-white/45">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-white/35">
            British Broadcasting Corporation
          </p>
        </div>
      </div>
    </section>
  );
}
