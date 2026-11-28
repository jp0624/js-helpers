import {useEffect,useMemo,useState} from 'react';
import data from './examples.json';
import previewUrl from './style-previews.json?url';
import './App.css';
type Example={id:string;language:string;category:string;title:string;description:string;code:string;output:string;source:string;legacy?:boolean};
const examples: Example[] = data;
const languages = {
  JavaScript: { short: 'JS', runtime: 'Node.js 24', extension: '.mjs', note: 'Run with Node.js 24. Examples use built-in APIs.' },
  Python: { short: 'PY', runtime: 'Python 3.11+', extension: '.py', note: 'Run with Python 3.11 or later. Standard library only.' },
  CSS: { short: 'CSS', runtime: 'Native CSS', extension: '.html', note: 'Open the downloaded HTML file in a modern browser.' },
  'Tailwind CSS': { short: 'TW', runtime: 'Tailwind CSS 4', extension: '.html', note: 'Use the markup in a Tailwind CSS 4 project, or open the standalone HTML download.' },
} as const;
type Language = keyof typeof languages;
const languageNames = Object.keys(languages) as Language[];
const runnableCount = examples.filter(example => !example.legacy && (example.language === 'JavaScript' || example.language === 'Python')).length;
const archivedCount = examples.filter(example => example.legacy).length;
export default function App(){
 const [language,setLanguage]=useState<Language>('JavaScript'),[category,setCategory]=useState('All categories'),[query,setQuery]=useState(''),[selected,setSelected]=useState('javascript-1'),[dark,setDark]=useState(()=>document.documentElement.dataset.theme==='dark'),[message,setMessage]=useState(''),[onlySaved,setOnlySaved]=useState(false);
 const [saved,setSaved]=useState<string[]>(()=>{try{const stored=JSON.parse(localStorage.getItem('devhelpers.saved')||'[]');return Array.isArray(stored)?stored:[]}catch{return []}});
 const [previewWidth, setPreviewWidth] = useState('100%');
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
 const preview = active ? previews?.[active.id] : undefined;
 function toggle(){const next=!dark;setDark(next);document.documentElement.dataset.theme=next?'dark':'light';try{localStorage.setItem('devhelpers.theme',next?'dark':'light')}catch{}}
 function bookmark(id:string){const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];setSaved(next);try{localStorage.setItem('devhelpers.saved',JSON.stringify(next))}catch{setMessage('Saved for this visit; browser storage is unavailable.')}}
 async function copy(){if(!active)return;try{await navigator.clipboard.writeText(active.code);setMessage('Code copied.')}catch{setMessage('Copy is unavailable. Select the code and copy it manually.')}}
 function download() {
  if (!active || (isStyleSection && !preview)) return;
  const extension = active.legacy ? '.txt' : languages[language].extension;
  const type = preview ? 'text/html;charset=utf-8' : 'text/plain;charset=utf-8';
  const url = URL.createObjectURL(new Blob([preview ?? active.code], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = active.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + extension;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setMessage('Snippet downloaded.');
 }
 return <><header><a className="brand" href="/"><span>⌘</span> dev<span className="brand-light">helpers</span><small>/ 02</small></a><div><a href="#library" className="nav-link">The library</a><a href="https://github.com/jp0624/js-helpers" target="_blank" rel="noreferrer" className="nav-link">Source ↗</a><button onClick={toggle} aria-label={dark?'Switch to light theme':'Switch to dark theme'}>{dark?'☀ Light':'◐ Dark'}</button></div></header>
 <main><section className="hero"><div><p className="eyebrow">LESS SEARCHING. MORE BUILDING.</p><h1>Good code.<br/><span>Within reach.</span></h1><p className="intro">A practical companion for the work between ideas.<br/>Search JavaScript, Python, CSS and Tailwind CSS examples.</p><div className="stats">{languageNames.map(name => <span key={name}><strong>{examples.filter(example => example.language === name && !example.legacy).length}</strong> {name}</span>)}</div></div><div className="terminal" aria-label="Example of a JavaScript transformation"><div className="terminal-bar"><i/><i/><i/><span>~/workspace/ideas.js</span></div><pre><span className="comment">// Small helpers. Clear intent.</span>{'\n\n'}<span className="purple">const</span> unique = values =&gt;{'\n'}  [...<span className="purple">new</span> Set(values)];{'\n\n'}<span className="blue">unique</span>([1, 2, 2, 3]);{'\n'}<span className="comment">// → [1, 2, 3]</span></pre><div className="terminal-foot"><span>● JAVASCRIPT + PYTHON</span><span>{runnableCount} RUNNABLE EXAMPLES</span></div></div></section>
 <section id="library" className="library"><div className="library-head"><div><p className="eyebrow">01 / THE TOOLKIT</p><h2>Find your next building block.</h2></div><div className="language-tabs" role="group" aria-label="Language">{languageNames.map(lang=><button key={lang} aria-pressed={language===lang} onClick={()=>{setLanguage(lang);setCategory('All categories');setMessage('')}}>{languages[lang].short === lang ? lang : <>{languages[lang].short} <span>{lang}</span></>}</button>)}</div></div>
 <div className="filters"><label className="search">⌕ <input aria-label="Search examples" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search a concept, function or keyword…"/></label><label className="category-select"><span className="sr-only">Category</span><select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><button className={onlySaved?'chosen':''} aria-pressed={onlySaved} onClick={()=>setOnlySaved(!onlySaved)}>☆ Saved ({saved.length})</button></div>
 <div className="workspace"><aside><div className="result-label">{filtered.length} EXAMPLES <span>{languages[language].runtime}</span></div><div className="results">{filtered.map(e=><button className={active?.id===e.id?'selected':''} key={e.id} onClick={()=>{setSelected(e.id);setMessage('')}} aria-pressed={active?.id===e.id}><span className="category">{e.category}</span><strong>{e.title}</strong><small>{saved.includes(e.id)?'★ Saved':'View example'} →</small></button>)}{!filtered.length&&<p className="empty">No examples match. Try another term or clear your filters.</p>}</div></aside>
 <article className="detail">{active?<><div className="detail-head"><div><p className="eyebrow">{active.category}</p><h3>{active.title}</h3></div><button className="save" onClick={()=>bookmark(active.id)} aria-label={saved.includes(active.id)?'Remove saved example':'Save example'} aria-pressed={saved.includes(active.id)}>{saved.includes(active.id)?'★':'☆'}</button></div><p className="description">{active.description}</p><div className="code-toolbar"><span>{active.legacy ? 'original snippet' : 'example' + languages[language].extension}</span><div><button onClick={copy}>Copy code</button><button onClick={download} disabled={isStyleSection && !preview}>Download ↓</button></div></div><pre className="code" tabIndex={0} aria-label="Example code"><code>{active.code}</code></pre>{isStyleSection && <section className="example-preview" aria-label="Live preview">
 <div className="preview-heading"><p className="eyebrow">LIVE PREVIEW</p><label>Viewport <select disabled={!preview} value={previewWidth} onChange={event => setPreviewWidth(event.target.value)}>
 <option value="100%">Fit panel</option><option value="320px">320 px</option><option value="640px">640 px</option><option value="1024px">1024 px</option>
 </select></label></div>
 {preview ? <div className="preview-viewport"><iframe key={active.id} title={active.title + ' preview'} sandbox="" srcDoc={preview} style={{width: previewWidth}} /></div>
 : previewError ? <p className="description" role="status">The preview couldn't load. <button onClick={() => {setPreviewError(false); setPreviewAttempt(attempt => attempt + 1)}}>Retry preview</button></p>
 : <p className="description" role="status">Loading preview…</p>}
 </section>}{active.output&&<div className="output"><p className="eyebrow">OUTPUT</p><pre>{active.output}</pre></div>}<p className="runtime-note">{active.legacy?'Original source preserved; React fragments need their original component context.':languages[language].note}</p><p role="status" className="feedback">{message}</p></>:<div className="empty"><h3>A fresh search?</h3><p>Clear the search or choose another category.</p><button onClick={()=>{setQuery('');setCategory('All categories');setOnlySaved(false)}}>Reset filters</button></div>}</article></div></section>
 <footer><span>devhelpers / Built to be useful.</span><span>{examples.length} examples, including {archivedCount} from the original JavaScript Field Guide.</span><a href="https://github.com/jp0624/js-helpers" target="_blank" rel="noreferrer">View repository ↗</a></footer></main></>
}
