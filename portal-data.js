// Shared catalogue: used by customer.html (to show choices) and panel.html (to label answers).
// EDIT HERE to change styles / palettes / fonts / plans. Plan names + contents are PLACEHOLDERS.
window.GP = {
  goals: [['menu','Menu / products'],['booking','Reservations / booking'],['shop','Online shop'],['events','Events'],['story','Our story'],['contact','Contact & directions'],['gallery','Photo gallery'],['jobs','Jobs']],
  goalsDe: { menu:'Speisekarte / Produkte', booking:'Reservierung / Buchung', shop:'Online-Shop', events:'Events', story:'Unsere Geschichte', contact:'Kontakt & Anfahrt', gallery:'Fotogalerie', jobs:'Jobs' },
  vibes: ['Cozy','Fresh','Bold','Minimal','Playful','Elegant','Rustic','Modern','Friendly','Premium'],
  styles: [
    { id:'naive',    name:'Naive Design',     desc:'Hand-drawn, childlike, wobbly shapes, bright flat colors',
      thumb:'<div style="flex:1;background:#FFF1B8;position:relative"><i style="position:absolute;left:10%;top:16%;width:34%;aspect-ratio:1;border-radius:50% 46% 54% 48%;background:#EE8B4F;border:3px solid #241F15"></i><i style="position:absolute;right:12%;top:30%;width:30%;height:34%;border-radius:12px 20px 10px 18px;background:#A9CFE8;border:3px solid #241F15;transform:rotate(6deg)"></i><i style="position:absolute;left:14%;bottom:12%;width:60%;height:12px;border-radius:9px;background:#2C5E3F;transform:rotate(-3deg)"></i></div>' },
    { id:'hyperbloom',name:'Hyperbloom',      desc:'Lush oversized flowers, saturated gradients, maximal & dreamy',
      thumb:'<div style="flex:1;background:radial-gradient(circle at 25% 30%,#FF7AC8 0 22%,transparent 23%),radial-gradient(circle at 70% 25%,#FFB347 0 20%,transparent 21%),radial-gradient(circle at 55% 75%,#7B5CFF 0 26%,transparent 27%),radial-gradient(circle at 15% 80%,#3DDC97 0 18%,transparent 19%),#FFE6F7"></div>' },
    { id:'computer-vision',name:'Computer Vision',desc:'Tech HUD look: bounding boxes, scan lines, mono type, data overlays',
      thumb:'<div style="flex:1;background:#0B1220;position:relative;background-image:linear-gradient(rgba(80,255,200,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(80,255,200,.12) 1px,transparent 1px);background-size:18px 18px"><i style="position:absolute;left:14%;top:20%;width:42%;height:44%;border:2px solid #50FFC8"></i><b style="position:absolute;left:14%;top:12%;font:700 9px monospace;color:#0B1220;background:#50FFC8;padding:1px 4px">person 0.97</b><i style="position:absolute;right:12%;bottom:16%;width:30%;height:30%;border:2px dashed #FF5C8A"></i></div>' },
    { id:'neobrutal',name:'Neo-Brutalism',    desc:'Thick black outlines, hard shadows, loud flat colors',
      thumb:'<div style="flex:1;background:#FFE14D;position:relative"><i style="position:absolute;left:10%;top:14%;width:56%;height:34%;background:#fff;border:3px solid #000;box-shadow:6px 6px 0 #000"></i><i style="position:absolute;left:14%;bottom:14%;width:36%;height:22%;background:#FF6B6B;border:3px solid #000;box-shadow:5px 5px 0 #000"></i></div>' },
    { id:'aurora',   name:'Aurora / Glass',   desc:'Soft blurred gradients, frosted glass cards, glowing & calm',
      thumb:'<div style="flex:1;background:linear-gradient(135deg,#7F7FD5,#86A8E7 45%,#91EAE4);position:relative"><i style="position:absolute;left:12%;top:18%;width:60%;height:44%;border-radius:18px;background:rgba(255,255,255,.35);border:1.5px solid rgba(255,255,255,.7)"></i></div>' },
    { id:'minimal',  name:'Swiss Minimal',    desc:'Lots of white space, grid, one accent color, big clean type',
      thumb:'<div style="flex:1;background:#F7F7F4;position:relative"><b style="position:absolute;left:10%;top:14%;font:700 22px Arial,sans-serif;color:#111">Aa.</b><i style="position:absolute;left:10%;top:52%;width:50%;height:3px;background:#111"></i><i style="position:absolute;left:10%;top:62%;width:30%;height:3px;background:#E4572E"></i></div>' },
    { id:'retro',    name:'Retro / Y2K',      desc:'Chrome, stickers, pixel & 90s-00s nostalgia, playful',
      thumb:'<div style="flex:1;background:linear-gradient(#C3B1FF,#FFC2E2);position:relative"><i style="position:absolute;left:10%;top:16%;width:80%;height:16px;background:#2D1B69;border-radius:3px"></i><i style="position:absolute;left:14%;top:48%;width:34%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,#9ab 45%,#456)"></i><i style="position:absolute;right:14%;top:44%;width:30%;height:30%;background:#FFE14D;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)"></i></div>' },
    { id:'organic',  name:'Organic / Earthy', desc:'Natural textures, warm earth tones, soft curves, calm',
      thumb:'<div style="flex:1;background:#EDE3D0;position:relative"><i style="position:absolute;left:-8%;top:-10%;width:60%;height:70%;border-radius:0 0 80% 0;background:#B5A27A"></i><i style="position:absolute;right:10%;bottom:14%;width:46%;height:40%;border-radius:60% 40% 55% 45%;background:#6E8B5A"></i></div>' },
    { id:'dark-lux', name:'Dark Luxe',        desc:'Black & gold, serif type, cinematic photography, premium',
      thumb:'<div style="flex:1;background:#121212;position:relative"><b style="position:absolute;left:10%;top:16%;font:400 20px Georgia,serif;color:#D4AF37;letter-spacing:.1em">LUNA</b><i style="position:absolute;left:10%;top:46%;width:44%;height:2px;background:#D4AF37"></i><i style="position:absolute;right:10%;bottom:12%;width:36%;height:36%;border:1.5px solid #D4AF37"></i></div>' },
  ],
  palettes: [
    { id:'sugar',   name:'Sugar Pop',  mood:'happy & sweet',   c:['#F2BE45','#A9CFE8','#EE8B4F','#C4D89B'] },
    { id:'forest',  name:'Forest',     mood:'calm & natural',  c:['#2C5E3F','#C4D89B','#F5F0E2','#241F15'] },
    { id:'espresso',name:'Espresso',   mood:'warm & cozy',     c:['#4A2C1A','#C98B4E','#F3E3CC','#241F15'] },
    { id:'berry',   name:'Berry',      mood:'bold & playful',  c:['#8E2C57','#F29CB7','#FFE9EF','#2B1A22'] },
    { id:'ocean',   name:'Ocean',      mood:'fresh & clean',   c:['#1F5F8B','#A9CFE8','#F4FAFD','#12202B'] },
    { id:'mono',    name:'Mono',       mood:'modern & minimal',c:['#241F15','#7A7568','#E5E1D3','#FFFDF4'] },
  ],
  fonts: [
    { id:'baloo',  name:'Baloo 2',          css:"'Baloo 2'",          feel:'friendly & round' },
    { id:'dmserif',name:'DM Serif Display', css:"'DM Serif Display'", feel:'classic & elegant' },
    { id:'space',  name:'Space Grotesk',    css:"'Space Grotesk'",    feel:'modern & clean' },
    { id:'gluten', name:'Gluten',           css:"'Gluten'",           feel:'handmade & fun' },
  ],
  moods: [
    ['cozy','Cozy corners'],['bright','Bright & airy'],['food','Close-up food'],['people','People & laughter'],['neon','Night lights'],['craft','Handmade details']
  ],
  plans: [
    { id:'starter',  name:'Starter',  tag:'One-page site',  items:['One-page website','Menu / info section','Contact & map','Mobile-friendly'] },
    { id:'standard', name:'Standard', tag:'Most popular',   items:['Up to 5 pages','Photo gallery','Reservation / contact form','Basic SEO','EN + DE'] },
    { id:'full',     name:'Full Care',tag:'Site + social',  items:['Everything in Standard','Social post templates','Monthly updates','Priority support'] },
  ],
  byId(list, id){ return (list.find(x => x.id === id) || {}); },
};
