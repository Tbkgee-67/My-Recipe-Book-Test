(()=> {
  const starterTool=['starter','🫙','Starter Maker','Create, feed and track a sourdough starter from scratch.'];
  if(!tools.some(t=>t[0]==='starter')) tools.push(starterTool);
  const originalToolPage=toolPage;
  toolPage=function(){
    if(tool!=='starter') return originalToolPage();
    return starterMakerPage();
  };
  function starterData(){if(!state.starterMaker)state.starterMaker={startDate:new Date().toISOString().slice(0,10),flour:'whole wheat',logs:[],starterGrams:25,ratio:'1:1:1'};return state.starterMaker}
  function starterMakerPage(){
    const d=starterData();
    const day=Math.max(1,Math.floor((Date.now()-new Date(d.startDate+'T12:00:00').getTime())/86400000)+1);
    const log=d.logs.find(x=>x.day===day)||{};
    return \`<button class="back" onclick="go('tools')">← Sourdough Tools</button>
      <h2>🫙 Sourdough Starter Maker</h2>
      <p class="muted">Build a starter from flour and water, follow each day, and track when it becomes strong enough to bake.</p>
      <section class="card">
        <h3>Start your starter</h3>
        <div class="field"><label for="starterStartDate">Day 1 start date</label><input id="starterStartDate" type="date" value="\${esc(d.startDate)}" onchange="saveStarterStartDate(this.value)"></div>
        <div class="field"><label for="starterFlour">Flour to begin with</label><select id="starterFlour" onchange="saveStarterFlour(this.value)">
          <option value="whole wheat" \${d.flour==='whole wheat'?'selected':''}>Whole wheat flour</option>
          <option value="rye" \${d.flour==='rye'?'selected':''}>Rye flour</option>
          <option value="all-purpose" \${d.flour==='all-purpose'?'selected':''}>All-purpose flour</option>
          <option value="bread" \${d.flour==='bread'?'selected':''}>Bread flour</option>
        </select></div>
        <p class="muted">Use a clean jar, a loose-fitting lid, and non-chlorinated or suitably dechlorinated water. Keep the jar around 22–26°C (72–79°F), away from direct sunlight.</p>
      </section>
      <section class="card">
        <h3>Daily starter guide</h3>
        <div class="result"><strong>Day \${day}</strong> · \${day===1?'Mix and begin':day<3?'Early activity':day<6?'Build strength':'Continue feeding and observe'}</div>
        <p><strong>Day 1:</strong> Mix 50 g \${esc(d.flour)} flour with 50 g water. Stir into a thick paste, scrape down the jar, cover loosely, and mark the level.</p>
        <p><strong>Day 2:</strong> If there is no clear activity, that can be normal. Keep 50 g starter; mix in 50 g flour and 50 g water.</p>
        <p><strong>Days 3–5:</strong> Once daily, keep 25 g starter and feed with 25 g flour and 25 g water. If activity is still quiet, continue the same daily feeding rather than rushing.</p>
        <p><strong>Day 6 onward:</strong> Keep feeding 1:1:1 by weight (starter:flour:water) about every 24 hours. When it rises and falls quickly, you may need to feed more often.</p>
        <p class="muted">The calendar is a guide, not a deadline. A new starter can take 7–14 days or longer depending on flour and temperature.</p>
      </section>
      <section class="card">
        <h3>Feeding calculator</h3>
        <p class="muted">Enter the starter you are keeping. Amounts are calculated by weight.</p>
        <div class="field"><label for="starterKeep">Starter to keep (grams)</label><input id="starterKeep" type="number" min="1" step="1" value="\${Number(d.starterGrams)||25}" oninput="calculateStarterFeed()"></div>
        <div class="field"><label for="starterRatio">Feeding ratio (starter : flour : water)</label><select id="starterRatio" onchange="calculateStarterFeed()">
          <option value="1:1:1" \${d.ratio==='1:1:1'?'selected':''}>1 : 1 : 1 · regular feed</option>
          <option value="1:2:2" \${d.ratio==='1:2:2'?'selected':''}>1 : 2 : 2 · larger feed</option>
          <option value="1:3:3" \${d.ratio==='1:3:3'?'selected':''}>1 : 3 : 3 · extended feed</option>
        </select></div>
        <div id="starterFeedResult" class="result"></div>
      </section>
      <section class="card">
        <h3>Today's progress log</h3>
        <div class="field"><label for="starterRise">Rise since feeding</label><select id="starterRise"><option value="">Choose…</option><option>Not rising yet</option><option>Less than doubled</option><option>Doubled</option><option>Tripled or more</option><option>Rose and collapsed</option></select></div>
        <div class="field"><label for="starterBubbles">Bubbles</label><select id="starterBubbles"><option value="">Choose…</option><option>None</option><option>A few</option><option>Many throughout</option></select></div>
        <div class="field"><label for="starterSmell">Smell</label><select id="starterSmell"><option value="">Choose…</option><option>Flour / mild</option><option>Fruity / yeasty</option><option> pleasantly tangy</option><option>Sharp / acetone-like</option><option>Unpleasant / rotten</option></select></div>
        <div class="field"><label for="starterTemp">Room temperature (°C)</label><input id="starterTemp" type="number" step="0.5" placeholder="e.g. 24"></div>
        <div class="field"><label for="starterNotes">Notes</label><textarea id="starterNotes" placeholder="Record feeding time, rise height, or anything unusual…"></textarea></div>
        <button class="btn primary" onclick="saveStarterLog(\${day})">Save today's log</button>
        <div id="starterSavedNotice" class="muted" style="margin-top:8px"></div>
      </section>
      <section class="card">
        <h3>Is it ready to bake?</h3>
        <p>A starter is generally ready when it reliably doubles (or more) within about 4–8 hours after feeding, shows bubbles throughout, and repeats that performance for 2–3 consecutive feedings.</p>
        <p class="muted">Do not rely on age or the float test alone. If you see fuzzy mould or pink/orange discolouration, discard the starter and clean the jar; do not taste it.</p>
        <div id="starterReadiness" class="result"></div>
      </section>
      <section class="card">
        <h3>Starter history</h3>
        <div id="starterHistory">\${starterHistoryMarkup(d)}</div>
        <button class="btn" onclick="resetStarterMaker()">Reset starter plan</button>
      </section>\`;
  }
  function starterHistoryMarkup(d){return d.logs.length?d.logs.slice().sort((a,b)=>b.day-a.day).map(x=>\`<div style="border-bottom:1px solid var(--line);padding:9px 0"><strong>Day \${x.day}</strong> · \${esc(x.rise||'No rise recorded')}<br><small class="muted">\${esc(x.bubbles||'')}\${x.smell?' · '+esc(x.smell):''}\${x.temp?' · '+esc(x.temp)+'°C':''}</small>\${x.notes?'<p class="muted">'+esc(x.notes)+'</p>':''}</div>\`).join(''):'<p class="muted">No daily entries yet.</p>'}
  function calculateStarterFeed(){const grams=Math.max(0,Number(document.getElementById('starterKeep')?.value)||0),ratio=(document.getElementById('starterRatio')?.value||'1:1:1').split(':').map(Number),flour=grams*(ratio[1]||1)/(ratio[0]||1),water=grams*(ratio[2]||1)/(ratio[0]||1),el=document.getElementById('starterFeedResult');if(el)el.innerHTML=grams?'<strong>Add:</strong><br>Starter: '+grams.toFixed(0)+' g (kept)<br>Flour: '+flour.toFixed(0)+' g<br>Water: '+water.toFixed(0)+' g<br><strong>Total after feeding: '+(grams+flour+water).toFixed(0)+' g</strong>':'Enter the starter weight you are keeping.'}
  function saveStarterStartDate(v){if(!v)return;starterData().startDate=v;save();render()}
  function saveStarterFlour(v){starterData().flour=v;save()}
  function saveStarterLog(day){const d=starterData(),entry={day,rise:document.getElementById('starterRise').value,bubbles:document.getElementById('starterBubbles').value,smell:document.getElementById('starterSmell').value,temp:document.getElementById('starterTemp').value,notes:document.getElementById('starterNotes').value};d.logs=d.logs.filter(x=>x.day!==day);d.logs.push(entry);d.starterGrams=Math.max(1,Number(document.getElementById('starterKeep').value)||25);d.ratio=document.getElementById('starterRatio').value;save();document.getElementById('starterSavedNotice').textContent='Day '+day+' saved on this device.';document.getElementById('starterHistory').innerHTML=starterHistoryMarkup(d);updateStarterReadiness(d)}
  function updateStarterReadiness(d){const el=document.getElementById('starterReadiness');if(!el)return;const good=d.logs.slice().sort((a,b)=>b.day-a.day).slice(0,3).filter(x=>x.rise==='Doubled'||x.rise==='Tripled or more').length;el.innerHTML=good>=3?'<strong>Promising activity:</strong> three recent logs show doubling or better. Confirm that this happens within 4–8 hours after feeding for 2–3 consecutive feeds.':'Keep feeding and observing. Log 2–3 consecutive feeds where the starter doubles within 4–8 hours before relying on it for bread.'}
  function resetStarterMaker(){if(!confirm('Reset the starter start date and clear its feeding history?'))return;delete state.starterMaker;save();render()}
  window.calculateStarterFeed=calculateStarterFeed;window.saveStarterStartDate=saveStarterStartDate;window.saveStarterFlour=saveStarterFlour;window.saveStarterLog=saveStarterLog;window.resetStarterMaker=resetStarterMaker;
  const oldRender=render;
  render=function(){oldRender();if(screen==='tool'&&tool==='starter'){const d=starterData();const today=Math.max(1,Math.floor((Date.now()-new Date(d.startDate+'T12:00:00').getTime())/86400000)+1);const log=d.logs.find(x=>x.day===today);if(log){for(const [id,key] of [['starterRise','rise'],['starterBubbles','bubbles'],['starterSmell','smell'],['starterTemp','temp'],['starterNotes','notes']]){const el=document.getElementById(id);if(el)el.value=log[key]||''}}calculateStarterFeed();updateStarterReadiness(d)}};
})();