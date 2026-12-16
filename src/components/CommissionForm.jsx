import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Copy, ImagePlus, Send, X } from 'lucide-react';

const COLOURS = ['Black & grey', 'Full colour', 'Black + red', 'Not sure yet'];

export default function CommissionForm({ prefill }) {
  const [form, setForm] = useState({ name: '', contact: '', idea: '', placement: '', width: '', height: '', colour: 'Not sure yet' });
  const [placementPhoto, setPlacementPhoto] = useState(null);
  const [referencePhoto, setReferencePhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [message, setMessage] = useState('');
  const [briefText, setBriefText] = useState('');

  useEffect(() => {
    if (prefill) setForm((current) => ({ ...current, placement: prefill.placement || current.placement, idea: prefill.concept || current.idea }));
  }, [prefill]);

  useEffect(() => {
    if (!placementPhoto) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(placementPhoto);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [placementPhoto]);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const sendBrief = async (event) => {
    event.preventDefault();
    const size = form.width && form.height ? `${form.width} × ${form.height} cm` : 'To be discussed';
    const text = [
      `Hi Jeff, I'd like to discuss a tattoo idea.`,
      `Name: ${form.name}`,
      `Contact: ${form.contact}`,
      `Idea: ${form.idea}`,
      `Placement: ${form.placement}`,
      `Approximate size: ${size}`,
      `Colour: ${form.colour}`,
      `Placement photo: ${placementPhoto?.name || 'I will attach this in the chat'}`,
      `Reference image: ${referencePhoto?.name || 'None'}`,
    ].join('\n');
    setBriefText(text);

    try {
      if (navigator.share) {
        const files = [placementPhoto, referencePhoto].filter(Boolean);
        const shareData = { title: 'Tattoo enquiry for Mwasaru Jeff', text };
        if (files.length && navigator.canShare?.({ files })) shareData.files = files;
        await navigator.share(shareData);
        setMessage(files.length ? 'Share opened. Choose Instagram or your preferred chat; attach any photo the share sheet left out.' : 'Share opened. Choose a contact method to send your brief.');
        return;
      }
      await navigator.clipboard.writeText(text);
      setMessage('Brief copied. Open Instagram and paste it into a message to Jeff; attach your photos there.');
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('Your brief is ready. Copy the text below, then send it with your photos.');
    }
  };

  const copyBrief = async () => {
    try { await navigator.clipboard.writeText(briefText); setMessage('Brief copied. Paste it into your message to Jeff and attach the photos.'); }
    catch { setMessage('Select the brief text below, copy it, and paste it into your message to Jeff.'); }
  };

  return <section className="commission-wrap">
    <header className="commission-heading"><span className="eyebrow">THE FIRST DRAFT</span><h1>Put it<br/><em>on the body.</em></h1><p>Show Jeff where you’re thinking. Add a placement photo, rough dimensions, and a colour direction. It’s fine if some details are still open.</p><div className="form-stamp">NAIROBI<br/>CUSTOM INK<br/>01 / BRIEF</div></header>
    <form className="commission-form" onSubmit={sendBrief}>
      <div className="commission-fields">
        <label>Your name<input required value={form.name} onChange={update('name')} placeholder="Name" autoComplete="name"/></label>
        <label>How can Jeff reach you?<input required value={form.contact} onChange={update('contact')} placeholder="Instagram handle or phone"/></label>
        <label className="wide-field">Tattoo idea<textarea required rows="4" value={form.idea} onChange={update('idea')} placeholder="Subject, meaning, references, anything you have so far…"/></label>
        <label className="wide-field">Placement on your body<input required value={form.placement} onChange={update('placement')} placeholder="For example: outside of right forearm"/></label>
        <div className="wide-field placement-upload"><label htmlFor="placement-photo">Photo of the placement</label><p>A quick, clear photo of the body area helps Jeff understand the space.</p><label className="drop-photo" htmlFor="placement-photo">{preview ? <img src={preview} alt="Placement photo preview"/> : <><ImagePlus/><span>Choose placement photo</span><small>JPG, PNG or HEIC</small></>}<input id="placement-photo" type="file" accept="image/*" capture="environment" required onChange={(e) => setPlacementPhoto(e.target.files?.[0] || null)}/></label>{placementPhoto && <button className="remove-photo" type="button" onClick={() => setPlacementPhoto(null)}>Remove photo <X size={13}/></button>}</div>
        <div className="size-fields"><span>Approximate size <small>cm</small></span><div><label><input aria-label="Width in centimeters" type="number" min="1" step="0.5" value={form.width} onChange={update('width')} placeholder="Width"/><small>W</small></label><b>×</b><label><input aria-label="Height in centimeters" type="number" min="1" step="0.5" value={form.height} onChange={update('height')} placeholder="Height"/><small>H</small></label></div></div>
        <fieldset className="colour-field"><legend>Colour direction</legend><div>{COLOURS.map((colour) => <label key={colour} className={form.colour === colour ? 'colour-selected' : ''}><input type="radio" name="colour" value={colour} checked={form.colour === colour} onChange={update('colour')}/><i className={`colour-swatch swatch-${COLOURS.indexOf(colour)}`}/>{colour}</label>)}</div></fieldset>
        <div className="wide-field reference-upload"><label htmlFor="reference-photo">Inspiration image <span>Optional</span></label><label className="reference-picker" htmlFor="reference-photo"><ImagePlus size={16}/>{referencePhoto ? referencePhoto.name : 'Add a sketch or visual reference'}<input id="reference-photo" type="file" accept="image/*" onChange={(e) => setReferencePhoto(e.target.files?.[0] || null)}/></label></div>
      </div>
      <button className="make-brief" type="submit"><Send size={16}/> Share brief with Jeff <ArrowUpRight size={15}/></button>
      <p className="form-note">Your photos stay on this device until you choose a share destination. You’ll review and send the message yourself.</p>
      {message && <p className="delivery-message" role="status">{message}</p>}
      {briefText && <div className="brief-result"><label htmlFor="message-draft">Message draft</label><textarea id="message-draft" readOnly rows="8" value={briefText} onFocus={(event) => event.target.select()}/><button type="button" className="copy-brief" onClick={copyBrief}><Copy size={14}/> Copy message</button></div>}
    </form>
  </section>;
}
