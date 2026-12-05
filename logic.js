const GAMES={pokemon:"Pokémon",yugioh:"Yu-Gi-Oh!",magic:"Magic",onepiece:"One Piece",outro:"Outro jogo"};
const LANGS={pt:"PT-BR",en:"EN",jp:"JP",outro:"Outra"};
const GRADERS={raw:"Raw",psa:"PSA",bgs:"BGS",tag:"TAG",cgc:"CGC",ags:"AGS"};
const GRADES=["10","9.5","9","8.5","8","7","6","5"];
const CONDS=["NM","LP","MP","HP","DMG"];
const SYM={BRL:"R$",USD:"US$",JPY:"¥",EUR:"€"};
const SRC={
  liga:{n:"Liga",cur:"BRL",k:"preço pedido"},
  tcg:{n:"TCGplayer",cur:"USD",k:"preço de mercado"},
  pc:{n:"PriceCharting",cur:"USD",k:"vendas concluídas"},
  pi:{n:"PokeInvest",cur:"USD",k:"vendas concluídas"},
  yyt:{n:"Yuyu-tei",cur:"JPY",k:"preço de loja"},
  cr:{n:"CardRush",cur:"JPY",k:"preço de loja"},
  cm:{n:"Cardmarket",cur:"EUR",k:"tendência na Europa"},
  man:{n:"Valor manual",cur:"BRL",k:"valor que você definiu"},
  capa:{n:"Preço de capa",cur:"BRL",k:"preço de lançamento"},
  c24:{n:"Chrono24",cur:"BRL",k:"preço pedido"},
  ebay:{n:"eBay",cur:"USD",k:"vendas concluídas"}
};
/* Coleções além das cartas. Em cada uma, o preço é a média das fontes preenchidas. */
const KIND_RULES={
  game:{ids:["pc","man"],def:["pc","man"],fb:[],why:"Jogo: o PriceCharting dá o valor em dólar para a região e o estado escolhidos (solto, completo ou lacrado). O valor manual serve para o mercado brasileiro. Com os dois preenchidos, vale a média."},
  manga:{ids:["man","capa"],def:["man"],fb:["capa"],why:"Mangá: vale o valor de mercado que você definir. Enquanto ele estiver vazio, o app usa o preço de capa."},
  hq:{ids:["pc","man","capa"],def:["pc","man"],fb:["capa"],why:"HQ: média entre o PriceCharting (edições americanas) e o valor manual. Sem os dois, o app usa o preço de capa."},
  watch:{ids:["c24","man"],def:["c24","man"],fb:[],why:"Relógio: média entre o preço pedido no Chrono24 e o valor que você definir. Com um só preenchido, vale ele."},
  pen:{ids:["ebay","man"],def:["ebay","man"],fb:[],why:"Caneta: média entre vendas concluídas no eBay e o valor que você definir. Com um só preenchido, vale ele."}
};
const isCard=function(c){return!c.kind||c.kind==="card"||!KIND_RULES[c.kind];};

function parseNum(s){
  s=String(s==null?"":s).trim().replace(/[^\d.,]/g,"");
  if(!s)return null;
  const c=s.lastIndexOf(","),d=s.lastIndexOf(".");
  if(c>-1&&d>-1){s=c>d?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");}
  else if(c>-1){s=s.replace(",",".");if(s.indexOf(",")>-1)return null;}
  else if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)){s=s.replace(/\./g,"");}
  const n=Number(s);
  return Number.isFinite(n)?n:null;
}

function ctxKey(c){
  if(!isCard(c))return c.kind==="game"?"g-"+(c.region||"us")+"-"+(c.comp||"cib"):"std";
  return c.grader==="raw"?"raw-"+(c.cond||"NM"):c.grader+"-"+String(c.grade||"10").replace(".","_");
}

function rule(c){
  if(!isCard(c))return KIND_RULES[c.kind];
  const poke=c.game==="pokemon";
  if(c.grader==="ags")return{ids:["man"],def:["man"],fb:[],why:"AGS: nenhuma fonte automática cobre essa graduadora. Vale o valor que você definir a partir de vendas concluídas."};
  if(c.grader==="tag")return poke
    ?{ids:["pi"],def:["pi"],fb:[],why:"TAG em Pokémon: só a PokeInvest separa essa graduadora."}
    :{ids:["man"],def:["man"],fb:[],why:"TAG fora de Pokémon: sem fonte automática. Vale o valor que você definir."};
  if(c.grader!=="raw")return poke
    ?{ids:["pi","pc"],def:["pi","pc"],fb:[],why:"Graduada em Pokémon: média entre PokeInvest e PriceCharting."}
    :{ids:["pc"],def:["pc"],fb:[],why:"Graduada fora de Pokémon: o PriceCharting é a única fonte por nota."};
  if(c.lang==="pt")return{ids:["liga","tcg","cm","pc"],def:["liga"],fb:["tcg","cm"],why:"Carta em português sem graduação: vale o preço da Liga. Enquanto ele não for digitado, o app estima pelo preço internacional."};
  if(c.lang==="jp")return{ids:["yyt","cr","tcg","cm","pc"],def:["yyt","cr"],fb:["tcg","cm"],why:"Carta japonesa sem graduação: média das lojas japonesas. Sem elas, o app estima pelo preço internacional."};
  if(c.lang==="en")return{ids:["tcg","pc","cm"],def:["tcg","pc"],fb:["cm"],why:"Carta em inglês sem graduação: média entre TCGplayer e PriceCharting."};
  return{ids:["cm","tcg","pc"],def:["cm"],fb:["tcg"],why:"Outras línguas: o Cardmarket serve de referência europeia."};
}

function activeOn(c,r){
  const s=c.sel&&c.sel[ctxKey(c)];
  return(Array.isArray(s)?s:r.def).filter(function(id){return r.ids.indexOf(id)>-1;});
}

/* Cotações do contexto atual: o que foi digitado vale primeiro; em carta sem graduação,
   o preço automático do catálogo preenche as fontes que ficaram vazias. */
function quotesFor(c){
  const m=Object.assign({},(c.q&&c.q[ctxKey(c)])||{});
  if(isCard(c)&&c.grader==="raw"&&c.ap)for(const k in c.ap){
    if(!m[k]&&c.ap[k]&&c.ap[k].v>0)m[k]={v:c.ap[k].v,d:c.ap[k].d,a:true};
  }
  return m;
}

function price(c,fx){
  const r=rule(c),on=activeOn(c,r),q=quotesFor(c),miss=[];
  const toBRL=function(id){
    const e=q[id];
    if(!e||!(e.v>0))return null;
    const cur=SRC[id].cur,rate=cur==="BRL"?1:(fx&&fx[cur]);
    if(!(rate>0)){if(miss.indexOf(cur)<0)miss.push(cur);return null;}
    return e.v*rate;
  };
  let used=[],sum=0,est=false;
  for(const id of on){const v=toBRL(id);if(v!=null){sum+=v;used.push(id);}}
  if(!used.length)for(const id of r.fb){const v=toBRL(id);if(v!=null){sum=v;used=[id];est=true;break;}}
  return{brl:used.length?sum/used.length:null,used:used,on:on,miss:miss,rule:r,est:est,q:q};
}

function dayN(d){return Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5;}
function addDays(d,n){return new Date((dayN(d)+n)*864e5).toISOString().slice(0,10);}
function r2(v){return Math.round(v*100)/100;}

/* Série de valor: soma, a cada dia registrado, o último preço unitário conhecido de cada carta atual
   vezes a quantidade atual. Uma carta só conta a partir do primeiro dia em que aparece. */
function seriesFrom(daysArr,ids,qty,todayStr,live){
  const last={},out=[];
  for(const pair of daysArr){
    const d=pair[0],u=(pair[1]&&pair[1].u)||{};
    if(d>=todayStr)continue;
    let t=0,n=0;
    for(const id of ids){
      if(u[id]>0)last[id]=u[id];
      if(last[id]>0){t+=last[id]*(qty[id]||1);n++;}
    }
    if(n)out.push({d:d,v:r2(t)});
  }
  let t=0,n=0;
  for(const id of ids){if(live[id]>0){t+=live[id]*(qty[id]||1);n++;}}
  if(n)out.push({d:todayStr,v:r2(t)});
  return out;
}

/* Recorta a série aos últimos n dias; o ponto anterior ao corte vira âncora na data de corte. */
function cut(pts,n,todayStr){
  if(!n)return pts;
  const c=addDays(todayStr,-n),inR=[];
  let before=null;
  for(const p of pts){if(p.d<c)before=p;else inR.push(p);}
  if(before&&(!inR.length||inR[0].d>c))inR.unshift({d:c,v:before.v});
  return inR;
}

/* Valorização sem o efeito de cartas novas: cada carta é comparada com o próprio preço
   no início do período (ou no primeiro registro, se entrou depois). */
function gainFrom(daysArr,ids,qty,todayStr,live,from){
  let base=0,gain=0;
  for(const id of ids){
    const end=live[id];
    if(!(end>0))continue;
    let before=null,after=null;
    for(const pair of daysArr){
      const d=pair[0];
      if(d>=todayStr)break;
      const v=pair[1]&&pair[1].u&&pair[1].u[id];
      if(!(v>0))continue;
      if(from&&d<=from)before=v;
      else if(after==null)after=v;
    }
    const b=before!=null?before:(after!=null?after:end),q=qty[id]||1;
    base+=b*q;gain+=(end-b)*q;
  }
  return{gain:r2(gain),base:r2(base)};
}
