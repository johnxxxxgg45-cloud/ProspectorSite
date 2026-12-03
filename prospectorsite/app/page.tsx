'use client';
import { useMemo, useState } from 'react';
import { Search, MapPin, Phone, Globe2, Sparkles, ArrowUpRight, Loader2, Building2, MessageCircle, X, Copy, ExternalLink, Download, Target, Zap, CheckCircle2, Star } from 'lucide-react';
import type { Lead } from '@/lib/types';

type Generated = { lead: Lead; html: string; script: string; messages: { title: string; description: string; text: string }[] };
const digits = (s: string) => s.replace(/\D/g, '');
const waNumber = (s: string) => { const d = digits(s); return d && !d.startsWith('55') && (d.length === 10 || d.length === 11) ? `55${d}` : d; };
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
function directionsUrl(lead: Lead) {
  const params = new URLSearchParams({ api: '1', destination: [lead.name, lead.address].filter(Boolean).join(', ') });
  if (lead.id) params.set('destination_place_id', lead.id);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
function makeSite(lead: Lead) {
  const phone = waNumber(lead.phone); const wa = phone ? `https://wa.me/${phone}` : '#';
  const title = escapeHtml(lead.name);
  const address = escapeHtml(lead.address);
  const phoneText = escapeHtml(lead.phone || 'Telefone não cadastrado');
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Atendimento</title><style>*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif;color:#172033;background:#f7f8fc}header{padding:22px 8%;display:flex;justify-content:space-between;align-items:center;background:white}header b{font-size:21px;color:#6546d8}.hero{padding:90px 8%;background:linear-gradient(120deg,#21134e,#6546d8);color:white}.hero h1{font-size:clamp(36px,6vw,64px);max-width:760px;margin:0 0 18px}.hero p{font-size:19px;line-height:1.6;max-width:620px}.btn{display:inline-block;margin-top:20px;background:#21c77a;color:#082b1d;text-decoration:none;font-weight:bold;padding:16px 24px;border-radius:10px}.section{padding:55px 8%;max-width:1100px;margin:auto}.section h2{font-size:30px}.info{background:white;padding:25px;border-radius:15px;line-height:1.9}.foot{text-align:center;padding:30px;background:#17132b;color:white}</style><header><b>${title}</b><span>Atendimento</span></header><section class="hero"><h1>Qualidade e confiança para você.</h1><p>Conte com a ${title} para um atendimento atencioso e soluções feitas para você. Entre em contato e saiba mais.</p>${phone ? `<a class="btn" href="${wa}" target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp</a>` : ''}</section><section class="section"><h2>Estamos aqui para atender você</h2><p>Entre em contato para tirar dúvidas, consultar disponibilidade e conhecer nossos serviços.</p><div class="info"><b>${title}</b><br>${address}<br>${phoneText}</div></section><footer class="foot">© ${new Date().getFullYear()} ${title}. Todos os direitos reservados.</footer></html>`;
}
function makeScript(lead: Lead) {
  const context = lead.website
    ? `Encontrei a ${lead.name} e conheci o site de vocês.`
    : `Encontrei a ${lead.name} no Google Maps e não localizei um site listado no perfil da empresa.`;
  return `Olá! Tudo bem? Meu nome é [SEU NOME]. ${context}\n\nEu trabalho criando e aprimorando sites profissionais para negócios locais, com informações, serviços, localização e botão de WhatsApp para facilitar o contato dos clientes.\n\nPreparei uma ideia de como poderia ficar a presença online da ${lead.name}. Posso te enviar uma prévia sem compromisso?`;
}
function makeWhatsappMessages(lead: Lead) {
  const name = lead.name;
  const niche = lead.category.replaceAll('_', ' ').replaceAll('-', ' ').trim() || 'negócio local';
  const hasWebsite = Boolean(lead.website);
  return [
    {
      title: '1. Abordagem inicial',
      description: 'Apresente a oferta e o valor de forma direta.',
      text: hasWebsite
        ? `Olá! Tudo bem? 😊 Encontrei a ${name} e conheci o site de vocês. Trabalho criando e aprimorando sites para empresas locais, com apresentação dos serviços, localização e contato direto pelo WhatsApp.\n\nPosso te mostrar algumas ideias para a presença online da ${name}, sem compromisso?`
        : `Olá! Tudo bem? 😊 Encontrei a ${name} e vi o trabalho de vocês no segmento de ${niche}. Não encontrei um site listado no perfil da empresa no Google Maps.\n\nEu crio sites profissionais para empresas locais, com apresentação dos serviços, localização e botão direto para o WhatsApp, ajudando novos clientes a encontrarem e conhecerem melhor o negócio.\n\nEstou oferecendo esse site por R$ 250, com entrega rápida. Posso te mostrar uma ideia de como ficaria para a ${name}?`
    },
    {
      title: hasWebsite ? '2. Já tenho um site' : '2. Objeção: “Já tenho Instagram”',
      description: hasWebsite ? 'Apresente uma possível melhoria sem presumir necessidades.' : 'Mostre que o site complementa as redes sociais.',
      text: hasWebsite
        ? `Que ótimo! 😊 Vi o site da ${name}. Meu trabalho também pode ajudar com atualizações ou melhorias na apresentação dos serviços e dos canais de contato. Se fizer sentido, posso compartilhar algumas ideias sem compromisso.`
        : `Que ótimo! 😊 O Instagram é muito importante e não precisa ser substituído. A ideia do site é complementar o perfil da ${name}: reunir serviços, informações, localização e contato em um só lugar, com um link próprio que você pode colocar na bio do Instagram e compartilhar com seus clientes. Assim, quem encontrar a empresa também terá uma apresentação mais completa.\n\nO investimento é único, de R$ 250. Faz sentido eu te mostrar um exemplo?`
    },
    {
      title: '3. Fechamento com demonstração',
      description: 'Envie a prévia e convide a pessoa para avançar.',
      text: hasWebsite
        ? `Conforme combinamos, preparei algumas ideias para a presença online da ${name}! 🚀\n\nVeja a prévia por aqui: [COLE AQUI O LINK PÚBLICO]\n\nÉ uma proposta inicial; posso ajustar textos, serviços e identidade visual conforme as necessidades de vocês. Se fizer sentido, conversamos sobre os próximos passos.`
        : `Conforme combinamos, preparei uma demonstração de como o site da ${name} pode ficar! 🚀\n\nVeja a prévia por aqui: [COLE AQUI O LINK PÚBLICO DO SITE]\n\nEsse é um modelo inicial para apresentar a ideia. Posso ajustar textos, serviços, fotos e identidade visual da ${name}. Para finalizar e publicar o site, o investimento é de R$ 250, com entrega rápida. O que acha de colocarmos o projeto em andamento?`
    }
  ];
}
export default function Home() {
  const [niche,setNiche] = useState(''); const [city,setCity] = useState(''); const [leads,setLeads] = useState<Lead[]>([]);
  const [loading,setLoading] = useState(false); const [error,setError] = useState(''); const [searched,setSearched] = useState(false);
  const [generated,setGenerated] = useState<Generated|null>(null); const [copied,setCopied] = useState<string|null>(null);
  const countWithPhone = useMemo(()=>leads.filter(x=>x.phone).length,[leads]);
  const countWithoutWebsite = useMemo(()=>leads.filter(x=>!x.website).length,[leads]);
  async function search(e: React.FormEvent) {
    e.preventDefault();
    if(!niche.trim()||!city.trim()) return;
    setLoading(true);setError('');setSearched(true);setLeads([]);
    try {
      const r=await fetch(`/api/search?niche=${encodeURIComponent(niche)}&city=${encodeURIComponent(city)}`);
      const d=await r.json();
      if(!r.ok) throw new Error(d.error||'Não foi possível buscar.');
      const results: Lead[] = Array.isArray(d.leads) ? d.leads : [];
      setLeads(results);
      if(!results.length) setError('Nenhum estabelecimento foi encontrado nesta busca. Experimente outro nome, nicho ou cidade.');
    } catch(err) {
      setError(err instanceof Error?err.message:'Erro na busca.');
    } finally {
      setLoading(false);
    }
  }
  function generate(lead:Lead){setGenerated({lead,html:makeSite(lead),script:makeScript(lead),messages:makeWhatsappMessages(lead)});setCopied(null);}
  async function copy(text:string,id='script'){await navigator.clipboard.writeText(text);setCopied(id);setTimeout(()=>setCopied(null),1800);}
  function openPreview(){if(!generated)return;const blob=new Blob([generated.html],{type:'text/html'});const url=URL.createObjectURL(blob);window.open(url,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(url),60000);}
  function openDynamicSite(){if(!generated)return;const lead=generated.lead;const slug=lead.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'empresa';const params=new URLSearchParams({empresa:lead.name,nicho:lead.category,telefone:lead.phone||'',cidade:city,endereco:lead.address||''});window.open(`/site/${slug}?${params.toString()}`,'_blank','noopener,noreferrer');}
  function downloadSite(){if(!generated)return;const blob=new Blob([generated.html],{type:'text/html'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`site-${generated.lead.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.html`;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <main className="min-h-screen overflow-hidden">
    <div className="pointer-events-none fixed inset-0 -z-10"><div className="absolute -top-48 left-1/3 h-[520px] w-[520px] rounded-full bg-violet-700/15 blur-[120px]"/><div className="absolute right-0 top-[35%] h-[420px] w-[420px] rounded-full bg-blue-600/10 blur-[130px]"/></div>
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-600 shadow-lg shadow-violet-900/40"><Target size={22}/></div><span className="text-xl font-bold tracking-tight">Prospector<span className="text-violet-400">Site</span></span></div><div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-slate-400 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Google Maps</div></nav>
    <section className="mx-auto max-w-7xl px-5 pb-12 pt-12 text-center sm:pt-20"><div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold text-violet-200"><Zap size={14}/> PROSPECÇÃO LOCAL INTELIGENTE</div><h1 className="mx-auto max-w-4xl text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">Encontre negócios locais e prepare uma <span className="bg-gradient-to-r from-violet-300 to-blue-400 bg-clip-text text-transparent">abordagem profissional.</span></h1><p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">Descubra empresas locais, confira os contatos e prepare uma abordagem comercial em poucos cliques.</p>
      <form onSubmit={search} className="mx-auto mt-10 max-w-4xl rounded-2xl border border-white/10 bg-[#111624]/90 p-3 shadow-2xl shadow-black/30 backdrop-blur"><div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]"><label className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#090e19] px-4 py-3 text-left"><Building2 className="shrink-0 text-violet-400" size={19}/><span className="min-w-0 flex-1"><span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-500">Nome / nicho / segmento</span><input value={niche} onChange={e=>setNiche(e.target.value)} placeholder="Ex: Barbearia Central, dentista..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"/></span></label><label className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#090e19] px-4 py-3 text-left"><MapPin className="shrink-0 text-violet-400" size={19}/><span className="min-w-0 flex-1"><span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-slate-500">Cidade</span><input value={city} onChange={e=>setCity(e.target.value)} placeholder="Ex: Boituva, SP" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"/></span></label><button disabled={loading||!niche.trim()||!city.trim()} className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 text-sm font-bold shadow-lg shadow-violet-950/50 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50">{loading?<Loader2 className="animate-spin" size={18}/>:<Search size={18}/>} Buscar leads</button></div><p className="mt-3 px-2 text-left text-[11px] text-slate-500">Pesquise por nome do estabelecimento ou nicho e cidade. A busca retorna até 20 resultados do Google Places por consulta.</p></form>
    </section>
    <section className="mx-auto max-w-7xl px-5 pb-24">{loading&&<div className="flex flex-col items-center py-16 text-center"><Loader2 size={34} className="animate-spin text-violet-400"/><p className="mt-4 font-semibold">Procurando estabelecimentos...</p><p className="mt-1 text-sm text-slate-500">Consultando o Google Places para a cidade informada.</p></div>}
      {!loading&&error&&<div className="mx-auto mt-4 max-w-3xl rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5 text-center text-sm text-amber-200">{error}</div>}
      {!loading&&leads.length>0&&<>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-400">Resultados da prospecção</p>
            <h2 className="mt-2 text-2xl font-bold">Oportunidades encontradas</h2>
            <p className="mt-1 text-sm text-slate-400">{leads.length} empresas · {countWithoutWebsite} sem site listado · {countWithPhone} com telefone</p>
          </div>
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">{leads.length} leads</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {leads.map(lead=><article key={lead.id} className="group flex flex-col rounded-2xl border border-white/[.08] bg-[#111624]/80 p-5 transition hover:-translate-y-1 hover:border-violet-400/30 hover:bg-[#151c2d]">
            <div className="flex items-start justify-between gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-500/10 text-violet-300"><Building2 size={21}/></div>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${lead.website?'border-blue-400/15 bg-blue-400/5 text-blue-300':'border-emerald-400/15 bg-emerald-400/5 text-emerald-300'}`}><CheckCircle2 size={12}/>{lead.website?'Site listado':'Sem site listado'}</span>
            </div>
            <h3 className="mt-4 text-lg font-bold leading-snug">{lead.name}</h3>
            <p className="mt-1 text-xs capitalize text-slate-500">{lead.category.replaceAll('_',' ')}</p>
            {lead.rating!==undefined&&<p className="mt-2 flex items-center gap-1.5 text-xs text-amber-300"><Star size={13} className="fill-current"/>{lead.rating.toFixed(1)}{lead.userRatingCount!==undefined&&<span className="text-slate-500">({lead.userRatingCount} avaliações)</span>}</p>}
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-start gap-2.5 text-slate-400"><MapPin size={16} className="mt-0.5 shrink-0 text-slate-500"/><span>{lead.address||'Endereço não informado'}</span></div>
              <div className="flex items-center gap-2.5 text-slate-400"><Phone size={15} className="shrink-0 text-slate-500"/><span>{lead.phone||'Telefone não cadastrado'}</span></div>
              {lead.website&&<a href={lead.website} target="_blank" rel="noreferrer" className="flex items-center gap-2.5 break-all text-violet-300 hover:text-violet-200"><Globe2 size={15} className="shrink-0"/><span>{lead.website}</span></a>}
              {lead.lat!==undefined&&lead.lon!==undefined&&<p className="text-xs text-slate-500">Coordenadas: {lead.lat}, {lead.lon}</p>}
            </div>
            <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-6">
              <button onClick={()=>generate(lead)} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-3 text-xs font-bold transition hover:bg-violet-500"><Sparkles size={15}/> Gerar Site + Roteiro</button>
              {lead.phone?<a aria-label="Abrir WhatsApp" href={`https://wa.me/${waNumber(lead.phone)}`} target="_blank" rel="noreferrer" className="grid w-12 place-items-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300 transition hover:bg-emerald-400/20"><MessageCircle size={19}/></a>:lead.googleMapsUrl?<a aria-label="Ver no Google Maps" href={lead.googleMapsUrl} target="_blank" rel="noreferrer" className="grid w-12 place-items-center rounded-xl border border-white/10 text-slate-400 hover:bg-white/5"><ExternalLink size={18}/></a>:<span aria-hidden="true" className="w-12"/>}
            </div>
            {lead.googleMapsUrl&&<a href={lead.googleMapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-violet-300">Ver no Google Maps <ArrowUpRight size={12}/></a>}
            {lead.id&&<a href={directionsUrl(lead)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-violet-300">Traçar rota <ArrowUpRight size={12}/></a>}
          </article>)}
        </div>
      </>}
      {!loading&&!searched&&<div className="grid gap-4 pt-4 sm:grid-cols-3">{[{icon:<Search size={20}/>,title:'Busque por nicho',desc:'Escolha o segmento e a cidade para encontrar empresas locais.'},{icon:<Globe2 size={20}/>,title:'Encontre oportunidades',desc:'Confira contatos, avaliações e presença online de cada negócio.'},{icon:<Sparkles size={20}/>,title:'Aborde com confiança',desc:'Gere uma prévia de site e um roteiro para iniciar a conversa.'}].map((x,i)=><div key={i} className="rounded-2xl border border-white/[.07] bg-white/[.02] p-5"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-violet-500/10 text-violet-300">{x.icon}</div><h3 className="font-semibold">{x.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{x.desc}</p></div>)}</div>}
    </section>
    <footer className="border-t border-white/[.06] px-5 py-7 text-center text-xs text-slate-600">ProspectorSite · Dados de estabelecimentos fornecidos pelo <a href="https://maps.google.com/" target="_blank" rel="noreferrer" className="hover:text-slate-400">Google Maps</a></footer>
    {generated&&<div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget)setGenerated(null)}}><div className="my-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-[#101624] shadow-2xl"><div className="flex items-center justify-between border-b border-white/[.07] p-5"><div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-violet-300"><Sparkles size={14}/> Kit de prospecção gerado</div><h2 className="mt-1 text-xl font-bold">{generated.lead.name}</h2></div><button onClick={()=>setGenerated(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"><X size={20}/></button></div><div className="space-y-5 p-5"><div className="rounded-2xl border border-violet-400/20 bg-violet-400/[.06] p-4"><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Prévia do site</h3><span className="text-[10px] uppercase tracking-wider text-violet-300">HTML pronto</span></div><p className="text-sm leading-6 text-slate-400">Uma landing page inicial com apresentação, chamada para WhatsApp e informações do estabelecimento. É um modelo demonstrativo, personalize serviços, fotos e identidade visual antes de apresentar ao cliente.</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={openDynamicSite} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold hover:bg-emerald-500"><ExternalLink size={14}/> Abrir landing page profissional</button><button onClick={openPreview} className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-bold hover:bg-violet-500"><ExternalLink size={14}/> Prévia HTML simples</button><button onClick={downloadSite} className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5"><Download size={14}/> Baixar HTML</button></div></div><section className="space-y-3"><div><h3 className="font-semibold">Mensagens prontas para WhatsApp</h3><p className="mt-1 text-xs text-slate-500">Personalizadas para {generated.lead.name}. Copie cada etapa e envie no momento certo da conversa.</p></div>{generated.messages.map((message,index)=><article key={message.title} className="rounded-2xl border border-white/[.08] bg-[#090e19] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="text-sm font-bold text-white">{message.title}</h4><p className="mt-1 text-xs text-slate-500">{message.description}</p></div><button onClick={()=>copy(message.text,`message-${index}`)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-400/20"><Copy size={13}/>{copied===`message-${index}`?'Copiada!':'Copiar mensagem'}</button></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{message.text}</p></article>)}</section><div><div className="mb-2 flex items-center justify-between"><h3 className="font-semibold">Roteiro de primeiro contato</h3><button onClick={()=>copy(generated.script)} className="flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-violet-200"><Copy size={13}/>{copied==='script'?'Copiado!':'Copiar roteiro'}</button></div><div className="whitespace-pre-wrap rounded-xl border border-white/[.07] bg-[#090e19] p-4 text-sm leading-7 text-slate-300">{generated.script}</div></div><div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[.07] pt-4"><p className="text-[11px] text-slate-500">Confirme os dados e personalize a proposta antes de enviar.</p>{generated.lead.phone&&<a href={`https://wa.me/${waNumber(generated.lead.phone)}?text=${encodeURIComponent(generated.script)}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-emerald-950 hover:bg-emerald-400"><MessageCircle size={15}/> Enviar pelo WhatsApp</a>}</div></div></div></div>}
  </main>;
}
