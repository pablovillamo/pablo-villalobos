const progress=document.querySelector('.progress');function updateProgress(){let d=document.documentElement;let max=d.scrollHeight-innerHeight;if(progress)progress.style.width=(max>0?scrollY/max*100:0)+'%'}addEventListener('scroll',updateProgress,{passive:true});updateProgress();
const calc=document.querySelector('#conversion-form');if(calc)calc.addEventListener('submit',e=>{e.preventDefault();const s=Number(document.querySelector('#sessions').value),p=Number(document.querySelector('#purchases').value),out=document.querySelector('#conversion-result');out.textContent=s<=0||p<0||p>s?'Revisá los datos: las sesiones con compra deben estar entre 0 y el total de sesiones.':`Tu conversión es ${(p/s*100).toLocaleString('es-CR',{maximumFractionDigits:2})} %. Compará períodos equivalentes; este cálculo no determina por sí solo la rentabilidad.`});
const tips=['Escribí quién compra, qué recibe y por qué elegirte. Revisá precio, costos y condiciones.','Auditá una ficha desde el celular: imágenes fieles, información completa y señales de confianza.','Elegí un canal y un mensaje. Definí destino y cómo vas a medir pedidos cobrados.','Probá la compra completa y registrá la primera fricción que impide avanzar.','Dibujá el proceso antes de automatizarlo. Incluí excepciones, consentimiento y un responsable.','Definí los estados del pedido y quién confirma pago, prepara, despacha y resuelve incidencias.'];document.querySelectorAll('[data-pillar]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-pillar]').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');document.querySelector('#pillar-detail').textContent=tips[Number(b.dataset.pillar)]}));
const checks=[...document.querySelectorAll('.launch-check')];function count(){let n=checks.filter(x=>x.checked).length;document.querySelector('#check-result').textContent=`${n} de ${checks.length} puntos revisados`;document.querySelector('#check-progress').style.width=n/checks.length*100+'%'}checks.forEach(x=>x.addEventListener('change',count));
const offerForm=document.querySelector('#offer-form');if(offerForm)offerForm.addEventListener('submit',e=>{e.preventDefault();let d=new FormData(offerForm);document.querySelector('#offer-result').textContent=`${d.get('product')} para ${d.get('client')}. ${d.get('benefit')}. Condiciones: ${d.get('terms')}. Revisá que cada afirmación sea verificable y comprobá margen antes de publicar.`});

;(() => {
  'use strict';
  const slug=location.pathname.match(/^\/blog\/([a-z0-9-]{1,80})\/?$/)?.[1];
  const main=document.querySelector('main');
  const article=main?.querySelector('article');
  if(!slug || !article || article.querySelector('.pv-cro-video')) return;
  const wa='https://wa.me/50670261886?text='+encodeURIComponent('Hola, Pablo. Vengo de tu página web y me interesa recibir asesoría para mejorar y escalar las ventas de mi tienda Shopify. Quisiera conocer cómo me pueden ayudar.');
  const audit=new URL('https://www.theecomaudit.com/');
  audit.searchParams.set('utm_source','pablo_blog');
  audit.searchParams.set('utm_medium','referral');
  audit.searchParams.set('utm_campaign',slug);
  const video='https://fast.wistia.net/embed/iframe/ib6xuv3vth';
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
  function link(label,href,cls,eventName,position){
    const a=el('a',cls,label);a.href=href;
    if(eventName){a.addEventListener('click',()=>{
      try{
        if(localStorage.getItem('pv-analytics-consent-v1')!=='accepted')return;
        let entry;try{entry=JSON.parse(sessionStorage.getItem('pv-blog-entry-v1'))}catch{}
        const valid=entry&&typeof entry.article==='string'&&/^[a-z0-9-]{1,80}$/.test(entry.article)&&Date.now()-entry.time>=0&&Date.now()-entry.time<30*60*1000;
        if(eventName==='blog_audit_click'&&valid){const dest=new URL(a.href);dest.searchParams.set('utm_medium','organic');dest.searchParams.set('utm_content',entry.article);a.href=dest.href}
        if(typeof window.gtag==='function')window.gtag('event',eventName,{article_slug:slug,cta_position:position,search_entry_article:valid?entry.article:undefined});
      }catch{}
    })}
    return a;
  }
  const bcl=el('aside','pv-cro pv-cro-video');bcl.setAttribute('aria-label','Video del método');
  const play=el('span','pv-cro-play','▶');play.setAttribute('aria-hidden','true');
  const copy=el('div','pv-cro-video-copy');
  copy.append(el('span','label','VIDEO · THE E-COM METHOD'),el('h2','','El sistema detrás de US$1,6 millones en ventas'),el('p','','Conocé el método y cómo evaluar oportunidades para tu propio negocio. Video de 27 minutos; no es una promesa de resultados.'),link('Ver el video completo',video,'btn','blog_bcl_click','after_first_value'));
  bcl.append(play,copy);
  const children=Array.from(article.children);
  const meaningful=children.find(n=>n.tagName==='SECTION'&&!n.matches('.faq,.note,.cta-box')&&n.textContent.trim().length>200);
  const paragraphs=children.filter(n=>n.tagName==='P'&&!n.matches('.source')&&n.textContent.trim().length>100);
  if(meaningful) meaningful.after(bcl);
  else if(paragraphs.length) paragraphs[Math.min(1,paragraphs.length-1)].after(bcl);
  else article.append(bcl);
  // Preserve all original sections and links; use the existing final CTA where possible.
  const existing=Array.from(article.querySelectorAll('.cta-box')).pop();
  if(existing){
    const actions=el('div','pv-cro-actions');
    actions.append(link('Escribime por WhatsApp',wa,'pv-cro-secondary','blog_whatsapp_click','existing_final_cta'));
    existing.append(actions);
  }else{
    const panel=el('aside','pv-cro');
    panel.setAttribute('aria-label','Auditoría y asesoría');
    panel.append(el('span','label','THE ECOM AUDIT'),el('h2','','Descubrí qué limita el crecimiento de tu Shopify'),el('p','','Revisá señales públicas de tu tienda con una auditoría gratuita, sin registro obligatorio. Si preferís conversar sobre tu negocio, escribime directamente.'));
    const actions=el('div','pv-cro-actions');
    actions.append(link('Auditar mi tienda gratis',audit.href,'btn','blog_audit_click','final_panel'),link('Escribime por WhatsApp',wa,'pv-cro-secondary','blog_whatsapp_click','final_panel'));
    panel.append(actions);
    const author=article.querySelector('.author');
    if(author)author.before(panel);else article.append(panel);
  }
  const footer=document.querySelector('footer .wrap')||document.querySelector('footer');
  if(footer&&!footer.querySelector('.pv-cro-footer')){
    const social=el('div','pv-cro-footer');
    social.append(el('p','','Más contenido práctico sobre ecommerce, Shopify e inteligencia artificial.'));
    social.append(link('Instagram','https://www.instagram.com/pablovillaloboscr/','','blog_instagram_click','footer'),link('TikTok','https://www.tiktok.com/@pablovillaloboscr','','blog_tiktok_click','footer'),link('YouTube','https://www.youtube.com/@pablovillaloboscr','','blog_youtube_click','footer'),link('WhatsApp',wa,'','blog_whatsapp_click','footer'));
    social.append(link('Explorar biblioteca de videos','/videos/','pv-cro-library','blog_library_click','footer'));
    footer.append(social);
  }
})();
