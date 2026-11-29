import {useEffect,useLayoutEffect,useRef,useMemo,useState} from 'react';
import data from './examples.json';
import sql from './catalog-sql.json';
import node from './catalog-node.json';
import typescript from './catalog-typescript.json';
import reactCatalog from './catalog-react.json';
import nextCatalog from './catalog-next.json';
import components from './catalog-components.json';
import shell from './component-shell.html?raw';
import {componentDocument} from './component-document.mjs';
import web from './catalog-web.json';
import previewUrl from './catalog-previews.json?url';
import './App.css';
type Example={id:string;language:string;category:string;title:string;description:string;code:string;output:string;source:string;filename?:string;legacy?:boolean};
const examples: Example[] = [...data, ...sql, ...node, ...typescript, ...components,...reactCatalog,...nextCatalog,...web];
const languages = {
  'UI Components': {short: 'UI', runtime: 'HTML & CSS', extension: '.html', note: 'Download the standalone HTML file to try the component in your browser.'},
  React: {short:'React',runtime:'React 19 · TSX',extension:'.tsx',note:'Import the downloaded component into your React project.'},
  'Next.js': {short:'Next',runtime:'Next.js App Router',extension:'.tsx',note:'Use the path in the first comment to place this TSX file in your App Router project.'},
  JavaScript: { short: 'JS', runtime: 'Node.js 24', extension: '.mjs', note: 'Run with Node.js 24. Examples use built-in APIs.' },
  Python: { short: 'PY', runtime: 'Python 3.11+', extension: '.py', note: 'Run with Python 3.11 or later. Standard library only.' },
  CSS: { short: 'CSS', runtime: 'Native CSS', extension: '.html', note: 'Open the downloaded HTML file in a modern browser.' },
  'Tailwind CSS': { short: 'TW', runtime: 'Tailwind CSS 4', extension: '.html', note: 'Use the markup in a Tailwind CSS 4 project, or open the standalone HTML download.' },
  SQL: { short: 'SQL', runtime: 'SQLite', extension: '.sql', note: 'Run this script in an empty SQLite 3.45+ database.' },
  'Node.js': { short: 'Node', runtime: 'Node.js 24', extension: '.mjs', note: 'Save as an ES module and run with Node.js 24.' },
  TypeScript: { short: 'TS', runtime: 'TypeScript 5.9+', extension: '.ts', note: 'Compile with TypeScript 5.9+ using strict mode, ESNext target and module, and forced module detection. Run the emitted JavaScript in Node.js 24.' },
} as const;
type Language = keyof typeof languages;
const languageSlug = (name: Language) => name.toLowerCase().replaceAll('.', '').replaceAll(' ', '-');
const params = new URLSearchParams(location.search);
const initialExample = examples.find(example => example.id === params.get('example'));
const initialLanguage = initialExample?.language as Language | undefined;

function ThemeIcon({ dark }: { dark: boolean }) {
 return <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></> : <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.618.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.216.825-.004.803.401"/>}
 </svg>;
}

function Artwork({ name, priority = false, onLoad }: { name: string; priority?: boolean; onLoad?: () => void }) {
 return <img className="parallax-art" src={'/images/' + name + '.webp'} srcSet={'/images/' + name + '-small.webp 768w, /images/' + name + '.webp 1536w'} sizes="100vw" width={1536} height={1024} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'low'} decoding="async" alt="" onLoad={onLoad} />;
}
const heroSlides = [
 'developer-console',
 'developer-profile',
 'server-aisle',
 'pair-debugging',
 'engineer-rack',
 'compute-board',
];

function Hero() {
 const [active, setActive] = useState(0);
 const [target, setTarget] = useState(0);
 const [ready, setReady] = useState(() => new Set<number>());
 const [playing, setPlaying] = useState(true);
 const [visible, setVisible] = useState(() => !document.hidden);
 const [requested, setRequested] = useState(() => new Set([0, 1]));

 useEffect(() => {
  const syncVisibility = () => setVisible(!document.hidden);
  document.addEventListener('visibilitychange', syncVisibility);
  return () => {
   document.removeEventListener('visibilitychange', syncVisibility);
  };
 }, []);

 useEffect(() => {
  if (!playing || !visible || active !== target) return;
  const timer = window.setTimeout(() => showSlide((active + 1) % heroSlides.length), 7000);
  return () => window.clearTimeout(timer);
 }, [active, playing, visible, target]);

 useEffect(() => {
  if (ready.has(target)) setActive(target);
 }, [target, ready]);

 const heroRef = useRef<HTMLElement>(null);
 useEffect(() => {
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  function update() {
   frame=0;
   const hero=heroRef.current;
   if(!hero)return;
   const bounds=hero.getBoundingClientRect();
   const offset=media.matches?0:Math.max(-28,Math.min(45,-bounds.top*0.13));
   hero.style.setProperty('--panel-offset',offset+'px');
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  update();
  window.addEventListener('scroll',schedule,{passive:true});
  media.addEventListener('change',schedule);
  return ()=>{window.removeEventListener('scroll',schedule);media.removeEventListener('change',schedule);cancelAnimationFrame(frame);};
 }, []);
 function showSlide(index: number) {
  setRequested(current => new Set([...current, index, (index + 1) % heroSlides.length]));
  setTarget(index);
 }

 return <section ref={heroRef} className="hero parallax-panel hero-carousel" aria-labelledby="hero-title">
  <div className="hero-slides" aria-hidden="true">
   {heroSlides.map((name, index) => <div key={name} className="hero-slide" data-active={index === active}>
    {requested.has(index) && <Artwork name={name} priority={index === 0} onLoad={() => setReady(current => current.has(index) ? current : new Set([...current, index]))} />}
   </div>)}
  </div>
  <div className="hero-content">
   <p className="eyebrow">DEVELOPER REFERENCE</p>
   <h1 id="hero-title">The code<br/><span>reference.</span></h1>
   <p className="intro">Find a working example, see what it does, and take the code into your project.</p>
   <a className="hero-link" href="#library">Explore the library <span aria-hidden="true">↓</span></a>
  </div>
  <figure className="hero-terminal" aria-label="JavaScript example">
   <figcaption><span className="terminal-lamp" aria-hidden="true"/> unique.mjs <span>JavaScript</span></figcaption>
   <pre><code><span className="token-keyword">const</span> unique = values =&gt;{'\n'}  [...<span className="token-keyword">new</span> Set(values)];{'\n\n'}unique([1, 2, 2, 3]);{'\n'}<span className="token-output">// → [1, 2, 3]</span></code></pre>
   <a href="/reference/javascript/javascript-1/">Open this snippet ↗</a>
  </figure>
  <div className="hero-inventory"><strong>{examples.length.toLocaleString('en-CA')} <span>snippets</span></strong><nav aria-label="Examples per section">{languageNames.map(name=><a key={name} href={'/reference/'+languageSlug(name)+'/'}><b>{sectionCounts.get(name)}</b> {name}</a>)}</nav></div>
  <div className="hero-controls" role="group" aria-label="Hero imagery">
   {heroSlides.map((name, index) => <button className="hero-dot" key={name} type="button" aria-label={'Show image ' + (index + 1) + ' of ' + heroSlides.length} aria-pressed={index === active} onClick={() => {setPlaying(false);showSlide(index);}} />)}
   <button className="hero-playback" type="button" onClick={() => setPlaying(current => !current)} aria-label={playing ? 'Pause hero rotation' : 'Play hero rotation'}>
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">{playing ? <path d="M4 3h3v10H4zm5 0h3v10H9z"/> : <path d="M5 2.8 13 8l-8 5.2z"/>}</svg>
   </button>
  </div>
 </section>;
}

function jumpOnMobile(id: string) {
 if (window.matchMedia('(max-width: 700px)').matches) {
  requestAnimationFrame(() => {
   const element = document.getElementById(id);
   element?.focus({preventScroll:true});
   element?.scrollIntoView({block:'start'});
  });
 }
}
const logoFiles: Record<Language, string> = {
 React:'react','Next.js':'nextjs','UI Components': 'components', SQL: 'sqlite', 'Node.js': 'nodejs', TypeScript: 'typescript', JavaScript: 'javascript', Python: 'python', CSS: 'css', 'Tailwind CSS': 'tailwindcss',
};

function LanguageCardContent({ language }: { language: Language }) {
 return <>
  <b aria-hidden="true"><img src={'/images/languages/' + logoFiles[language] + '.svg'} width="28" height="28" alt="" /></b>
  <span>{language}</span>
  <small>{examples.filter(example => example.language === language).length} examples</small>
 </>;
}
const languageNames = [...new Set(examples.map(e=>e.language as Language))];
const sectionCounts = new Map(languageNames.map(name=>[name,examples.filter(e=>e.language===name).length]));
const archivedCount = examples.filter(example => example.legacy).length;
export default function App(){
 const [language,setLanguage]=useState<Language>(initialLanguage ?? 'JavaScript'),[category,setCategory]=useState('All categories'),[query,setQuery]=useState(''),[selected,setSelected]=useState(initialExample?.id ?? 'javascript-1'),[dark,setDark]=useState(()=>document.documentElement.dataset.theme==='dark'),[message,setMessage]=useState(''),[onlySaved,setOnlySaved]=useState(false);
 const [saved,setSaved]=useState<string[]>(()=>{try{const stored=JSON.parse(localStorage.getItem('devhelpers.saved')||'[]');return Array.isArray(stored)?stored:[]}catch{return []}});
 const [previewWidth, setPreviewWidth] = useState('100%');
 const [restoreVersion, setRestoreVersion] = useState(0);
 useLayoutEffect(() => {
  const capture = (event: Event) => {
   (event as CustomEvent).detail.library = {language, category, query, selected, onlySaved, previewWidth};
  };
  window.addEventListener('reference:capture',capture);
  return () => window.removeEventListener('reference:capture',capture);
 }, [language, category, query, selected, onlySaved, previewWidth]);
 useLayoutEffect(() => {
  function loadEntry() {
   const previous = history.state?.returnView?.library;
   const linked = examples.find(e => e.id === new URLSearchParams(location.search).get('example'));
   setLanguage(previous?.language ?? linked?.language ?? 'JavaScript');
   setCategory(previous?.category ?? 'All categories');
   setQuery(previous?.query ?? '');
   setSelected(previous?.selected ?? linked?.id ?? 'javascript-1');
   setOnlySaved(previous?.onlySaved ?? false);
   setPreviewWidth(previous?.previewWidth ?? '100%');
   setMessage('');
   setRestoreVersion(v=>v+1);
  }
  if(history.state?.returnView?.library) loadEntry();
  window.addEventListener('popstate',loadEntry);
  return () => window.removeEventListener('popstate',loadEntry);
 }, []);
 useLayoutEffect(() => {
  if(!restoreVersion) return;
  const frame=requestAnimationFrame(()=>window.dispatchEvent(new Event('reference:restore')));
  return ()=>cancelAnimationFrame(frame);
 },[restoreVersion]);
 function openSnippet(id:string) {
  window.dispatchEvent(new Event('reference:save'));
  const url=new URL(location.href);
  url.searchParams.set('example',id);
  url.hash='library';
  history.pushState({inlineSnippet:true},'',url);
  setSelected(id);
  setMessage('');
  jumpOnMobile('example-reader');
 }
 const isStyleSection = language === 'CSS' || language === 'Tailwind CSS';
 const [previews, setPreviews] = useState<Record<string, string> | null>(null);
 const [previewError, setPreviewError] = useState(false);
 const [previewAttempt, setPreviewAttempt] = useState(0);

 useEffect(() => {
  if (!isStyleSection || previews) return;
  const controller = new AbortController();
  async function loadPreviews() {
   try {
    const response = await fetch(previewUrl, {signal: controller.signal});
    if (!response.ok) throw new Error('Preview request failed');
    const documents = await response.json();
    if (!controller.signal.aborted) setPreviews(documents);
   } catch {
    if (!controller.signal.aborted) setPreviewError(true);
   }
  }
  void loadPreviews();
  return () => controller.abort();
 }, [isStyleSection, previewAttempt, previews]);

 const categories=['All categories',...new Set(examples.filter(e=>e.language===language).map(e=>e.category))];
 const filtered=useMemo(()=>examples.filter(e=>e.language===language&&(category==='All categories'||e.category===category)&&(!onlySaved||saved.includes(e.id))&&`${e.title} ${e.category} ${e.code}`.toLowerCase().includes(query.toLowerCase())),[language,category,query,onlySaved,saved]);
 const active=filtered.find(e=>e.id===selected)||filtered[0];
 const isComponent = language === 'UI Components';
 const preview = active && isComponent ? componentDocument(shell, active) : active && previews?.[active.id];
 function toggle(){const next=!dark;setDark(next);document.documentElement.dataset.theme=next?'dark':'light';try{localStorage.setItem('devhelpers.theme',next?'dark':'light')}catch{}}
 function bookmark(id:string){const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];setSaved(next);try{localStorage.setItem('devhelpers.saved',JSON.stringify(next))}catch{setMessage('Saved for this visit; browser storage is unavailable.')}}
 async function copy(){if(!active)return;try{await navigator.clipboard.writeText(isComponent && preview ? preview : active.code);setMessage('Code copied.')}catch{setMessage('Copy is unavailable. Select the code and copy it manually.')}}
 function download() {
  if (!active || (isStyleSection && !preview)) return;
  const extension = active.legacy ? '.txt' : languages[language].extension;
  const type = preview ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8';
  const url = URL.createObjectURL(new Blob([preview ?? active.code], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = active.filename ?? active.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + extension;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setMessage('Snippet downloaded.');
 }
 return <><a className="skip-library" href="#library">Skip to examples</a><header><a className="brand" href="/"><span aria-hidden="true">⌘</span> dev<span className="brand-light">helpers</span></a><nav aria-label="Main"><a href="#library" className="nav-link">The library</a><a href="#reference" className="nav-link">Code reference</a><button className="theme-toggle" onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'} title={dark ? 'Use light theme' : 'Use dark theme'}><ThemeIcon dark={dark} /></button></nav></header>
 <main className="library-layout"><Hero />
 <section id="library" className="library"><div className="library-head"><div><h2>Example library</h2></div><div className="language-tabs" role="group" aria-label="Language">{languageNames.map(lang=><button key={lang} aria-pressed={language===lang} onClick={()=>{setLanguage(lang);setQuery('');setCategory('All categories');setMessage('')}}><LanguageCardContent language={lang} /></button>)}</div></div>
 <div className="filters"><label className="search">⌕ <input aria-label="Search examples" value={query} onChange={e=>setQuery(e.target.value)} placeholder={"Search " + language + " examples…"}/></label><label className="category-select"><span className="sr-only">Category</span><select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><button className={onlySaved?'chosen':''} aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}>☆ Saved ({examples.filter(e=>e.language===language && saved.includes(e.id)).length})</button></div>
 <div className="workspace"><aside id="example-results" tabIndex={-1}><div className="result-label">{filtered.length} EXAMPLES <span>{languages[language].runtime}</span></div><div className="results">{filtered.map(e=><button className={active?.id===e.id?'selected':''} key={e.id} onClick={()=>openSnippet(e.id)} aria-pressed={active?.id===e.id}><span className="category">{e.category}</span><strong>{e.title}</strong>{saved.includes(e.id) && <small>★ Saved</small>}</button>)}{!filtered.length&&<p className="empty">No examples match. Try another term or clear your filters.</p>}</div></aside>
 <article className="detail" id="example-reader" tabIndex={-1}>{active?<>{(history.state?.inlineSnippet || params.has('example')) && <div className="reader-trail"><a className="snippet-back" data-reference-back href={'/reference/'+languageSlug(language)+'/'}>← Back</a><nav aria-label="Breadcrumb"><a href="/#library">Library</a> / <a href={'/reference/'+languageSlug(language)+'/'}>{language}</a> / <span>{active.category}</span> / <span aria-current="page">{active.title}</span></nav></div>}<div className="detail-head"><div><p className="eyebrow">{active.category}</p><h3>{active.title}</h3></div><button className="save" onClick={()=>bookmark(active.id)} aria-label={saved.includes(active.id)?'Remove saved example':'Save example'} aria-pressed={saved.includes(active.id)}>{saved.includes(active.id)?'★':'☆'}</button></div><p className="description">{active.description}</p><div className="code-toolbar"><span>{active.legacy ? 'original snippet' : (active.filename ?? 'example' + languages[language].extension)}</span><div><button onClick={copy}>Copy code</button><button onClick={download} disabled={isStyleSection && !preview}>Download ↓</button></div></div><pre className="code" tabIndex={0} aria-label="Example code"><code>{isComponent ? preview : active.code}</code></pre>{(isStyleSection || isComponent || language==='React') && <section className="example-preview" aria-label="Live preview">
 <div className="preview-heading"><p className="eyebrow">LIVE PREVIEW</p><label>Viewport <select disabled={!preview} value={previewWidth} onChange={event => setPreviewWidth(event.target.value)}>
 <option value="100%">Fit panel</option><option value="320px">320 px</option><option value="640px">640 px</option><option value="1024px">1024 px</option>
 </select></label></div>
 {language==='React' ? <div className="preview-viewport"><iframe key={active.id} title={active.title+' preview'} sandbox="allow-scripts allow-modals allow-downloads" src={'/react-preview/#'+active.id} style={{width:previewWidth}} /></div> : preview ? <div className="preview-viewport"><iframe key={active.id} title={active.title + ' preview'} sandbox={isComponent ? "allow-scripts allow-modals allow-downloads" : ""} srcDoc={preview} style={{width: previewWidth}} /></div>
 : previewError ? <p className="description" role="status">The preview couldn't load. <button onClick={() => {setPreviewError(false); setPreviewAttempt(attempt => attempt + 1)}}>Retry preview</button></p>
 : <p className="description" role="status">Loading preview…</p>}
 </section>}{active.output&&<div className="output"><p className="eyebrow">OUTPUT</p><pre>{active.output}</pre></div>}<a className="reader-link" href={'/reference/' + languageSlug(language) + '/' + active.id + '/'}>Open reference page ↗</a><p className="runtime-note">{active.legacy?'Original source preserved; React fragments need their original component context.':languages[language].note}</p><p role="status" className="feedback">{message}</p></>:<div className="empty"><h3>A fresh search?</h3><p>Clear the search or choose another category.</p><button onClick={()=>{setQuery('');setCategory('All categories');setOnlySaved(false)}}>Reset filters</button></div>}</article></div></section>
 <section id="reference" className="reference-banner parallax-panel"><Artwork name="compute-board" /><div className="reference-content"><p className="eyebrow">CODE REFERENCE</p><h2>Browse by language</h2><nav className="language-tabs" aria-label="Reference languages">{languageNames.map(name => <a key={name} href={'/reference/' + languageSlug(name) + '/'}><LanguageCardContent language={name} /></a>)}</nav></div></section>
 <footer><span>Dev Helpers</span><span>{examples.length} examples, including {archivedCount} from the original JavaScript Field Guide.</span><a href="https://github.com/jp0624/js-helpers" target="_blank" rel="noreferrer">View repository ↗</a></footer></main></>
}
