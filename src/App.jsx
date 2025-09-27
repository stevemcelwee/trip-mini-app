import React, { useEffect, useMemo, useState } from 'react'

const TYPE_CLASS = { Flight: 'b-sky', Train: 'b-emerald', Activity: 'b-amber', Other: '' }

const asDate = (v) => { if (!v) return; const t = Date.parse(v); return isNaN(t) ? undefined : new Date(t) }

const dHead = (d) => d ? d.toLocaleDateString(undefined, { weekday:'short', month:'short', day:'numeric' }) : 'No date'

const tHead = (d) => d ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''

const dayKey = (d) => d ? d.toISOString().slice(0,10) : 'No date'


export default function App(){

  const [events, setEvents] = useState([])

  const [q, setQ] = useState('')

  const [type, setType] = useState('All')

  useEffect(()=>{ fetch('/itinerary.json').then(r=>r.json()).then(setEvents).catch(()=>setEvents([])) },[])

  const filtered = useMemo(()=>{

    const qq = q.trim().toLowerCase()

    return events.filter(ev=>{

      if (type!=='All' && (ev.type ?? 'Other')!==type) return false

      if (!qq) return true

      const hay = [ev.title, ev.location, ev.origin, ev.destination, ev.airline_or_operator, ev.booking_reference, ev.notes].filter(Boolean).join(' ').toLowerCase()

      return hay.includes(qq)

    })

  },[events,q,type])

  const groups = useMemo(()=>{

    const m = new Map()

    for (const ev of filtered){ const s = asDate(ev.start); const k = dayKey(s); if(!m.has(k)) m.set(k, []); m.get(k).push(ev) }

    for (const arr of m.values()){ arr.sort((a,b)=>(asDate(a.start)?.getTime()??0)-(asDate(b.start)?.getTime()??0)) }

    return [...m.entries()].map(([k,arr])=>({ key:k, label: k==='No date'?'No date':dHead(asDate(arr[0]?.start)), items:arr })).sort((a,b)=>a.key<b.key?-1:1)

  },[filtered])

  const counts = useMemo(()=>{ const c={All:events.length}; for(const ev of events){ const t=ev.type??'Other'; c[t]=(c[t]??0)+1 } return c },[events])


  return (

    <div>

      <header>

        <div className='container' style={{display:'flex',gap:12,alignItems:'end',justifyContent:'space-between',flexWrap:'wrap'}}>

          <div>

            <h1>Trip Itinerary</h1>

            <div className='muted'>Search, filter, and view your flights, trains, and activities</div>

          </div>

          <div style={{display:'flex',gap:8,flex:1,maxWidth:720}}>

            <input value={q} onChange={e=>setQ(e.target.value)} placeholder='Search bookings, cities, refs...' style={{flex:1}}/>

            <select value={type} onChange={e=>setType(e.target.value)}>

              <option>All</option><option>Flight</option><option>Train</option><option>Activity</option><option>Other</option>

            </select>

          </div>

        </div>

      </header>

      <main className='container'>

        {groups.length===0 ? <Empty/> : (

          <div style={{display:'flex',flexDirection:'column',gap:32}}>

            {groups.map(g=> (

              <section key={g.key}>

                <h2>{g.label}</h2>

                <div className='grid'>

                  {g.items.map((ev,i)=>(<Card key={g.key+i} ev={ev}/>))}

                </div>

              </section>

            ))}

          </div>

        )}

      </main>

    </div>

  )

}


function Card({ev}){

  const t = ev.type ?? 'Other'

  const start = asDate(ev.start); const end = asDate(ev.end)

  const border = TYPE_CLASS[t]||''

  return (

    <div className={`card ${border}`}>

      <div style={{display:'flex',justifyContent:'space-between',gap:8}}>

        <div className='badge'>{t}</div>

        <div className='right'>

          <div>{dHead(start)}</div>

          <div>{tHead(start)}{start&&end?' → ':''}{tHead(end)}</div>

        </div>

      </div>

      <h3 style={{margin:'6px 0 4px', fontSize:18}}>{ev.title||'Untitled'}</h3>

      {ev.location && <div className='muted' style={{marginBottom:8}}>{ev.location}</div>}

      <div className='row'>

        {ev.origin && <div><div className='muted' style={{fontSize:12}}>From</div><div>{ev.origin}</div></div>}

        {ev.destination && <div><div className='muted' style={{fontSize:12}}>To</div><div>{ev.destination}</div></div>}

      </div>

      <div className='muted' style={{fontSize:12, marginTop:6}}>

        {ev.airline_or_operator && <div>Operator: {ev.airline_or_operator}</div>}

        {ev.booking_reference && <div>Booking Ref: {ev.booking_reference}</div>}

        {typeof ev.price_total==='number' && <div>Price: {ev.price_total.toLocaleString(undefined,{style:'currency',currency:'CAD'})}</div>}

        {ev.notes && <div>Notes: {ev.notes}</div>}

      </div>

      {!ev.start && (

        <details style={{marginTop:8}}>

          <summary>Original row</summary>

          <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(ev.raw,null,2)}</pre>

        </details>

      )}

    </div>

  )

}


function Empty(){

  return (

    <div className='card' style={{borderStyle:'dashed', textAlign:'center'}}>

      <h3>No items yet</h3>

      <div className='muted'>Make sure <code>public/itinerary.json</code> exists. You can regenerate it from your Excel file.</div>

    </div>

  )

}

