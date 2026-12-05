/* Acervo: guarda o app para abrir sem rede e as imagens das cartas depois da primeira vez. */
const SHELL="acervo-shell-v2",IMG="acervo-img-v2";
const IMG_HOSTS=["images.ygoprodeck.com","assets.tcgdex.net","cards.scryfall.io","images.pokemontcg.io","img.yugipedia.com","upload.wikimedia.org","thumb.wikimedia.org","covers.openlibrary.org"];
/* Sites cuja resposta não dá para conferir: a imagem é guardada mesmo assim. */
const BLIND=["images.ygoprodeck.com","upload.wikimedia.org","thumb.wikimedia.org","covers.openlibrary.org"];
const FILES=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(SHELL).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==SHELL&&k!==IMG;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(IMG_HOSTS.indexOf(u.hostname)>-1){
    e.respondWith(caches.open(IMG).then(function(c){
      return c.match(r).then(function(hit){
        if(hit&&!(hit.type==="opaque"&&r.mode==="cors"))return hit;
        return fetch(r).then(function(res){
          /* Só guarda resposta boa. Resposta que não dá para conferir só é aceita do site que não permite conferência. */
          if(res&&(res.ok||(res.type==="opaque"&&BLIND.indexOf(u.hostname)>-1)))c.put(r,res.clone());
          /* Este site devolve uma imagem genérica quando a carta não existe: tratar como falha. */
          if(res&&!res.ok&&res.type!=="opaque"&&u.hostname==="images.pokemontcg.io")return Response.error();
          return res;
        });
      });
    }));
    return;
  }
  if(u.origin===self.location.origin){
    e.respondWith(fetch(r).then(function(res){
      if(res&&res.ok){const copy=res.clone();caches.open(SHELL).then(function(c){c.put(r,copy);});}
      return res;
    }).catch(function(){
      return caches.match(r).then(function(hit){return hit||caches.match("index.html");});
    }));
  }
});
