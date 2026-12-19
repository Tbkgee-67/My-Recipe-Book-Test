(function fixBrewingToolsMenu(){
  if(!location.pathname.includes('/apps/brewing/')) return;
  function clean(){
    document.querySelectorAll('summary, .quick-tool-group, .tools-direct-heading, h2, h3').forEach(el=>{
      const label=(el.textContent||'').replace(/🍞/g,'').trim();
      if(label==='Baking Tools'){
        const details=el.closest('details');
        if(details) details.remove();
        else el.remove();
      }
    });
  }
  function wire(){
    const go=page=>{
      if(typeof window.showPage==='function') window.showPage(page);
      else document.querySelector('#'+page+'Page')?.classList.remove('hidden');
    };
    const links={
      openAbvCalculatorBtn:'abv',
      openAbvBoostCalculatorBtn:'abvBoost',
      openSweetnessCalculatorBtn:'sweetness',
      openCustomBrewBtn:'customBrew',
      abvBackBtn:'tools',
      abvBoostBackBtn:'tools',
      sweetBackBtn:'tools',
      customBrewBackBtn:'tools'
    };
    Object.entries(links).forEach(([id,page])=>{
      const btn=document.getElementById(id);
      if(btn && btn.dataset.brewingNavigation!=='ready'){
        btn.dataset.brewingNavigation='ready';
        btn.addEventListener('click',e=>{e.preventDefault();go(page);});
      }
    });
  }
  clean(); wire();
  const observer=new MutationObserver(()=>{clean();wire();});
  observer.observe(document.body,{childList:true,subtree:true});
  setTimeout(()=>observer.disconnect(),60000);
})();