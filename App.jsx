import { useState, useEffect, useMemo } from "react";

const C = {
  bg: "#1C1A17", surface: "#22201A", surface2: "#2A271F",
  border: "#33302A", cream: "#F5F1E8", amber: "#D97B3F",
  green: "#5A6B5D", gray: "#8B8378", muted: "#5A5650",
  greenLight: "#DCE6DC", greenDark: "#3D5640",
  amberLight: "#F3DCC4", amberDark: "#8A4A1A",
  redLight: "#F0DADA", redDark: "#8B3030", red: "#C0504A",
};

const S = {
  app: { display:"flex", flexDirection:"column", minHeight:"100vh", fontFamily:"Inter, sans-serif", background:C.bg, color:C.cream },
  navbar: { background:"#15130F", borderBottom:`1px solid ${C.border}`, padding:"0 24px", display:"flex", alignItems:"center", height:56, gap:8, position:"sticky", top:0, zIndex:100 },
  brand: { fontFamily:"'Playfair Display', serif", fontSize:16, color:C.cream, marginRight:16, whiteSpace:"nowrap", cursor:"pointer" },
  brandSub: { fontFamily:"Inter", fontSize:10, color:C.amber, letterSpacing:2, display:"block", fontWeight:400 },
  navLinks: { display:"flex", gap:2, flex:1, overflowX:"auto" },
  navBtn: (active) => ({ background: active ? "#2A271F" : "transparent", color: active ? C.cream : C.gray, border:"none", padding:"6px 12px", borderRadius:6, fontSize:12, fontWeight: active ? 600 : 400, cursor:"pointer", whiteSpace:"nowrap", borderBottom: active ? `2px solid ${C.amber}` : "2px solid transparent" }),
  navSep: { width:1, background:C.border, margin:"14px 6px" },
  content: { flex:1, padding:32, maxWidth:1100, margin:"0 auto", width:"100%" },
  pageTitle: { fontSize:26, fontWeight:600, color:C.cream, marginBottom:4 },
  pageSub: { fontSize:14, color:C.gray, marginBottom:24, lineHeight:1.6 },
  kpiGrid: { display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))", gap:12, marginBottom:24 },
  kpi: { background:C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:"16px 18px" },
  kpiLabel: { fontSize:11, color:C.muted, marginBottom:4 },
  kpiVal: (color) => ({ fontSize:24, fontWeight:700, color: color || C.cream }),
  card: { background:C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:"16px 20px", marginBottom:12 },
  row: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderTop:`1px solid ${C.border}` },
  badge: (type) => {
    const styles = { green:{bg:C.greenLight,text:C.greenDark}, amber:{bg:C.amberLight,text:C.amberDark}, red:{bg:C.redLight,text:C.redDark}, gray:{bg:C.surface2,text:C.gray}, blue:{bg:"#E4EEF8",text:"#2A5A8A"} };
    const s = styles[type] || styles.gray;
    return { background:s.bg, color:s.text, fontSize:11, fontWeight:600, borderRadius:6, padding:"3px 10px" };
  },
  btn: (type) => type === "primary" ? { background:C.amber, color:C.bg, border:"none", borderRadius:8, padding:"9px 18px", fontWeight:600, fontSize:13, cursor:"pointer" } : { background:"transparent", color:C.gray, border:`1px solid ${C.border}`, borderRadius:8, padding:"8px 16px", fontSize:13, cursor:"pointer" },
  input: { background:C.bg, color:C.cream, border:`1px solid ${C.border}`, borderRadius:6, padding:"8px 12px", fontSize:13, width:"100%", boxSizing:"border-box", display:"block" },
  grid2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 },
  grid3: { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 },
};

function uid() { return Math.random().toString(36).slice(2,9); }
function today() { return new Date().toISOString().slice(0,10); }
function fmtDate(iso) { if(!iso) return ""; return new Date(iso).toLocaleDateString("fr-FR",{day:"2-digit",month:"short",year:"numeric"}); }

const MEMBRES = [
  {nom:"Léa Dupont", role:"Direction", avatar:"LD"},
  {nom:"Doris Koffi", role:"Direction", avatar:"DK"},
  {nom:"Emmanuel Lefébure", role:"Président", avatar:"EL"},
  {nom:"Marc Lefèvre", role:"Technique", avatar:"ML"},
  {nom:"Inès Bernard", role:"Administratif", avatar:"IB"},
  {nom:"Sami Cohen", role:"Comptable", avatar:"SC"},
];

const NAV_PUBLIC = [
  {id:"home", label:"Accueil", icon:"🏠"},
  {id:"studio", label:"Studio", icon:"🎚️"},
  {id:"formations", label:"Formations", icon:"🎓"},
  {id:"evenements", label:"Événements", icon:"📅"},
  {id:"boutique", label:"Boutique", icon:"🛍️"},
  {id:"reseau", label:"Réseau", icon:"🌐"},
];

const NAV_INTERNE = [
  {id:"direction", label:"Direction", icon:"🧭"},
  {id:"taches", label:"Tâches", icon:"✅"},
  {id:"compta", label:"Comptabilité", icon:"💶"},
  {id:"inventaire", label:"Inventaire", icon:"📦"},
  {id:"partenaires", label:"Partenaires", icon:"🤝"},
  {id:"association", label:"Association", icon:"🏛️"},
  {id:"actionnaires", label:"Actionnaires", icon:"👥"},
];

function Avatar({initials, size=32, color=C.amber}) {
  return <div style={{width:size,height:size,borderRadius:"50%",background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.35,fontWeight:700,color:C.bg,flexShrink:0}}>{initials}</div>;
}

function Badge({type, children}) { return <span style={S.badge(type)}>{children}</span>; }

function Btn({type="primary", onClick, children, style={}}) {
  return <button onClick={onClick} style={{...S.btn(type),...style}}>{children}</button>;
}

function Card({children, style={}}) {
  return <div style={{...S.card,...style}}>{children}</div>;
}

function KpiGrid({items}) {
  return <div style={S.kpiGrid}>{items.map(k=>(
    <div key={k.label} style={S.kpi}>
      <div style={S.kpiLabel}>{k.label}</div>
      <div style={S.kpiVal(k.color)}>{k.value}</div>
    </div>
  ))}</div>;
}

// ── PAGE HOME ──────────────────────────────────────────────────
function PageHome({setPage}) {
  return <div>
    <div style={{background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, padding:28, marginBottom:20, display:"flex", gap:24, alignItems:"center"}}>
      <div style={{flex:1}}>
        <p style={{color:C.amber, fontFamily:"'Playfair Display',serif", fontSize:11, letterSpacing:2, marginBottom:8}}>CENTRE D'ART SONORE</p>
        <h1 style={{fontSize:28, fontWeight:600, color:C.cream, marginBottom:12, fontFamily:"'Playfair Display',serif"}}>Le Château — où le son prend vie</h1>
        <p style={{color:C.gray, fontSize:14, lineHeight:1.7, marginBottom:20}}>Studio professionnel, formations, événements et réseau de professionnels de la musique et du son.</p>
        <div style={{display:"flex", gap:10}}>
          <Btn onClick={()=>setPage("studio")}>Réserver le studio</Btn>
          <Btn type="secondary" onClick={()=>setPage("reseau")}>Rejoindre le Réseau</Btn>
        </div>
      </div>
      <div style={{width:220, height:150, background:C.surface2, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0}}>
        <div style={{textAlign:"center"}}><div style={{fontSize:32}}>🏰</div><p style={{color:C.muted, fontSize:12, marginTop:8}}>Photo du Château</p></div>
      </div>
    </div>
    <div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10, marginBottom:20}}>
      {[{icon:"🎚️",label:"Studio",sub:"Enregistrement",page:"studio"},{icon:"🎓",label:"Formations",sub:"Apprenez",page:"formations"},{icon:"📅",label:"Événements",sub:"Programme",page:"evenements"},{icon:"🛍️",label:"Boutique",sub:"Disques & merch",page:"boutique"},{icon:"🌐",label:"Réseau",sub:"Communauté",page:"reseau"}].map(f=>(
        <div key={f.label} onClick={()=>setPage(f.page)} style={{background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:"14px 10px", textAlign:"center", cursor:"pointer"}}>
          <div style={{fontSize:22, marginBottom:6}}>{f.icon}</div>
          <div style={{fontSize:13, fontWeight:600, color:C.cream}}>{f.label}</div>
          <div style={{fontSize:11, color:C.muted}}>{f.sub}</div>
        </div>
      ))}
    </div>
    <div style={S.grid2}>
      <div>
        <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:12}}>Actualités</p>
        {[{tag:"Général",titre:"Lancement de la plateforme collaborative",date:"1 juil. 2026"},{tag:"Association",titre:"Nouveau partenariat avec la Ville",date:"20 juin 2026"},{tag:"Formation",titre:"Ouverture inscriptions Mastering",date:"5 juil. 2026"}].map(a=>(
          <Card key={a.titre} style={{marginBottom:8, padding:"12px 14px"}}>
            <p style={{color:C.amber, fontSize:10, letterSpacing:1, marginBottom:4}}>{a.tag.toUpperCase()}</p>
            <p style={{color:C.cream, fontSize:13, fontWeight:500}}>{a.titre}</p>
            <p style={{color:C.muted, fontSize:11, marginTop:4}}>{a.date}</p>
          </Card>
        ))}
      </div>
      <div>
        <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:12}}>Agenda</p>
        {[{jour:5,mois:"SEPT",titre:"Soirée portes ouvertes"},{jour:12,mois:"OCT",titre:"Festival sons et matières"},{jour:1,mois:"JUIL",titre:"Assemblée générale",passe:true}].map(e=>(
          <Card key={e.titre} style={{marginBottom:8, padding:"12px 14px", display:"flex", gap:12, alignItems:"center", opacity:e.passe?0.5:1}}>
            <div style={{background:C.surface2, borderRadius:6, padding:"6px 10px", textAlign:"center", minWidth:46}}>
              <div style={{color:C.amber, fontSize:18, fontWeight:700, lineHeight:1}}>{e.jour}</div>
              <div style={{color:C.muted, fontSize:9}}>{e.mois}</div>
            </div>
            <p style={{color:C.cream, fontSize:13}}>{e.titre}</p>
          </Card>
        ))}
      </div>
    </div>
    <div style={{background:C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:"20px 24px", display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:4}}>
      <div>
        <p style={{color:C.cream, fontSize:16, fontWeight:600}}>Rejoignez le Réseau du Château</p>
        <p style={{color:C.gray, fontSize:13, marginTop:4}}>Adhérez et accédez à la communauté des professionnels du son</p>
      </div>
      <Btn onClick={()=>setPage("reseau")}>Je rejoins le Réseau</Btn>
    </div>
  </div>;
}

// ── PAGE STUDIO ───────────────────────────────────────────────
function PageStudio() {
  const [sent, setSent] = useState(false);
  return <div>
    <h1 style={S.pageTitle}>Studio d'enregistrement</h1>
    <p style={S.pageSub}>Réservez votre session — Enregistrement, Mastering ou Formule sur mesure</p>
    <div style={S.grid3}>
      {[{titre:"Enregistrement",prix:"45 €/h",desc:"Ingénieur du son inclus · Cabine acoustique · Export HD"},{titre:"Mastering",prix:"40 €/h",desc:"Égalisation · Compression · Tous formats · 1 révision",star:true},{titre:"Formule sur mesure",prix:"Sur devis",desc:"Projet spécifique · Tarif adapté · Accompagnement artistique"}].map(f=>(
        <Card key={f.titre} style={{border: f.star ? `2px solid ${C.amber}` : `1px solid ${C.border}`}}>
          {f.star && <span style={{...S.badge("amber"), display:"inline-block", marginBottom:8}}>Le plus demandé</span>}
          <p style={{color:C.cream, fontSize:15, fontWeight:600}}>{f.titre}</p>
          <p style={{color:C.amber, fontSize:24, fontWeight:700, margin:"8px 0"}}>{f.prix}</p>
          <p style={{color:C.gray, fontSize:12, lineHeight:1.5, marginBottom:16}}>{f.desc}</p>
          <Btn style={{width:"100%"}}>Réserver</Btn>
        </Card>
      ))}
    </div>
    {!sent ? <Card style={{marginTop:4}}>
      <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:16}}>Formulaire de réservation</p>
      <div style={{display:"flex", flexDirection:"column", gap:12}}>
        <input placeholder="Votre nom complet" style={S.input} />
        <input placeholder="Email" style={S.input} />
        <div style={{display:"flex", gap:10}}>
          <input type="date" style={{...S.input, flex:1}} />
          <select style={{...S.input, flex:1}}><option>Enregistrement</option><option>Mastering</option><option>Sur mesure</option></select>
        </div>
        <textarea placeholder="Décrivez votre projet..." rows={3} style={{...S.input, resize:"vertical"}} />
        <Btn onClick={()=>setSent(true)}>Envoyer ma demande de réservation</Btn>
      </div>
    </Card> : <Card style={{border:`1px solid ${C.green}`}}><p style={{color:C.greenLight, fontSize:15, fontWeight:600}}>✓ Demande envoyée !</p><p style={{color:C.gray, fontSize:13, marginTop:6}}>Nous vous confirmons votre créneau par email sous 24h.</p></Card>}
  </div>;
}

// ── PAGE FORMATIONS ───────────────────────────────────────────
function PageFormations() {
  const [inscrit, setInscrit] = useState(null);
  const formations = [{titre:"Initiation prise de son", duree:"12h", niveau:"Débutant", prix:180, places:5, max:8},{titre:"Mastering avancé", duree:"16h", niveau:"Avancé", prix:320, places:2, max:6},{titre:"Production beatmaking", duree:"20h", niveau:"Intermédiaire", prix:250, places:7, max:10}];
  return <div>
    <h1 style={S.pageTitle}>Formations</h1>
    <p style={S.pageSub}>Développez vos compétences avec nos formateurs professionnels</p>
    <div style={{display:"flex", flexDirection:"column", gap:12}}>
      {formations.map(f=>(
        <Card key={f.titre}>
          <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12}}>
            <div>
              <p style={{color:C.cream, fontSize:15, fontWeight:600}}>{f.titre}</p>
              <p style={{color:C.gray, fontSize:12, marginTop:4}}>{f.duree} · {f.niveau} · {f.places}/{f.max} places disponibles</p>
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{color:C.amber, fontSize:22, fontWeight:700}}>{f.prix} €</p>
              <Badge type={f.places > 3 ? "green" : "amber"}>{f.places > 3 ? "Places disponibles" : `${f.places} places restantes`}</Badge>
            </div>
          </div>
          {inscrit === f.titre ? <p style={{color:C.greenLight, fontSize:13}}>✓ Inscription enregistrée ! Nous vous contactons sous 48h.</p> : <Btn onClick={()=>setInscrit(f.titre)}>S'inscrire à cette formation</Btn>}
        </Card>
      ))}
    </div>
  </div>;
}

// ── PAGE ÉVÉNEMENTS ───────────────────────────────────────────
function PageEvenements() {
  const [benevole, setBenevole] = useState({});
  const evts = [{id:"e1",jour:5,mois:"SEPT",titre:"Soirée portes ouvertes",lieu:"Centre d'art sonore",type:"Portes ouvertes",desc:"Ouverture au public — visites du studio, démonstrations, rencontres avec les artistes.",nb:2},{id:"e2",jour:12,mois:"OCT",titre:"Festival sons et matières",lieu:"Parc des expositions",type:"Festival",desc:"Festival annuel de musiques expérimentales. 3 jours, 15 artistes, 2 scènes.",nb:1}];
  return <div>
    <h1 style={S.pageTitle}>Agenda du Château</h1>
    <p style={S.pageSub}>Concerts, festivals, ateliers et événements ouverts au public</p>
    {evts.map(e=>(
      <Card key={e.id} style={{display:"flex", flexDirection:"column", gap:0, padding:0, overflow:"hidden"}}>
        <div style={{display:"flex", gap:16, padding:"18px 20px"}}>
          <div style={{background:C.surface2, borderRadius:8, padding:"10px 14px", textAlign:"center", minWidth:60, flexShrink:0}}>
            <div style={{color:C.amber, fontSize:28, fontWeight:700, lineHeight:1}}>{e.jour}</div>
            <div style={{color:C.muted, fontSize:10, marginTop:2}}>{e.mois}</div>
          </div>
          <div style={{flex:1}}>
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6}}>
              <p style={{color:C.cream, fontSize:15, fontWeight:600}}>{e.titre}</p>
              <Badge type="amber">Planifié</Badge>
            </div>
            <p style={{color:C.gray, fontSize:12, marginBottom:6}}>📍 {e.lieu} · {e.type}</p>
            <p style={{color:C.gray, fontSize:13, lineHeight:1.6}}>{e.desc}</p>
          </div>
        </div>
        <div style={{borderTop:`1px solid ${C.border}`, padding:"12px 20px", display:"flex", alignItems:"center", gap:12}}>
          {benevole[e.id] ? <span style={{...S.badge("green")}}>✓ Vous êtes inscrit comme bénévole</span> : <Btn onClick={()=>setBenevole({...benevole,[e.id]:true})}>🙋 Je veux aider</Btn>}
          <p style={{color:C.muted, fontSize:12}}>{e.nb + (benevole[e.id] ? 1 : 0)} bénévole(s) inscrit(s)</p>
        </div>
      </Card>
    ))}
  </div>;
}

// ── PAGE BOUTIQUE ─────────────────────────────────────────────
function PageBoutique() {
  const [panier, setPanier] = useState({});
  const produits = [{id:"p1",nom:"T-shirt logo centre",type:"Textile",prix:22,stock:40,icon:"👕"},{id:"p2",nom:'Album "Marées" — Nora K',type:"Album",prix:15,stock:25,icon:"💿"},{id:"p3",nom:"Vinyle compilation collectif",type:"Disque",prix:28,stock:12,icon:"🎵"},{id:"p4",nom:"Tote bag",type:"Accessoire",prix:12,stock:2,icon:"👜"}];
  const total = Object.entries(panier).reduce((s,[id,q])=>{const p=produits.find(p=>p.id===id);return s+(p?p.prix*q:0);},0);
  return <div>
    <h1 style={S.pageTitle}>Boutique</h1>
    <p style={S.pageSub}>Disques, albums d'artistes, t-shirts et accessoires</p>
    <div style={S.grid2}>
      {produits.map(p=>(
        <Card key={p.id}>
          <div style={{height:80, background:C.surface2, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12, fontSize:36}}>{p.icon}</div>
          <p style={{color:C.cream, fontSize:14, fontWeight:600}}>{p.nom}</p>
          <p style={{color:C.muted, fontSize:11, margin:"4px 0 10px"}}>{p.type} · {p.stock <= 5 ? <span style={{color:C.red}}>{p.stock} en stock</span> : `${p.stock} en stock`}</p>
          <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
            <span style={{color:C.amber, fontSize:18, fontWeight:700}}>{p.prix} €</span>
            <div style={{display:"flex", alignItems:"center", gap:6}}>
              {panier[p.id] && <><button onClick={()=>setPanier({...panier,[p.id]:Math.max(0,(panier[p.id]||0)-1)})} style={{...S.btn("secondary"),padding:"4px 8px"}}>−</button><span style={{color:C.cream, fontSize:13, minWidth:16, textAlign:"center"}}>{panier[p.id]}</span></>}
              <button onClick={()=>setPanier({...panier,[p.id]:(panier[p.id]||0)+1})} style={{...S.btn("primary"),padding:"6px 12px",fontSize:12}}>+ Panier</button>
            </div>
          </div>
        </Card>
      ))}
    </div>
    {total > 0 && <div style={{background:C.surface, border:`2px solid ${C.amber}`, borderRadius:12, padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:4}}>
      <p style={{color:C.cream, fontSize:15}}>Total panier : <strong style={{color:C.amber}}>{total} €</strong></p>
      <Btn>Commander ({total} €)</Btn>
    </div>}
  </div>;
}

// ── PAGE RÉSEAU ───────────────────────────────────────────────
function PageReseau() {
  const [search, setSearch] = useState("");
  const [filtre, setFiltre] = useState("Tous");
  const membres = [{nom:"Camille Roy",type:"Professionnel",metier:"Ingénieure du son",ville:"Nantes",membre:true},{nom:"Studio Echo",type:"Label",metier:"Label indépendant",ville:"Rennes",membre:true},{nom:"Médiathèque de Rezé",type:"Médiathèque",metier:"Médiathèque",ville:"Rezé",membre:false},{nom:"Radio Campus Nantes",type:"Radio",metier:"Radio associative",ville:"Nantes",membre:false},{nom:"Conservatoire de Nantes",type:"École",metier:"Conservatoire",ville:"Nantes",membre:true},{nom:"Salle La Fabrique",type:"Salle",metier:"Salle de concert",ville:"St-Nazaire",membre:false}];
  const types = ["Tous","Professionnel","Label","Médiathèque","Radio","École","Salle"];
  const filtered = membres.filter(m=>{
    if(filtre !== "Tous" && m.type !== filtre) return false;
    if(search && !m.nom.toLowerCase().includes(search.toLowerCase()) && !m.metier.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  return <div>
    <h1 style={S.pageTitle}>Réseau professionnel</h1>
    <p style={S.pageSub}>{membres.length} membres et partenaires référencés — professionnels du son, labels, médiathèques, radios, salles</p>
    <div style={{display:"flex", gap:8, marginBottom:16, flexWrap:"wrap"}}>
      <input placeholder="🔍 Rechercher..." value={search} onChange={e=>setSearch(e.target.value)} style={{...S.input, flex:"1 1 200px", width:"auto"}} />
      {types.map(t=><button key={t} onClick={()=>setFiltre(t)} style={{...S.btn(filtre===t?"primary":"secondary"), fontSize:11, padding:"5px 10px"}}>{t}</button>)}
    </div>
    <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:12}}>
      {filtered.map(m=>(
        <Card key={m.nom}>
          <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:10}}>
            <Avatar initials={m.nom.slice(0,2).toUpperCase()} size={36} color={C.green} />
            <div>
              <p style={{color:C.cream, fontSize:13, fontWeight:600}}>{m.nom}</p>
              <p style={{color:C.gray, fontSize:11}}>{m.metier}</p>
            </div>
          </div>
          <div style={{display:"flex", gap:6, marginBottom:10}}>
            <Badge type="gray">{m.type}</Badge>
            <Badge type="gray">📍 {m.ville}</Badge>
            {m.membre && <Badge type="amber">Adhérent</Badge>}
          </div>
          <Btn style={{width:"100%", fontSize:12, padding:"6px 0"}}>✉ Contacter</Btn>
        </Card>
      ))}
    </div>
    <div style={{background:C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:"20px 24px", display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:16}}>
      <div><p style={{color:C.cream, fontSize:15, fontWeight:600}}>Rejoignez le Réseau</p><p style={{color:C.gray, fontSize:13, marginTop:4}}>Adhérez pour accéder à l'annuaire complet et entrer en contact avec tous les membres</p></div>
      <Btn>Adhérer au Réseau</Btn>
    </div>
  </div>;
}

// ── PAGE DIRECTION ────────────────────────────────────────────
function PageDirection() {
  const jours = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return{num:d.getDate(),mois:d.toLocaleDateString("fr-FR",{month:"short"}).toUpperCase(),isToday:i===0}});
  const events = {0:["Comité dir."],2:["CA asso"],4:["Studio Yanis"]};
  return <div>
    <p style={{color:C.amber, fontFamily:"monospace", fontSize:11, letterSpacing:2, marginBottom:4}}>{new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}).toUpperCase()}</p>
    <h1 style={S.pageTitle}>Direction générale</h1>
    <p style={S.pageSub}>Vue consolidée de tous les espaces du Château</p>
    <KpiGrid items={[{label:"Réservations / semaine",value:14,color:C.amber},{label:"Inscrits formations",value:38},{label:"Adhésions actives",value:92,color:C.green},{label:"Trésorerie nette",value:"+17k €",color:C.green},{label:"Alertes inventaire",value:3,color:C.red},{label:"Tâches ouvertes",value:8,color:C.amber}]} />
    <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:12}}>Calendrier partagé — 7 prochains jours</p>
    <div style={{display:"flex", gap:8, marginBottom:24, overflowX:"auto", paddingBottom:4}}>
      {jours.map((j,i)=>(
        <div key={i} style={{minWidth:80, background:j.isToday?"#2A2114":C.surface, border:`1px solid ${j.isToday?C.amber:C.border}`, borderRadius:8, padding:"10px 8px", textAlign:"center"}}>
          <div style={{color:j.isToday?C.amber:C.gray, fontSize:10, marginBottom:2}}>{j.mois}</div>
          <div style={{color:j.isToday?C.amber:C.cream, fontSize:20, fontWeight:700}}>{j.num}</div>
          {events[i] && events[i].map(e=><div key={e} style={{color:C.amberLight, fontSize:10, marginTop:4, lineHeight:1.3}}>{e}</div>)}
        </div>
      ))}
    </div>
    <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:12}}>Tâches de direction</p>
    {[{titre:"Valider le planning formateurs S2",qui:"Marc",statut:"En cours"},{titre:"Relancer partenaires convention",qui:"Inès",statut:"À faire"},{titre:"Clôturer les comptes du mois",qui:"Sami",statut:"À faire"},{titre:"Préparer l'ordre du jour CA",qui:"Emmanuel",statut:"À faire"}].map((t,i)=>(
      <div key={i} style={{display:"flex", alignItems:"center", gap:10, background:i%2?C.bg:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", marginBottom:6}}>
        <p style={{color:C.cream, fontSize:13, flex:1}}>{t.titre}</p>
        <p style={{color:C.muted, fontSize:12, minWidth:60}}>{t.qui}</p>
        <Badge type={t.statut==="En cours"?"amber":"gray"}>{t.statut}</Badge>
      </div>
    ))}
  </div>;
}

// ── PAGE TÂCHES ───────────────────────────────────────────────
function PageTaches({user}) {
  const [taches, setTaches] = useState([
    {id:"t1",titre:"Préparer la communication portes ouvertes",secteur:"Communication",priorite:"Urgente",statut:"Ouverte",responsable:"",echeance:"2026-08-15",participants:[]},
    {id:"t2",titre:"Finaliser planning formateurs S2",secteur:"Formations",priorite:"Haute",statut:"En cours",responsable:"Marc",echeance:"2026-07-10",participants:["Marc Lefèvre"]},
    {id:"t3",titre:"Recruter bénévoles festival",secteur:"Événements",priorite:"Haute",statut:"Ouverte",responsable:"",echeance:"2026-09-01",participants:["Bruno R."]},
    {id:"t4",titre:"Réviser console Studio B",secteur:"Technique",priorite:"Normale",statut:"Ouverte",responsable:"",echeance:"2026-07-20",participants:[]},
  ]);
  const [filtre, setFiltre] = useState("Tous");
  const secteurs = ["Tous","Studio","Formations","Technique","Événements","Communication","Administratif"];
  const rejoindre = (id) => setTaches(taches.map(t=>t.id===id && !t.participants.includes(user.nom)?{...t,participants:[...t.participants,user.nom],statut:"En cours"}:t));
  const quitter = (id) => setTaches(taches.map(t=>t.id===id?{...t,participants:t.participants.filter(p=>p!==user.nom),statut:t.participants.filter(p=>p!==user.nom).length===0?"Ouverte":t.statut}:t));
  const filtered = taches.filter(t=>filtre==="Tous"||t.secteur===filtre);
  return <div>
    <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20}}>
      <div><h1 style={S.pageTitle}>Tâches partagées</h1><p style={S.pageSub}>Consultez, prenez en charge et suivez les tâches collectives</p></div>
    </div>
    <KpiGrid items={[{label:"Total",value:taches.length},{label:"Ouvertes",value:taches.filter(t=>t.statut==="Ouverte").length,color:C.gray},{label:"En cours",value:taches.filter(t=>t.statut==="En cours").length,color:C.amber},{label:"Mes tâches",value:taches.filter(t=>t.participants.includes(user.nom)).length,color:C.amber}]} />
    <div style={{display:"flex", gap:6, flexWrap:"wrap", marginBottom:16}}>
      {secteurs.map(s=><button key={s} onClick={()=>setFiltre(s)} style={{...S.btn(filtre===s?"primary":"secondary"),fontSize:11,padding:"4px 10px"}}>{s}</button>)}
    </div>
    {filtered.map(t=>{
      const estPart = t.participants.includes(user.nom);
      const prioColor = t.priorite==="Urgente"?{bg:C.redLight,text:C.redDark}:t.priorite==="Haute"?{bg:C.amberLight,text:C.amberDark}:{bg:C.surface2,text:C.gray};
      return <Card key={t.id} style={{border:`1px solid ${t.priorite==="Urgente"?C.red:C.border}`}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10}}>
          <div>
            <div style={{display:"flex", gap:6, marginBottom:6}}>
              <span style={{background:prioColor.bg,color:prioColor.text,fontSize:11,fontWeight:600,borderRadius:5,padding:"2px 8px"}}>{t.priorite}</span>
              <Badge type="gray">{t.secteur}</Badge>
              <Badge type={t.statut==="En cours"?"amber":t.statut==="Ouverte"?"gray":"green"}>{t.statut}</Badge>
            </div>
            <p style={{color:C.cream, fontSize:14, fontWeight:600}}>{t.titre}</p>
            {t.echeance && <p style={{color:C.muted, fontSize:11, marginTop:4}}>Échéance : {fmtDate(t.echeance)}</p>}
          </div>
          <div style={{display:"flex", gap:6, flexShrink:0}}>
            {estPart ? <Btn type="secondary" onClick={()=>quitter(t.id)} style={{fontSize:12,padding:"5px 10px"}}>Me retirer</Btn> : <Btn onClick={()=>rejoindre(t.id)} style={{fontSize:12,padding:"5px 10px"}}>Je m'inscris</Btn>}
          </div>
        </div>
        {t.participants.length > 0 && <div style={{display:"flex", gap:6, alignItems:"center"}}>
          <p style={{color:C.muted, fontSize:11}}>{t.participants.length} participant(s) :</p>
          {t.participants.map(p=><Avatar key={p} initials={p.slice(0,2).toUpperCase()} size={22} color={p===user.nom?C.amber:C.green} />)}
          {estPart && <span style={{color:C.green, fontSize:11, fontWeight:600}}>✓ Vous participez</span>}
        </div>}
      </Card>;
    })}
  </div>;
}

function OngletBtn({id, active, setActive, children}) {
  return <button onClick={()=>setActive(id)} style={{background:"none",border:"none",borderBottom:active===id?`2px solid ${C.amber}`:"2px solid transparent",color:active===id?C.cream:C.gray,padding:"8px 16px",fontSize:13,fontWeight:active===id?600:400,cursor:"pointer"}}>{children}</button>;
}

// ── PAGE COMPTABILITÉ ─────────────────────────────────────────
function PageCompta() {
  const [onglet, setOnglet] = useState("dashboard");
  const transactions = [{espace:"Studio",type:"Recette",cat:"Réservation",montant:135,date:"2026-07-02",statut:"Validé",desc:"Session Yanis Boukhari"},{espace:"Formations",type:"Recette",cat:"Inscription",montant:180,date:"2026-06-01",statut:"Validé",desc:"Initiation prise de son"},{espace:"Boutique",type:"Recette",cat:"Vente",montant:37,date:"2026-06-25",statut:"Validé",desc:"Commande Hugo Faure"},{espace:"Association",type:"Recette",cat:"Subvention",montant:4000,date:"2026-03-01",statut:"Validé",desc:"Subvention Ville de Nantes"},{espace:"Studio",type:"Recette",cat:"Réservation",montant:80,date:"2026-07-03",statut:"En attente",desc:"Session Studio Atlas"},{espace:"Technique",type:"Dépense",cat:"Maintenance",montant:60,date:"2026-06-20",statut:"En attente",desc:"Sennheiser HD650"}];
  const recettes = transactions.filter(t=>t.type==="Recette"&&t.statut==="Validé").reduce((s,t)=>s+t.montant,0);
  const depenses = transactions.filter(t=>t.type==="Dépense"&&t.statut==="Validé").reduce((s,t)=>s+t.montant,0);
  const attente = transactions.filter(t=>t.statut==="En attente"&&t.type==="Recette").reduce((s,t)=>s+t.montant,0);
  return <div>
    <h1 style={S.pageTitle}>Comptabilité consolidée</h1>
    <p style={S.pageSub}>Accès restreint — Direction et comptable uniquement</p>
    <div style={{display:"flex", gap:4, marginBottom:20, borderBottom:`1px solid ${C.border}`}}>
      <OngletBtn id="dashboard" active={onglet} setActive={setOnglet}>Dashboard</OngletBtn>
        <OngletBtn id="transactions" active={onglet} setActive={setOnglet}>Transactions</OngletBtn>
        <OngletBtn id="attente" active={onglet} setActive={setOnglet}>En attente</OngletBtn>
    </div>
    {onglet==="dashboard" && <>
      <KpiGrid items={[{label:"Trésorerie nette",value:`${(recettes-depenses).toLocaleString("fr-FR")} €`,color:C.green},{label:"Recettes validées",value:`${recettes.toLocaleString("fr-FR")} €`,color:C.green},{label:"Dépenses validées",value:`${depenses.toLocaleString("fr-FR")} €`,color:C.red},{label:"En attente",value:`${attente.toLocaleString("fr-FR")} €`,color:C.amber}]} />
      <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:12}}>Solde par espace</p>
      {["Studio","Formations","Boutique","Association","Technique"].map(e=>{
        const r=transactions.filter(t=>t.espace===e&&t.type==="Recette"&&t.statut==="Validé").reduce((s,t)=>s+t.montant,0);
        const d=transactions.filter(t=>t.espace===e&&t.type==="Dépense"&&t.statut==="Validé").reduce((s,t)=>s+t.montant,0);
        const max=5000;
        return <div key={e} style={{marginBottom:12}}>
          <div style={{display:"flex", justifyContent:"space-between", marginBottom:4}}>
            <span style={{color:C.cream, fontSize:13}}>{e}</span>
            <span style={{color:(r-d)>=0?C.green:C.red, fontSize:13, fontWeight:600}}>{(r-d)>=0?"+":""}{(r-d).toLocaleString("fr-FR")} €</span>
          </div>
          <div style={{background:C.surface2, borderRadius:4, height:5}}><div style={{background:C.green, borderRadius:4, height:5, width:`${Math.min(100,(r/max)*100)}%`}} /></div>
        </div>;
      })}
    </>}
    {onglet==="transactions" && <div>
      {transactions.map((t,i)=>(
        <div key={i} style={{display:"flex", alignItems:"center", gap:10, background:i%2?C.bg:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", marginBottom:6, flexWrap:"wrap"}}>
          <div style={{flex:"1 1 200px"}}><p style={{color:C.cream, fontSize:13}}>{t.desc}</p><p style={{color:C.muted, fontSize:11}}>{t.espace} · {t.cat} · {fmtDate(t.date)}</p></div>
          <p style={{color:t.type==="Recette"?C.green:C.red, fontSize:14, fontWeight:700}}>{t.type==="Recette"?"+":"-"}{t.montant} €</p>
          <Badge type={t.statut==="Validé"?"green":"amber"}>{t.statut}</Badge>
        </div>
      ))}
    </div>}
    {onglet==="attente" && <div>
      {transactions.filter(t=>t.statut==="En attente").map((t,i)=>(
        <div key={i} style={{background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:"14px 16px", marginBottom:8, display:"flex", alignItems:"center", gap:12, flexWrap:"wrap"}}>
          <div style={{flex:1}}><p style={{color:C.cream, fontSize:13, fontWeight:500}}>{t.desc}</p><p style={{color:C.muted, fontSize:11}}>{t.espace} · {t.cat} · {fmtDate(t.date)}</p></div>
          <p style={{color:t.type==="Recette"?C.green:C.red, fontSize:15, fontWeight:700}}>{t.type==="Recette"?"+":"-"}{t.montant} €</p>
          <Btn style={{fontSize:12, padding:"5px 12px"}}>✓ Valider</Btn>
        </div>
      ))}
    </div>}
  </div>;
}

// ── PAGE INVENTAIRE ───────────────────────────────────────────
function PageInventaire() {
  const [materiel, setMateriel] = useState([{id:"m1",nom:"Console Yamaha QL5",cat:"Console",etat:"Bon",loc:"Studio A",qte:1},{id:"m2",nom:"Micro Neumann U87",cat:"Micro",etat:"Bon",loc:"Studio A",qte:2},{id:"m3",nom:"Casque Sennheiser HD650",cat:"Casque",etat:"À réviser",loc:"Studio B",qte:3,notes:"Coussinets à remplacer"},{id:"m4",nom:"Câbles XLR 5m",cat:"Câble",etat:"Bon",loc:"Réserve",qte:12},{id:"m5",nom:"Interface Focusrite",cat:"Accessoire",etat:"Prêté",loc:"Prêté",qte:1,notes:"Prêté à Marc depuis le 15/06"}]);
  const [stock, setStock] = useState([{id:"s1",nom:"T-shirt logo",cat:"Textile",stock:40,seuil:10,prix:22},{id:"s2",nom:'Album "Marées"',cat:"Album",stock:25,seuil:5,prix:15},{id:"s3",nom:"Vinyle compilation",cat:"Disque",stock:12,seuil:5,prix:28},{id:"s4",nom:"Tote bag",cat:"Accessoire",stock:2,seuil:5,prix:12}]);
  const alertes = materiel.filter(m=>m.etat!=="Bon").length + stock.filter(s=>s.stock<=s.seuil).length;
  return <div>
    <h1 style={S.pageTitle}>Inventaire</h1>
    <p style={S.pageSub}>Matériel audio et stock boutique</p>
    <KpiGrid items={[{label:"Total équipements",value:materiel.reduce((s,m)=>s+m.qte,0)},{label:"En bon état",value:materiel.filter(m=>m.etat==="Bon").reduce((s,m)=>s+m.qte,0),color:C.green},{label:"À réviser",value:materiel.filter(m=>m.etat==="À réviser").length,color:C.amber},{label:"Alertes",value:alertes,color:alertes>0?C.red:C.green}]} />
    {alertes > 0 && <><p style={{color:C.red, fontSize:14, fontWeight:600, marginBottom:10}}>⚠ Alertes</p>
    {materiel.filter(m=>m.etat!=="Bon").map(m=><div key={m.id} style={{display:"flex", alignItems:"center", gap:10, background:C.surface, border:`1px solid ${C.red}`, borderRadius:8, padding:"10px 14px", marginBottom:6}}>
      <div style={{flex:1}}><p style={{color:C.cream, fontSize:13}}>{m.nom}</p>{m.notes&&<p style={{color:C.amber, fontSize:11}}>{m.notes}</p>}</div>
      <Badge type={m.etat==="À réviser"?"amber":"gray"}>{m.etat}</Badge>
    </div>)}
    {stock.filter(s=>s.stock<=s.seuil).map(s=><div key={s.id} style={{display:"flex", alignItems:"center", gap:10, background:C.surface, border:`1px solid ${C.red}`, borderRadius:8, padding:"10px 14px", marginBottom:6}}>
      <div style={{flex:1}}><p style={{color:C.cream, fontSize:13}}>{s.nom}</p><p style={{color:C.muted, fontSize:11}}>Stock : {s.stock} / Seuil : {s.seuil}</p></div>
      <Badge type="red">Stock bas</Badge>
    </div>)}</>}
    <p style={{color:C.cream, fontSize:14, fontWeight:600, marginBottom:10, marginTop:4}}>Matériel audio</p>
    {materiel.map((m,i)=>(
      <div key={m.id} style={{display:"flex", alignItems:"center", gap:10, background:i%2?C.bg:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", marginBottom:6}}>
        <div style={{flex:1}}><p style={{color:C.cream, fontSize:13}}>{m.nom}</p><p style={{color:C.muted, fontSize:11}}>{m.cat} · {m.loc} · ×{m.qte}</p></div>
        <Badge type={m.etat==="Bon"?"green":m.etat==="À réviser"?"amber":m.etat==="Prêté"?"blue":"red"}>{m.etat}</Badge>
      </div>
    ))}
    <p style={{color:C.cream, fontSize:14, fontWeight:600, marginBottom:10, marginTop:16}}>Stock boutique</p>
    {stock.map(s=>(
      <div key={s.id} style={{display:"flex", alignItems:"center", gap:12, background:C.surface, border:`1px solid ${s.stock<=s.seuil?C.red:C.border}`, borderRadius:10, padding:"12px 16px", marginBottom:8}}>
        <div style={{flex:1}}><p style={{color:C.cream, fontSize:13}}>{s.nom}</p><p style={{color:C.muted, fontSize:11}}>{s.cat} · {s.prix} €</p></div>
        <div style={{display:"flex", alignItems:"center", gap:8}}>
          <button onClick={()=>setStock(stock.map(x=>x.id===s.id?{...x,stock:Math.max(0,x.stock-1)}:x))} style={{...S.btn("secondary"),padding:"4px 8px",fontSize:14}}>−</button>
          <span style={{color:s.stock<=s.seuil?C.red:C.cream, fontSize:18, fontWeight:700, minWidth:30, textAlign:"center"}}>{s.stock}</span>
          <button onClick={()=>setStock(stock.map(x=>x.id===s.id?{...x,stock:x.stock+1}:x))} style={{...S.btn("secondary"),padding:"4px 8px",fontSize:14}}>+</button>
        </div>
        <Badge type={s.stock<=s.seuil?"red":"green"}>{s.stock<=s.seuil?"⚠ Réapprovisionner":"En stock"}</Badge>
      </div>
    ))}
  </div>;
}

// ── PAGE PARTENAIRES ──────────────────────────────────────────
function PagePartenaires() {
  const [open, setOpen] = useState(null);
  const partenaires = [{nom:"Ville de Nantes",type:"Institution",contact:"Marie Roux",email:"marie.roux@nantes.fr",statut:"Actif",montant:12000,notes:"Convention résidences artistiques 2026"},{nom:"Label Indie Sound",type:"Label",contact:"Hugo Faure",email:"hugo@indiesound.fr",statut:"En négociation",montant:0,notes:"Discussion co-production"},{nom:"DRAC Pays de la Loire",type:"Institution",contact:"Claire Moreau",email:"drac@culture.gouv.fr",statut:"Actif",montant:5000,notes:"Aide à la création sonore"},{nom:"Radio Atlantique",type:"Radio",contact:"Thomas Blanc",email:"thomas@radioatlantique.fr",statut:"Actif",montant:0,notes:"Chroniques mensuelles"}];
  return <div>
    <h1 style={S.pageTitle}>Partenaires</h1>
    <p style={S.pageSub}>Institutions, labels, médias et structures qui soutiennent le Château</p>
    <KpiGrid items={[{label:"Partenaires",value:partenaires.length},{label:"Actifs",value:partenaires.filter(p=>p.statut==="Actif").length,color:C.green},{label:"Montant total 2026",value:`${partenaires.filter(p=>p.statut==="Actif").reduce((s,p)=>s+p.montant,0).toLocaleString("fr-FR")} €`,color:C.amber}]} />
    {partenaires.map(p=>(
      <Card key={p.nom} style={{cursor:"pointer"}} >
        <div onClick={()=>setOpen(open===p.nom?null:p.nom)} style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div><p style={{color:C.cream, fontSize:14, fontWeight:600}}>{p.nom}</p><p style={{color:C.gray, fontSize:12, marginTop:2}}>{p.type} · {p.contact}</p></div>
          <div style={{display:"flex", gap:10, alignItems:"center"}}>
            {p.montant>0&&<span style={{color:C.amber,fontSize:14,fontWeight:600}}>{p.montant.toLocaleString("fr-FR")} €</span>}
            <Badge type={p.statut==="Actif"?"green":"amber"}>{p.statut}</Badge>
            <span style={{color:C.muted}}>{open===p.nom?"▲":"▼"}</span>
          </div>
        </div>
        {open===p.nom&&<div style={{borderTop:`1px solid ${C.border}`,marginTop:12,paddingTop:12}}>
          <p style={{color:C.gray, fontSize:13}}><span style={{color:C.muted}}>Email : </span>{p.email}</p>
          <p style={{color:C.gray, fontSize:13, marginTop:6}}><span style={{color:C.muted}}>Notes : </span>{p.notes}</p>
        </div>}
      </Card>
    ))}
  </div>;
}

// ── PAGE ASSOCIATION ──────────────────────────────────────────
function PageAssociation() {
  const [onglet, setOnglet] = useState("benevoles");
  const benevoles = [{nom:"Théo Garnier",email:"theo@mail.com",competences:"Logistique, montage scène",dispo:"Week-ends",statut:"Actif"},{nom:"Lina Faye",email:"lina@mail.com",competences:"Accueil, communication",dispo:"Soirées",statut:"Actif"},{nom:"Romain Dupas",email:"romain@mail.com",competences:"Technique son",dispo:"Flexible",statut:"En attente"}];
  const ca = [{initiales:"EL",nom:"Emmanuel Lefébure",role:"Président"},{initiales:"NM",nom:"Nathalie Metal",role:"Secrétaire"},{initiales:"AT",nom:"Alexandre Thoumie",role:"Trésorier"}];
  const dotations = [{donateur:"Famille Marchand",type:"Particulier",montant:5000,statut:"Reçue"},{donateur:"Entreprise SonLab",type:"Entreprise",montant:8000,statut:"Reçue"},{donateur:"Fondation Culture",type:"Fondation",montant:12000,statut:"En attente"}];
  return <div>
    <h1 style={S.pageTitle}>Association</h1>
    <p style={S.pageSub}>Gestion des bénévoles, CA et fonds de dotation</p>
    <div style={{display:"flex", gap:4, marginBottom:20, borderBottom:`1px solid ${C.border}`}}>
      {[{id:"benevoles",label:"Bénévoles"},{id:"ca",label:"Conseil d'administration"},{id:"fonds",label:"Fonds de dotation"}].map(o=><button key={o.id} onClick={()=>setOnglet(o.id)} style={{background:"none",border:"none",borderBottom:onglet===o.id?`2px solid ${C.amber}`:"2px solid transparent",color:onglet===o.id?C.cream:C.gray,padding:"8px 16px",fontSize:13,fontWeight:onglet===o.id?600:400,cursor:"pointer"}}>{o.label}</button>)}
    </div>
    {onglet==="benevoles"&&<div>
      <KpiGrid items={[{label:"Actifs",value:benevoles.filter(b=>b.statut==="Actif").length,color:C.green},{label:"En attente",value:benevoles.filter(b=>b.statut==="En attente").length,color:C.amber}]} />
      {benevoles.map((b,i)=>(
        <div key={i} style={{display:"flex", alignItems:"center", gap:12, background:i%2?C.bg:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", marginBottom:6}}>
          <Avatar initials={b.nom.slice(0,2).toUpperCase()} size={32} color={C.green} />
          <div style={{flex:1}}><p style={{color:C.cream, fontSize:13, fontWeight:500}}>{b.nom}</p><p style={{color:C.muted, fontSize:11}}>{b.competences} · {b.dispo}</p></div>
          <Badge type={b.statut==="Actif"?"green":"amber"}>{b.statut}</Badge>
        </div>
      ))}
    </div>}
    {onglet==="ca"&&<div style={S.grid3}>{ca.map(m=>(
      <Card key={m.nom} style={{textAlign:"center"}}>
        <Avatar initials={m.initiales} size={44} color={C.amber} style={{margin:"0 auto 10px"}} />
        <div style={{width:44,height:44,borderRadius:"50%",background:C.amber,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:C.bg,margin:"0 auto 10px"}}>{m.initiales}</div>
        <p style={{color:C.cream, fontSize:14, fontWeight:600}}>{m.nom}</p>
        <p style={{color:C.amber, fontSize:12, marginTop:4}}>{m.role}</p>
      </Card>
    ))}</div>}
    {onglet==="fonds"&&<div>
      <KpiGrid items={[{label:"Dotations reçues",value:`${dotations.filter(d=>d.statut==="Reçue").reduce((s,d)=>s+d.montant,0).toLocaleString("fr-FR")} €`,color:C.green},{label:"En attente",value:`${dotations.filter(d=>d.statut==="En attente").reduce((s,d)=>s+d.montant,0).toLocaleString("fr-FR")} €`,color:C.amber}]} />
      {dotations.map((d,i)=>(
        <div key={i} style={{display:"flex", alignItems:"center", gap:10, background:i%2?C.bg:C.surface, border:`1px solid ${C.border}`, borderRadius:8, padding:"10px 14px", marginBottom:6}}>
          <div style={{flex:1}}><p style={{color:C.cream, fontSize:13}}>{d.donateur}</p><p style={{color:C.muted, fontSize:11}}>{d.type}</p></div>
          <p style={{color:d.statut==="Reçue"?C.green:C.amber, fontSize:14, fontWeight:700}}>+{d.montant.toLocaleString("fr-FR")} €</p>
          <Badge type={d.statut==="Reçue"?"green":"amber"}>{d.statut}</Badge>
        </div>
      ))}
    </div>}
  </div>;
}

// ── PAGE ACTIONNAIRES ─────────────────────────────────────────
function PageActionnaires({user}) {
  const [idees, setIdees] = useState([{id:"i1",titre:"Créer un podcast interne",auteur:"Nora K",votes:4,voteurs:[],statut:"En réflexion"},{id:"i2",titre:"Newsletter mensuelle pour les membres",auteur:"Laurent T.",votes:7,voteurs:[],statut:"Approuvée",actions:"Désigner un rédacteur, calendrier éditorial"}]);
  const voter = (id) => setIdees(idees.map(i=>{if(i.id!==id||i.voteurs.includes(user.nom))return i;const v=[...i.voteurs,user.nom];return{...i,votes:v.length,voteurs:v,statut:v.length>=5?"Approuvée":i.statut};}));
  return <div>
    <h1 style={S.pageTitle}>Espace actionnaires</h1>
    <p style={S.pageSub}>Bienvenue, {user.nom.split(" ")[0]} — réunions, tâches, idées et agenda partagés</p>
    <div style={S.grid2}>
      <Card>
        <p style={{color:C.cream, fontSize:14, fontWeight:600, marginBottom:10}}>Prochaine réunion</p>
        <p style={{color:C.cream, fontSize:15, fontWeight:600}}>Comité de direction</p>
        <p style={{color:C.gray, fontSize:12, marginTop:4}}>8 juillet · Salle principale</p>
        <p style={{color:C.gray, fontSize:12, marginTop:6, lineHeight:1.5}}>Ordre du jour : bilan S1, présentation plateforme, budget Q3</p>
      </Card>
      <Card>
        <p style={{color:C.cream, fontSize:14, fontWeight:600, marginBottom:10}}>Documents récents</p>
        {[{titre:"Statuts de l'association",cat:"Juridique"},{titre:"Budget prévisionnel 2026",cat:"Finance"},{titre:"Rapport d'activité 2025",cat:"Rapport"}].map(d=>(
          <div key={d.titre} style={{...S.row, borderTop:`1px solid ${C.border}`}}>
            <p style={{color:C.cream, fontSize:12}}>📄 {d.titre}</p>
            <Badge type="gray">{d.cat}</Badge>
          </div>
        ))}
      </Card>
    </div>
    <p style={{color:C.cream, fontSize:15, fontWeight:600, marginBottom:12}}>Boîte à idées</p>
    <p style={{color:C.gray, fontSize:13, marginBottom:14}}>Proposez vos idées et votez. Au-delà de 5 votes, l'idée est automatiquement approuvée.</p>
    {idees.map(i=>(
      <Card key={i.id} style={{border:`1px solid ${i.statut==="Approuvée"?C.green:C.border}`}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12}}>
          <div style={{flex:1}}>
            <p style={{color:C.cream, fontSize:14, fontWeight:600}}>{i.titre}</p>
            <p style={{color:C.muted, fontSize:11, marginTop:4}}>Proposé par {i.auteur}</p>
            {i.actions&&<div style={{marginTop:8,background:"#1E2A1F",borderRadius:6,padding:"8px 12px"}}><p style={{color:C.greenLight,fontSize:12}}>Actions : {i.actions}</p></div>}
          </div>
          <div style={{textAlign:"center", flexShrink:0}}>
            <button onClick={()=>voter(i.id)} disabled={i.voteurs.includes(user.nom)} style={{background:i.voteurs.includes(user.nom)?C.greenLight:C.surface2,color:i.voteurs.includes(user.nom)?C.greenDark:C.cream,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 14px",fontSize:14,fontWeight:600,cursor:i.voteurs.includes(user.nom)?"default":"pointer"}}>
              👍 {i.votes}
            </button>
            <p style={{color:C.muted, fontSize:10, marginTop:4}}>{i.voteurs.includes(user.nom)?"Votre vote ✓":i.statut==="Approuvée"?"Approuvée ✓":`${5-i.votes} votes manquants`}</p>
          </div>
        </div>
      </Card>
    ))}
  </div>;
}

// ── LOGIN ─────────────────────────────────────────────────────
function LoginScreen({onLogin}) {
  const [sel, setSel] = useState(MEMBRES[0].nom);
  return <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Inter,sans-serif"}}>
    <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:"40px 36px",width:360,textAlign:"center"}}>
      <p style={{color:C.amber,fontFamily:"monospace",fontSize:11,letterSpacing:2,marginBottom:8}}>CENTRE D'ART SONORE</p>
      <h1 style={{color:C.cream,fontSize:20,fontWeight:600,fontFamily:"'Playfair Display',serif",marginBottom:4}}>Le Château sur la Loire</h1>
      <p style={{color:C.gray,fontSize:13,marginBottom:24}}>Plateforme de pilotage — démo</p>
      <select value={sel} onChange={e=>setSel(e.target.value)} style={{...S.input,marginBottom:16}}>
        {MEMBRES.map(m=><option key={m.nom} value={m.nom}>{m.nom} — {m.role}</option>)}
      </select>
      <button onClick={()=>onLogin(MEMBRES.find(m=>m.nom===sel))} style={{...S.btn("primary"),width:"100%",fontSize:15,padding:"11px 0"}}>Accéder à la plateforme</button>
    </div>
  </div>;
}

// ── APP PRINCIPALE ────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  if(!user) return <LoginScreen onLogin={setUser} />;
  const renderPage = () => {
    switch(page) {
      case "home": return <PageHome setPage={setPage} />;
      case "studio": return <PageStudio />;
      case "formations": return <PageFormations />;
      case "evenements": return <PageEvenements />;
      case "boutique": return <PageBoutique />;
      case "reseau": return <PageReseau />;
      case "direction": return <PageDirection />;
      case "taches": return <PageTaches user={user} />;
      case "compta": return <PageCompta />;
      case "inventaire": return <PageInventaire />;
      case "partenaires": return <PagePartenaires />;
      case "association": return <PageAssociation />;
      case "actionnaires": return <PageActionnaires user={user} />;
      default: return <PageHome setPage={setPage} />;
    }
  };
  return <div style={S.app}>
    <nav style={S.navbar}>
      <div style={{cursor:"pointer"}} onClick={()=>setPage("home")}>
        <span style={S.brand}>Le Château<span style={S.brandSub}>CENTRE D'ART SONORE</span></span>
      </div>
      <div style={S.navLinks}>
        {NAV_PUBLIC.map(n=><button key={n.id} onClick={()=>setPage(n.id)} style={S.navBtn(page===n.id)}>{n.icon} {n.label}</button>)}
        <div style={S.navSep} />
        {NAV_INTERNE.map(n=><button key={n.id} onClick={()=>setPage(n.id)} style={S.navBtn(page===n.id)}>{n.icon} {n.label}</button>)}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginLeft:8,flexShrink:0}}>
        <Avatar initials={user.avatar} size={28} />
        <span style={{color:C.gray,fontSize:12}}>{user.nom.split(" ")[0]}</span>
        <button onClick={()=>setUser(null)} style={{background:"none",border:"none",color:C.muted,fontSize:12,cursor:"pointer"}}>↩</button>
      </div>
    </nav>
    <div style={{flex:1,overflowY:"auto"}}>
      <div style={S.content}>{renderPage()}</div>
    </div>
  </div>;
}
