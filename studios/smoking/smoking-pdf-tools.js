(()=>{'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brief=s=>String(s||'').trim().split(/\s+/).slice(0,30).join(' ');
const get=()=>{try{return JSON.parse(localStorage.getItem('smokingStudioRecipes')||'[]')}catch(e){return []}};
const set=a=>localStorage.setItem('smokingStudioRecipes',JSON.stringify(a));
function parse(raw){
 const text=String(raw||'').replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').trim();
 const lines=text.split('\n').map(x=>x.trim()).filter(Boolean);
 const find=(names)=>lines.findIndex(x=>new RegExp('^(?:'+names+')\\s*:??\\s*$','i').test(x));
 const desc=find('description|about this recipe'),ing=find('ingredients?|what you.?ll need'),dir=find('directions?|instructions?|method|preparation|steps'),src=find('source|recipe source');
 const title=(lines[0]||'Imported recipe').replace(/^recipe\s*:\s*/i,'');
 const collect=(start,end)=>start<0?'':lines.slice(start+1,end<0?lines.length:end).join('\n').trim();
 let description=desc>=0?collect(desc,Math.min(...[ing,dir,src].filter(x=>x>desc),lines.length)):'';
 let ingredients=ing>=0?collect(ing,Math.min(...[dir,src].filter(x=>x>ing),lines.length)):'';
 let directions=dir>=0?collect(dir,src>dir?src:lines.length):'';
 let source=src>=0?collect(src,lines.length):'';
 if(!description&&ing<0&&dir<0)description=lines.slice(1,4).join(' ');
 return {title,description:brief(description),ingredients,directions,source};
}
async function readPDF(file,status){
 const load=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(Error('Could not load the PDF reader. Check your connection and retry.'));document.head.appendChild(s)});
 if(!window.MRBRecipeImportOCR){await load('../../recipe-text-parser.js');await load('../../recipe-import-ocr.js')}
 if(!window.MRBRecipeImportOCR)throw Error('PDF reader did not initialize.');
 const out=await window.MRBRecipeImportOCR.pdfText(file,status);
 const parsed=parse(out.text||'');parsed.photo=out.images?.[0]||'';return parsed;
}
function render(){
 const recipes=get();
 return '<div class="panel"><h3>Create Recipe PDF</h3><p class="small">Choose a saved recipe, then print or save it as a PDF. The description is limited to 30 words.</p><label>Saved recipe</label><select id="smokePdfPick"><option value="">Select a recipe</option>'+recipes.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name||'Untitled recipe')+'</option>').join('')+'</select><button class="btn" id="smokeMakePdf" type="button">Create / Save PDF</button></div><div class="panel"><h3>Import Recipe PDF</h3><p class="small">Select a recipe PDF. Review the extracted title, brief description, ingredients and directions before saving.</p><label>Choose PDF file</label><input id="smokePdfFile" type="file" accept="application/pdf,.pdf"><p id="smokePdfStatus" class="small" aria-live="polite"></p><div id="smokePdfReview"></div></div>';
}
function print(r){
 const title=r.name||'Recipe',description=brief(r.description),source=r.source||'';
 const w=window.open('','_blank');if(!w){alert('Allow pop-ups to create the PDF.');return}
 const section=(h,v)=>'<section><h2>'+esc(h)+'</h2><div>'+esc(v||'')+'</div></section>';
 const photo=r.photo?'<img src="'+esc(r.photo)+'" style="width:100%;max-height:300px;object-fit:cover">':'';
 w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>body{font:15px Arial;max-width:760px;margin:28px auto;padding:0 22px;color:#222}h1{font:700 28px Georgia}h2{font:700 18px Georgia;border-bottom:1px solid #aaa;padding-bottom:5px}section{margin:18px 0;break-inside:avoid}section div{white-space:pre-wrap;line-height:1.5}a{overflow-wrap:anywhere}</style></head><body><h1>'+esc(title)+'</h1>'+photo+section('Description',description)+section('Ingredients',r.ingredients)+section('Directions',r.directions)+(source?section('Source',source):'')+'<script>window.onload=()=>window.print()<\/script></body></html>');w.document.close();
}
function review(r){
 const host=$('smokePdfReview');
 host.innerHTML='<label>Recipe title</label><input id="impTitle" value="'+esc(r.title)+'"><label>Brief description (30 words maximum)</label><textarea id="impDesc" rows="2">'+esc(brief(r.description))+'</textarea><label>Ingredients</label><textarea id="impIng" rows="7">'+esc(r.ingredients)+'</textarea><label>Directions</label><textarea id="impDir" rows="8">'+esc(r.directions)+'</textarea><label>Source (if available)</label><input id="impSource" value="'+esc(r.source)+'"><button class="btn" id="impSave" type="button">Save Recipe to Smoking Studio</button>';
 $('impDesc').addEventListener('input',()=>{const words=$('impDesc').value.trim().split(/\s+/).filter(Boolean);if(words.length>30)$('impDesc').value=words.slice(0,30).join(' ')});
 $('impSave').onclick=()=>{const name=$('impTitle').value.trim(),ingredients=$('impIng').value.trim(),directions=$('impDir').value.trim();if(!name||!ingredients||!directions){alert('Please provide a title, ingredients and directions.');return}const list=get();list.push({id:Date.now(),name,description:brief($('impDesc').value),ingredients,directions,source:$('impSource').value.trim(),type:window.currentSection||'Smoking',photo:r.photo||''});set(list);const category=document.getElementById('sectionName')?.textContent?.trim()||'Smoking';if(typeof renderSectionRecipes==='function')renderSectionRecipes(category);if(typeof show==='function')show('section');alert('Recipe saved successfully. It is now in '+category+'.')};
}
function bind(){
 $('smokeMakePdf').onclick=()=>{const id=$('smokePdfPick').value,r=get().find(x=>String(x.id)===String(id));if(!r){alert('Choose a saved recipe first.');return}print(r)};
 $('smokePdfFile').onchange=async()=>{const file=$('smokePdfFile').files?.[0];if(!file)return;const status=$('smokePdfStatus');status.textContent='Reading PDF and extracting recipe…';$('smokePdfReview').innerHTML='';try{const r=await readPDF(file,status);if(!r.ingredients||!r.directions)throw Error('Could not reliably identify both ingredients and directions. Try a text-based PDF or a clearer scan.');review(r);status.textContent='Review the extracted recipe below before saving.'}catch(e){status.textContent='Import failed: '+(e.message||'Please try another PDF.')}};
}
window.TBKSmokingPDFTools={render:()=>{setTimeout(bind,0);return render()}};
})();