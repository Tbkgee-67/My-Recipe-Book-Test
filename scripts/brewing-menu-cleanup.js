(function removeForeignBakingGroup(){
  if(!location.pathname.includes('/apps/brewing/')) return;
  function clean(){
    document.querySelectorAll('summary, .quick-tool-group, .tools-direct-heading, h2, h3').forEach(el=>{
      const label=(el.textContent||'').replace(/^🍞\\s*/, '').trim();
      if(label==='Baking Tools'){
        const details=el.closest('details');
        if(details) details.remove();
        else el.remove();
      }
    });
  }
  clean();
  const observer=new MutationObserver(clean);
  observer.observe(document.body,{childList:true,subtree:true});
  setTimeout(()=>observer.disconnect(),10000);
})();