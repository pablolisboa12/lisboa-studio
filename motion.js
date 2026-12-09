/* Progressive enhancement: content and contact work without motion libraries. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.topo');
  const updateHeader = () => header?.classList.toggle('encolhido', scrollY > 40);
  addEventListener('scroll', updateHeader, {passive:true}); updateHeader();
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) return;
  gsap.registerPlugin(ScrollTrigger);
  let lenis, context, ticker;
  const originals = new Map();
  const setup = () => {
    if (reduced.matches) return;
    lenis = new Lenis({lerp:.085, smoothWheel:true, syncTouch:true, touchMultiplier:1, anchors:false,
      prevent:node => !!node.closest('dialog,.chips,.menu.on')});
    window.lisboaMotion = {lenis};
    lenis.on('scroll', ScrollTrigger.update);
    ticker = time => lenis.raf(time * 1000); gsap.ticker.add(ticker);
    context = gsap.context(() => {
      // Measure actual rendered lines after fonts load; masks follow each heading's wrapping.
      document.querySelectorAll('main h1,main h2').forEach(heading => {
        if(heading.querySelector('[id],button,a,input'))return;
        originals.set(heading,heading.innerHTML);
        const words=heading.innerText.trim().split(/\s+/);
        const probes=words.map(word => {const span=document.createElement('span');span.textContent=word+' ';return span;});
        heading.replaceChildren(...probes);
        const lines=[]; let previous;
        const positions=probes.map(span=>span.offsetTop);
        probes.forEach((span,i)=>{if(positions[i]!==previous)lines.push([]);lines.at(-1).push(words[i]);previous=positions[i];});
        heading.replaceChildren(...lines.map(words=>{const mask=document.createElement('span'),line=document.createElement('span');mask.className='linha-mascara';line.className='linha-texto';line.textContent=words.join(' ');mask.append(line);return mask;}));
        gsap.from(heading.querySelectorAll('.linha-texto'),{yPercent:110,duration:.7,stagger:.075,ease:'power3.out',scrollTrigger:{trigger:heading,start:'top 94%',once:true}});
      });
      document.querySelectorAll('.cab,.video-intro,.quem-somos .duo,.pagamento-resumo').forEach(block=>gsap.from(block,{y:18,opacity:.9,duration:.65,ease:'power3.out',scrollTrigger:{trigger:block,start:'top 95%',once:true}}));
      const hero=document.querySelector('.hero');
      if(hero){
        const photo=gsap.to('.hero .cena img',{scale:1.035,duration:4.5,ease:'sine.inOut',repeat:-1,yoyo:true});
        const control=hero.querySelector('.motion-control');
        if(control){control.hidden=false;control.onclick=()=>{photo.paused(!photo.paused());control.setAttribute('aria-pressed',String(photo.paused()));control.textContent=photo.paused()?'Retomar foto':'Pausar foto';};}
        gsap.to('.hero .cena',{y:30,scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.8}});
        gsap.to('.hero .cena img',{filter:'brightness(1.07)',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:1}});
      }
      const process=document.querySelector('.video-processo');
      if(process){
        const steps=[...process.querySelectorAll('.video-passos li')],counter=process.querySelector('.processo-progresso');
        let current=-1;
        const activate=index=>{if(index===current)return;current=index;steps.forEach((step,i)=>{step.classList.toggle('ativo',i===index);if(i===index)step.setAttribute('aria-current','step');else step.removeAttribute('aria-current');});counter.textContent=`0${index+1} / 04`;};
        activate(0);
        // Short viewports keep the complete list in normal flow, without hiding any step.
        ScrollTrigger.matchMedia({'(min-height:700px)':()=>ScrollTrigger.create({id:'video-processo',trigger:process,start:'top 90px',end:()=>'+='+innerHeight*1.8,pin:true,anticipatePin:1,invalidateOnRefresh:true,onUpdate:self=>activate(Math.min(3,Math.floor(self.progress*4)))}),
          '(max-height:699px)':()=>steps.forEach((step,i)=>ScrollTrigger.create({trigger:step,start:'top 60%',onEnter:()=>activate(i),onEnterBack:()=>activate(i)}))});
      }
      const boxes=[...document.querySelectorAll('.cat,.plano,.prod')];
      const visible=new Set();
      const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)));
      boxes.forEach(box=>observer.observe(box));
      let timer, last=scrollY;
      const compress=()=>{
        const down=scrollY-last>.8;last=scrollY;
        if(down && visible.size){gsap.to([...visible],{scaleX:.97,scaleY:.95,duration:.16,ease:'power2.out',overwrite:true});}
        if(down && boxes.length){clearTimeout(timer);timer=setTimeout(()=>gsap.to(boxes,{scaleX:1,scaleY:1,duration:.42,ease:'back.out(1.6)',overwrite:true}),100);}
      };
      addEventListener('scroll',compress,{passive:true});
      contextCleanup=()=>{observer.disconnect();removeEventListener('scroll',compress);clearTimeout(timer);gsap.killTweensOf(boxes);if(boxes.length)gsap.set(boxes,{clearProps:'transform'});};
    });
    ScrollTrigger.refresh();
  };
  let contextCleanup=()=>{};
  const cleanup=()=>{contextCleanup();context?.revert();if(ticker)gsap.ticker.remove(ticker);lenis?.destroy();originals.forEach((html,heading)=>heading.innerHTML=html);originals.clear();document.querySelectorAll('.motion-control').forEach(control=>{control.hidden=true;control.onclick=null;control.setAttribute('aria-pressed','false');control.textContent='Pausar foto';});window.lisboaMotion=null;};
  document.fonts.ready.then(setup);
  reduced.addEventListener('change',()=>{cleanup();setup();});
  let width=innerWidth,resizeTimer;
  addEventListener('resize',()=>{if(innerWidth===width)return;width=innerWidth;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{cleanup();setup();},220);});
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download'))return;
    const url=new URL(link.href);
    if(url.origin!==location.origin || url.pathname!==location.pathname || !url.hash)return;
    let target;try{target=document.querySelector(url.hash);}catch{return;}if(!target)return;
    event.preventDefault();
    const navigate=()=>{history.pushState(null,'',url.hash);lenis?.scrollTo(target,{immediate:true,offset:-84});if(!lenis)target.scrollIntoView({behavior:'instant'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});};
    if(!reduced.matches && document.startViewTransition)document.startViewTransition(navigate);else navigate();
  });
})();
