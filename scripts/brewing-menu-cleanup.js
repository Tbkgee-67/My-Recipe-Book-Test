(function removeForeignBakingGroup(){
  if(!location.pathname.includes('/apps/brewing/')) return;
  function clean(){
    document.querySelectorAll('body *').forEach(el=>{
      if(el.children.length>0) return;
      const label=(el.textContent||'').trim().replace(/^🍞\\s*/, '').trim();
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
  setTimeout(()=>observer.disconnect(),30000);
})();