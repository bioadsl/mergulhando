// app.js - interações simples da landing
(function(){
  // Rolagem suave para âncoras e abrir chat pelo menu/ícones
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const href=a.getAttribute('href');
      if(href && href.length>1){
        const el=document.querySelector(href);
        if(el){
          e.preventDefault();
          el.scrollIntoView({behavior:'smooth',block:'start'});
        }
      }
    });
  });

  // Abrir chat via itens com data-chat="open"
  document.querySelectorAll('[data-chat="open"]').forEach(el=>{
    el.addEventListener('click', (e)=>{
      e.preventDefault();
      const tg=document.getElementById('chat-widget');
      if(tg){ tg.classList.add('open'); }
    });
  });

  // Contagem dinâmica de vagas (placeholder)
  // Destaque de vagas fixas conforme requisito
  const vagasEl=document.getElementById('vagasAlojamento');
  if(vagasEl){
    vagasEl.textContent = `236 para alojamento`;
  }

  // Gerar QR Code PIX (sem CDN): tentar múltiplos provedores com fallback robusto
  const pixImg = document.getElementById('pix-qr-img');
  const pixKey = 'pix@mergulhandooficial.com.br';
  if(pixImg){
    const size=256;
    const data=encodeURIComponent(pixKey);
    // Priorizar provedores que estão estáveis atualmente
    const providers=[
      (d,s)=>`https://quickchart.io/qr?size=${s}&text=${d}`,
      (d,s)=>`https://api.qrserver.com/v1/create-qr-code/?size=${s}x${s}&data=${d}`,
      (d,s)=>`https://chart.googleapis.com/chart?cht=qr&chs=${s}x${s}&chl=${d}`,
    ];
    let idx=0;
    const placeholder = () => {
      const svg = encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>\n`+
        `<rect width='100%' height='100%' fill='#f1f5f9'/>\n`+
        `<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#334155' font-family='ui-sans-serif,system-ui' font-size='18'>QR indisponível</text>\n`+
        `</svg>`
      );
      pixImg.src = `data:image/svg+xml;charset=utf-8,${svg}`;
    };
    const onloadOk = ()=>{ pixImg.onerror = null; };
    const tryNext=()=>{
      if(idx>=providers.length){ placeholder(); return; }
      pixImg.onerror = tryNext;
      pixImg.onload = onloadOk;
      pixImg.src = providers[idx++](data, size);
    };
    tryNext();
  }
  const copyBtn = document.getElementById('copy-pix');
  if(copyBtn){
    copyBtn.addEventListener('click', ()=>{
      navigator.clipboard.writeText(pixKey).then(()=>{
        copyBtn.textContent='Chave copiada!';
        setTimeout(()=> copyBtn.textContent='Copiar chave PIX', 1800);
      }).catch(()=>{
        alert('Não foi possível copiar. Copie manualmente: '+pixKey);
      });
    });
  }

  // Atualizar FAQs exatamente como solicitado
  // Remover duplicação de declaração
  const faqs = {
    evento: 'Mergulhando 2026 acontece de 13 a 17 de fevereiro, com alojamento, alimentação, atividades e palestras.',
    incluso: 'Alojamento, alimentação, atividades recreativas, palestras e kit do participante.',
    pagamento: 'Após inscrição, você receberá o link do PagBank para pagamento via PIX, com opção de parcelamento em até 5x.',
    acomodacao: 'Sim. Você pode optar por alojamento (vagas limitadas) ou camping.',
    whatsapp: 'Posso te direcionar a um atendente. Clique no botão abaixo para abrir o WhatsApp.'
  };

  // Contador regressivo
  const cdContainer=document.querySelector('.countdown');
  if(cdContainer){
    const deadlineStr=cdContainer.getAttribute('data-deadline');
    let deadline=Date.parse(deadlineStr);
    if(isNaN(deadline)){
      // Fallback de parsing para maior robustez
      const alt = deadlineStr?.replace(' ', 'T');
      deadline = Date.parse(alt||'');
    }
    if(isNaN(deadline)){
      // Fallback final para a data do evento
      deadline = Date.parse('2026-02-13T00:00:00-03:00');
    }
    const daysEl=document.getElementById('cd-days');
    const hoursEl=document.getElementById('cd-hours');
    const minsEl=document.getElementById('cd-mins');
    const secsEl=document.getElementById('cd-secs');
    const tick=()=>{
      const now=Date.now();
      let diff=Math.max(0, deadline - now);
      const days=Math.floor(diff/(1000*60*60*24)); diff-=days*24*60*60*1000;
      const hours=Math.floor(diff/(1000*60*60)); diff-=hours*60*60*1000;
      const mins=Math.floor(diff/(1000*60)); diff-=mins*60*1000;
      const secs=Math.floor(diff/1000);
      const pad=n=>String(n).padStart(2,'0');
      if(daysEl) daysEl.textContent=pad(days);
      if(hoursEl) hoursEl.textContent=pad(hours);
      if(minsEl) minsEl.textContent=pad(mins);
      if(secsEl) secsEl.textContent=pad(secs);
    };
    tick();
    setInterval(tick, 1000);
  }

  // Assistente Virtual simples
  const chatToggle=document.getElementById('chat-toggle');
  const chatWidget=document.getElementById('chat-widget');
  const chatClose=document.querySelector('.chat-close');
  const chatBody=document.getElementById('chat-body');
  const chatForm=document.getElementById('chat-form');
  const chatText=document.getElementById('chat-text');
  const quick=document.getElementById('chat-quick');

  const sendBot = (msg)=>{
    const el=document.createElement('div');
    el.className='chat-msg bot';
    el.textContent=msg;
    chatBody.appendChild(el);
    chatBody.scrollTop=chatBody.scrollHeight;
  };
  const sendUser = (msg)=>{
    const el=document.createElement('div');
    el.className='chat-msg user';
    el.textContent=msg;
    chatBody.appendChild(el);
    chatBody.scrollTop=chatBody.scrollHeight;
  };

// faqs definido acima

  const renderWhats = ()=>{
    const a=document.createElement('a');
    a.href='https://wa.me/5561991277754';
    a.target='_blank';
    a.rel='noopener';
    a.className='btn btn-primary';
    a.style.marginTop='8px';
    a.textContent='Falar com atendente no WhatsApp';

    const wrap=document.createElement('div');
    wrap.className='chat-msg bot';
    wrap.appendChild(document.createTextNode('Clique abaixo para falar com um atendente:'));
    wrap.appendChild(document.createElement('br'));
    wrap.appendChild(a);
    chatBody.appendChild(wrap);
    chatBody.scrollTop=chatBody.scrollHeight;
  };

  const handleQuery=(q)=>{
    const key=q.toLowerCase();
    if(key.includes('evento')||key.includes('data')||key.includes('quando')) return faqs.evento;
    if(key.includes('inclus')||key.includes('inclui')||key.includes('valor')) return faqs.incluso;
    if(key.includes('pag')||key.includes('pix')||key.includes('parcel')) return faqs.pagamento;
    if(key.includes('acom')||key.includes('aloj')||key.includes('camp')) return faqs.acomodacao;
    if(key.includes('whats')||key.includes('atendente')||key.includes('contato')) return faqs.whatsapp;
    return 'Posso ajudar com: informações do evento, o que está incluso, formas de pagamento, acomodações, ou falar com um atendente.';
  };

  const openChat=()=>{
    if(chatWidget){
      chatWidget.classList.add('open');
      if(!chatBody.dataset.welcome){
        sendBot('Olá! Sou o assistente do Mergulhando 2026. Como posso ajudar?');
        chatBody.dataset.welcome='1';
      }
    }
  };

  if(chatToggle){ chatToggle.addEventListener('click', openChat); }
  if(chatClose){ chatClose.addEventListener('click', ()=> chatWidget.classList.remove('open')); }

  if(quick){
    quick.addEventListener('click',(e)=>{
      const btn=e.target.closest('button[data-faq]');
      if(!btn) return;
      const key=btn.getAttribute('data-faq');
      const text=faqs[key]||'';
      sendUser(btn.textContent);
      sendBot(text);
      if(key==='whatsapp') renderWhats();
    });
  }

  if(chatForm){
    chatForm.addEventListener('submit',(e)=>{
      e.preventDefault();
      const val=(chatText.value||'').trim();
      if(!val) return;
      sendUser(val);
      const reply=handleQuery(val);
      sendBot(reply);
      if(reply===faqs.whatsapp) renderWhats();
      chatText.value='';
      chatText.focus();
    });
  }

  // Contador de vagas para alojamento
  const VAGAS_TOTAL = 600;
  const VAGAS_ALOJ_MAX = 236;
  const vagasSpan = document.getElementById('vagas-alojamento');
  let vagasAlojAtuais = VAGAS_ALOJ_MAX;
  if(vagasSpan){ vagasSpan.textContent = String(vagasAlojAtuais); }

  // Persistência simples em localStorage (ambiente de preview)
  try{
    const saved = localStorage.getItem('vagasAloj');
    if(saved){ vagasAlojAtuais = Math.max(0, Math.min(VAGAS_ALOJ_MAX, parseInt(saved,10)||VAGAS_ALOJ_MAX)); }
  }catch{}
  if(vagasSpan){ vagasSpan.textContent = String(vagasAlojAtuais); }

  // Decrementar ao enviar inscrição com alojamento
  const form = document.getElementById('inscricao-form');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const tipo = form.querySelector('select[name="tipo_acomodacao"]').value;
      if(tipo === 'Alojamento' && vagasAlojAtuais>0){
        vagasAlojAtuais -= 1;
        if(vagasSpan) vagasSpan.textContent = String(vagasAlojAtuais);
        try{ localStorage.setItem('vagasAloj', String(vagasAlojAtuais)); }catch{}
      }
      // aqui seguiria a lógica real de envio...
      alert('Inscrição registrada (simulação).');
    });
  }

  // Botão promocional com contador regressivo até 31 de outubro (23:59:59)
  const promoEl = document.getElementById('promo-remaining');
  const promoDeadline = new Date('2025-10-31T23:59:59-03:00').getTime();
  const formatTime = (ms)=>{
    const d = Math.floor(ms/(1000*60*60*24)); ms -= d*86400000;
    const h = Math.floor(ms/(1000*60*60)); ms -= h*3600000;
    const m = Math.floor(ms/(1000*60)); ms -= m*60000;
    const s = Math.floor(ms/1000);
    const pad=n=>String(n).padStart(2,'0');
    return `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
  };
  if(promoEl){
    const tickPromo = ()=>{
      const now = Date.now();
      const diff = Math.max(0, promoDeadline - now);
      promoEl.textContent = formatTime(diff);
    };
    tickPromo();
    setInterval(tickPromo, 1000);
  }
  // Countdowns das ofertas por acomodação
  const offerTimers = document.querySelectorAll('.offer-countdown');
  if(offerTimers && offerTimers.length){
    const formatTime = (ms)=>{
      const d = Math.floor(ms/(1000*60*60*24)); ms -= d*86400000;
      const h = Math.floor(ms/(1000*60*60)); ms -= h*3600000;
      const m = Math.floor(ms/(1000*60)); ms -= m*60000;
      const s = Math.floor(ms/1000);
      const pad=n=>String(n).padStart(2,'0');
      return `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
    };
    offerTimers.forEach((el)=>{
      const dlRaw = el.getAttribute('data-deadline');
      let deadline = Date.parse(dlRaw||'');
      if(isNaN(deadline)){
        deadline = Date.parse((dlRaw||'').replace(' ', 'T'));
      }
      if(isNaN(deadline)){
        deadline = Date.parse('2025-10-31T23:59:59-03:00');
      }
      const tick = ()=>{
        const now = Date.now();
        const diff = Math.max(0, deadline - now);
        el.textContent = formatTime(diff);
      };
      tick();
      setInterval(tick, 1000);
    });
  }
})();


// Instagram-like carousel init
(function(){
  const carousels = document.querySelectorAll('.ig-carousel');
  carousels.forEach(setupCarousel);

  function setupCarousel(root){
    const track = root.querySelector('.ig-track');
    const slides = Array.from(root.querySelectorAll('.ig-slide'));
    const prev = root.querySelector('.ig-prev');
    const next = root.querySelector('.ig-next');
    const dotsWrap = root.querySelector('.ig-dots');
    let index = 0;

    // create dots
    slides.forEach((_, i)=>{
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Ir para slide ${i+1}`);
      b.addEventListener('click', ()=>goTo(i));
      dotsWrap.appendChild(b);
    });

    function update(){
      track.style.transform = `translateX(${-index*100}%)`;
      dotsWrap.querySelectorAll('button').forEach((b,i)=>{
        b.classList.toggle('active', i===index);
      });
      root.setAttribute('aria-label', `Slide ${index+1} de ${slides.length}`);
    }

    function goTo(i){
      index = (i+slides.length)%slides.length;
      update();
    }

    prev.addEventListener('click', ()=>goTo(index-1));
    next.addEventListener('click', ()=>goTo(index+1));

    // keyboard support
    root.addEventListener('keydown', (e)=>{
      if(e.key==='ArrowLeft') goTo(index-1);
      if(e.key==='ArrowRight') goTo(index+1);
    });

    // drag/swipe basic
    let startX=0, dx=0, dragging=false;
    const viewport = root.querySelector('.ig-viewport');
    viewport.addEventListener('pointerdown', (e)=>{dragging=true; startX=e.clientX; viewport.setPointerCapture(e.pointerId);});
    viewport.addEventListener('pointermove', (e)=>{ if(!dragging) return; dx=e.clientX-startX; track.style.transform=`translateX(calc(${-index*100}% + ${dx}px))`; });
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    function endDrag(e){
      if(!dragging) return; dragging=false; viewport.releasePointerCapture?.(e.pointerId);
      if(Math.abs(dx)>60){
        if(dx<0) goTo(index+1); else goTo(index-1);
      } else {
        update();
      }
      dx=0;
    }

    // lazy improvement: ensure images don’t drag
    slides.forEach(s=>{ const img=s.querySelector('img'); img && (img.draggable=false); });

    update();
  }
})();


// Menu móvel (toggle acessível e responsivo)
(function(){
  const btn = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');
  if(!btn || !nav) return;

  const open = ()=>{ nav.classList.add('open'); btn.setAttribute('aria-expanded','true'); };
  const close = ()=>{ nav.classList.remove('open'); btn.setAttribute('aria-expanded','false'); };
  const toggle = ()=>{ const isOpen = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false'); };

  btn.addEventListener('click', (e)=>{ e.stopPropagation(); toggle(); });

  // Fechar ao clicar fora
  document.addEventListener('click', (e)=>{
    if(!nav.contains(e.target) && e.target !== btn) close();
  });

  // Fechar ao clicar em um link
  nav.querySelectorAll('a[href]').forEach(a=>{
    a.addEventListener('click', ()=> close());
  });

  // Fechar com ESC
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') close(); });

  // Reset ao ultrapassar breakpoint
  const mql = window.matchMedia('(min-width: 720px)');
  const handle = (e)=>{ if(e.matches) close(); };
  handle(mql);
  mql.addEventListener?.('change', handle);
})();