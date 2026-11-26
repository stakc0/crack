import { useEffect, useState } from 'react';

const BRAND = 'crack';
const CA = '38GvBPn2qqFaDsFXcZ4PBTHG5BpzogJuFF6hGePNpump';
const LOGO = '/logo.png';
const REFRESH_MS = 12_000;
const X_URL = 'https://x.com/crackonpump';

type DexPair = {
  marketCap?: number;
  fdv?: number;
  volume?: { h24?: number };
  txns?: { h24?: { buys?: number; sells?: number } };
};

function usd(value?: number | null) {
  if (value == null || Number.isNaN(value)) return 'pending';
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

async function loadDexPair(): Promise<DexPair | null> {
  try {
    const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${CA}`);
    if (!res.ok) return null;
    const body = await res.json();
    const pairs = Array.isArray(body?.pairs) ? body.pairs : [];
    return pairs.sort((a: DexPair, b: DexPair) => Number(b?.volume?.h24 ?? 0) - Number(a?.volume?.h24 ?? 0))[0] ?? null;
  } catch {
    return null;
  }
}

export default function App() {
  const [pair, setPair] = useState<DexPair | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const next = await loadDexPair();
      if (alive) setPair(next);
    };
    void load();
    const id = window.setInterval(() => void load(), REFRESH_MS);
    return () => { alive = false; window.clearInterval(id); };
  }, []);

  function copyCa() {
    void navigator.clipboard.writeText(CA);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <main className="crack-page">
      <header className="crack-nav">
        <a className="crack-brand" href="#top" aria-label="crack home">
          <img src={LOGO} alt="" className="crack-logo" />
          <span>{BRAND}</span>
        </a>
        <div className="crack-actions">
          <button type="button" onClick={copyCa}>{copied ? 'copied' : 'copy contract'}</button>
          <a href={X_URL} target="_blank" rel="noreferrer">x</a>
          <a href={`https://pump.fun/${CA}`} target="_blank" rel="noreferrer">buy crack</a>
        </div>
      </header>

      <section id="top" className="crack-hero">
        <img src={LOGO} alt="crack symbol" className="crack-hero-logo" />
        <div className="crack-type" aria-label="we have had inuf">
          <p className="crack-line">AI has cracked everything.</p>
          <p className="crack-line">no problem is too hard anymore.</p>
          <p className="crack-line">every industry is getting rewritten.</p>
          <p className="crack-line">every wall is getting cracked.</p>
          <p className="crack-line">the machine keeps opening doors.</p>
          <p className="crack-line crack-final">i have had crack.</p>
        </div>
      </section>

      <section className="crack-strip" aria-label="live stats">
        <Stat label="market cap" value={usd(pair?.marketCap ?? pair?.fdv ?? null)} />
        <Stat label="24h volume" value={usd(pair?.volume?.h24 ?? null)} />
        <Stat label="24h buys" value={pair?.txns?.h24?.buys == null ? 'pending' : pair.txns.h24.buys.toLocaleString()} />
      </section>

      <section className="crack-simple">
        <a href={`https://pump.fun/${CA}`} target="_blank" rel="noreferrer">buy crack on pump</a>
        <a href={`https://dexscreener.com/solana/${CA}`} target="_blank" rel="noreferrer">view chart</a>
        <a href={X_URL} target="_blank" rel="noreferrer">follow crack on x</a>
        <button type="button" onClick={copyCa}>{copied ? 'copied' : 'copy contract'}</button>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div><span>{label}</span><b>{value}</b></div>;
}
