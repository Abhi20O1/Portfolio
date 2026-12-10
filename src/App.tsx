import { lazy, Suspense, useEffect, useState } from 'react';

const Paper = lazy(() => import('./designs/Paper'));
const ModelCard = lazy(() => import('./designs/ModelCard'));

type Design = 'paper' | 'modelcard';
const DESIGNS: { id: Design; label: string }[] = [
  { id: 'paper', label: 'Paper' },
  { id: 'modelcard', label: 'Model card' },
];

function readDesign(): Design {
  const q = new URLSearchParams(window.location.search).get('design');
  const d: Design = q === 'modelcard' ? 'modelcard' : 'paper';
  document.documentElement.dataset.design = d; // set before first paint to avoid a style flash
  return d;
}

export default function App() {
  const [design, setDesign] = useState<Design>(readDesign);

  useEffect(() => {
    document.documentElement.dataset.design = design;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', design === 'paper' ? '#2a2c2f' : '#08090b');
    const url = new URL(window.location.href);
    if (design === 'paper') url.searchParams.delete('design');
    else url.searchParams.set('design', design);
    window.history.replaceState(null, '', url);
  }, [design]);

  const choose = (d: Design) => {
    if (d === design) return;
    setDesign(d);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
        {design === 'paper' ? <Paper /> : <ModelCard />}
      </Suspense>
      <div className="design-switch" role="group" aria-label="Choose site design">
        <span>design</span>
        {DESIGNS.map((d) => (
          <button key={d.id} type="button" aria-pressed={design === d.id} onClick={() => choose(d.id)}>
            {d.label}
          </button>
        ))}
      </div>
    </>
  );
}
