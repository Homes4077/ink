import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowUpRight, Bookmark, Check, Menu, Plus, Search, X } from 'lucide-react';
import { INITIAL_ARTWORKS } from './data/artworks';
import CommissionForm from './components/CommissionForm';

const TOPICS = ['Everything', 'Blackwork', 'Fine line', 'Portrait', 'Botanical', 'Lettering'];
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};
const fitThought = (pin) => {
  const placement = `${pin.placement || ''}`.toLowerCase();
  const style = `${pin.style || ''}`.toLowerCase();
  if (placement.includes('spine') || placement.includes('back')) return 'Vertical pieces change with posture. Check the stencil standing naturally, not only in the mirror.';
  if (placement.includes('forearm') || placement.includes('arm')) return 'Arm pieces rotate as you move. Look at the design with your arm relaxed and turned both ways.';
  if (style.includes('fine line')) return 'Fine detail needs breathing room. The chosen size matters as much as the drawing.';
  if (style.includes('blackwork') || style.includes('tribal')) return 'Open skin can be part of the composition. Ask how the dark areas and gaps will sit on your shape.';
  return 'Scale and body movement will change the feel. Use this as a starting point for the stencil conversation.';
};

function App() {
  const [page, setPage] = useState('discover');
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('Everything');
  const [boardOnly, setBoardOnly] = useState(false);
  const [saved, setSaved] = useState(() => readStore('ink-atlas-saved', []));
  const [pins, setPins] = useState(() => readStore('ink-atlas-pins', INITIAL_ARTWORKS));
  const [selected, setSelected] = useState(null);
  const [bookingPrefill, setBookingPrefill] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    if (!selected) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selected]);

  const shownPins = useMemo(() => pins.filter((pin) => {
    const text = `${pin.title} ${pin.style} ${pin.placement} ${pin.story} ${(pin.tags || []).join(' ')}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase().trim());
    const matchesTopic = topic === 'Everything' || text.includes(topic.toLowerCase());
    return matchesQuery && matchesTopic && (!boardOnly || saved.includes(pin.id));
  }), [pins, query, topic, boardOnly, saved]);

  const toggleSave = (id) => {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
    setSaved(next);
    localStorage.setItem('ink-atlas-saved', JSON.stringify(next));
  };

  const addReference = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const pin = { id: `reference-${Date.now()}`, title: file.name.replace(/\.[^.]+$/, ''), style: 'Your reference', placement: 'To be decided', story: 'A reference you added to your private idea board.', imageUrl: reader.result, tags: ['reference'] };
      const nextPins = [pin, ...pins];
      const nextSaved = [pin.id, ...saved];
      setPins(nextPins); setSaved(nextSaved);
      localStorage.setItem('ink-atlas-pins', JSON.stringify(nextPins));
      localStorage.setItem('ink-atlas-saved', JSON.stringify(nextSaved));
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const requestIdea = (pin) => {
    setBookingPrefill({ placement: pin.placement, concept: `I like the direction of “${pin.title}” — ${pin.style}.` });
    setSelected(null); setPage('booking'); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return <div className="atlas-app">
    <header className="topbar">
      <a className="wordmark" href="#discover" onClick={(e) => { e.preventDefault(); setPage('discover'); setBoardOnly(false); }} aria-label="Ink Atlas home"><span className="mark">i.</span><span>ink atlas<small>MWASARU JEFF · NAIROBI</small></span></a>
      <nav className={`main-nav ${mobileMenu ? 'is-open' : ''}`}>
        <button className={page === 'discover' && !boardOnly ? 'active' : ''} onClick={() => { setPage('discover'); setBoardOnly(false); setMobileMenu(false); }}>Discover</button>
        <button className={boardOnly ? 'active' : ''} onClick={() => { setPage('discover'); setBoardOnly(true); setMobileMenu(false); }}>My board <span className="saved-count">{saved.length}</span></button>
        <button className={page === 'booking' ? 'active' : ''} onClick={() => { setBookingPrefill(null); setPage('booking'); setMobileMenu(false); }}>Start an idea <ArrowUpRight size={14}/></button>
      </nav>
      <div className="top-actions"><span className="availability"><i/>Nairobi · By consultation</span><button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X/> : <Menu/>}</button></div>
    </header>

    {page === 'booking' ? <main className="booking-page"><button className="back-link" onClick={() => setPage('discover')}><ArrowLeft size={15}/> Back to the board</button><CommissionForm prefill={bookingPrefill} /></main> : <main>
      <section className="intro">
        <div className="intro-copy"><p className="eyebrow">TATTOOS BY MWASARU JEFF · NAIROBI</p><h1>{boardOnly ? <>Your board,<br/><em>your next piece.</em></> : <>Seen on skin.<br/><em>Made by Jeff.</em></>}</h1><p className="intro-deck">Browse completed tattoos from the studio. Save the work you connect with, then bring those ideas into your own brief.</p></div>
        <div className="intro-note"><span>STUDIO NOTE 01</span><p>Start with the work. Keep the parts that feel like you.</p><button onClick={() => document.querySelector('.board-grid')?.scrollIntoView({ behavior: 'smooth' })}>Browse the archive <ArrowDownRight size={15}/></button></div>
      </section>

      <section className="discovery" aria-label={boardOnly ? 'Saved tattoo ideas' : 'Completed tattoos by Mwasaru Jeff'}>
        <div className="board-tools"><label className="searchbox"><Search size={18}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a feeling, subject, or placement"/></label><label className="upload-button"><Plus size={16}/> Add a reference<input type="file" accept="image/*" onChange={addReference}/></label></div>
        <div className="topic-row">{TOPICS.map((item) => <button key={item} className={topic === item ? 'selected' : ''} onClick={() => setTopic(item)}>{item}</button>)}<span className="results-count">{shownPins.length} {shownPins.length === 1 ? 'piece' : 'pieces'}</span></div>

        {shownPins.length ? <div className="board-grid">{shownPins.map((pin, index) => {
          const isSaved = saved.includes(pin.id);
          return <article className={`pin-card pin-${index % 5}`} key={pin.id}>
            <button className="pin-image" onClick={() => setSelected(pin)} aria-label={`Open ${pin.title}`}><img src={pin.imageUrl} alt={pin.title} loading={index > 5 ? 'lazy' : 'eager'}/><span className="image-index">{String(index + 1).padStart(2, '0')}</span></button>
            <div className="pin-meta"><div><p className="pin-kicker">{pin.style} <span>·</span> {pin.placement}</p><button className="pin-title" onClick={() => setSelected(pin)}>{pin.title}</button></div><button className={`save-button ${isSaved ? 'is-saved' : ''}`} onClick={() => toggleSave(pin.id)} aria-label={isSaved ? 'Remove from board' : 'Save to board'}>{isSaved ? <Check size={16}/> : <Bookmark size={16}/>}</button></div>
          </article>;
        })}</div> : <div className="empty-board"><span>{boardOnly ? 'YOUR BOARD IS QUIET' : 'NO MATCHES YET'}</span><h2>{boardOnly ? 'Save a few ideas.' : 'Try another thread.'}</h2><p>{boardOnly ? 'Tap the bookmark on a piece to keep it here.' : 'Search a subject or choose a different style above.'}</p>{!boardOnly && <button onClick={() => { setQuery(''); setTopic('Everything'); }}>Clear filters</button>}</div>}
      </section>
      <section className="closing-note"><div><span className="eyebrow">WHEN YOU’RE READY</span><h2>Bring the rough idea.<br/><em>We’ll find its shape.</em></h2></div><button onClick={() => { setBookingPrefill(null); setPage('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Start a conversation <ArrowUpRight size={16}/></button><small>Custom work by consultation · Nairobi</small></section>
    </main>}

    <footer className="site-footer"><span>INK ATLAS <span>×</span> MWASARU JEFF</span><span>AN OPEN SKETCHBOOK FOR THE NEXT PIECE</span><a href="https://instagram.com/mwasaru_jeff" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={12}/></a></footer>

    {selected && <div className="detail-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}><section className="detail-panel" role="dialog" aria-modal="true" aria-label={selected.title}><button className="close-detail" onClick={() => setSelected(null)} aria-label="Close"><X/></button><div className="detail-photo"><img src={selected.imageUrl} alt={selected.title}/></div><div className="detail-copy"><span className="eyebrow">COMPLETED TATTOO · {selected.style}</span><h2>{selected.title}</h2><p className="detail-placement">{selected.placement}</p><p>{selected.story}</p><div className="artist-note"><span>THINK ABOUT THE FIT</span><p>{fitThought(selected)}</p></div><div className="detail-actions"><button className="save-detail" onClick={() => toggleSave(selected.id)}>{saved.includes(selected.id) ? <Check size={16}/> : <Bookmark size={16}/>} {saved.includes(selected.id) ? 'Saved to your board' : 'Save this piece'}</button><button className="conversation-button" onClick={() => requestIdea(selected)}>Use as a starting point <ArrowUpRight size={16}/></button></div></div></section></div>}
  </div>;
}

export default App;
