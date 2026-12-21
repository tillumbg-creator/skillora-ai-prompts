(function(){
  var script=document.currentScript;
  var base=script&&script.dataset.siteBase?script.dataset.siteBase:"./";
  var app=document.getElementById("app");
  if(!app)return;
  function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function projectUrl(n){return base+encodeURIComponent(n)+"/";}
  function projectFile(n){return base+"projects/"+encodeURIComponent(n)+".json";}
  async function catalogue(){
    var r=await fetch(base+"data/catalogue.json",{cache:"no-cache"});
    if(!r.ok)throw new Error("The project catalogue could not be loaded.");
    return r.json();
  }
  async function project(n){
    var r=await fetch(projectFile(n),{cache:"no-cache"});
    if(!r.ok)throw new Error("This project could not be found.");
    return r.json();
  }
  function card(p){
    return '<article class="project-card"><a href="'+projectUrl(p.number)+'" aria-label="Open '+esc(p.title)+'">'+
      '<div class="project-art"><img src="'+base+esc(p.image||('preview/assets/images/'+p.number+'.webp'))+'" alt="'+esc(p.title)+' preview" loading="lazy"></div>'+
      '<div class="project-info"><div class="project-meta"><span>'+esc(p.category)+'</span><span>PROJECT '+esc(p.number)+'</span></div>'+
      '<h3>'+esc(p.title)+'</h3><p>'+esc(p.description)+'</p><span class="text-link">Explore prompt <span aria-hidden="true">→</span></span></div></a></article>';
  }
  async function home(){
    app.innerHTML='<section class="hero"><div class="eyebrow">A curated creative prompt library</div>'+
      '<h1>Discover. <span>Create.</span><br>Inspire.</h1>'+
      '<p class="hero-copy">Explore thoughtfully curated AI prompts and creative ideas. Find a concept, copy the prompt, and make it your own.</p>'+
      '<div class="search-wrap"><input id="project-search" type="search" autocomplete="off" placeholder="Search by project number, title or idea..." aria-label="Search prompts"><span class="search-icon" aria-hidden="true">⌕</span></div></section>'+
      '<section class="category-section" aria-labelledby="category-title"><div class="section-heading"><div><div class="eyebrow">Explore by format</div><h2 id="category-title">Choose your creative path</h2><p>Two simple collections to get you started.</p></div></div>'+
      '<div class="category-grid"><button class="category-card" type="button" data-category="AI Photo Prompts"><span><strong>AI Photo Prompts</strong><small>Portraits, edits, styles and visual concepts</small></span><span class="category-icon" aria-hidden="true">✧</span></button>'+
      '<button class="category-card" type="button" data-category="AI Video Prompts"><span><strong>AI Video Prompts</strong><small>Motion ideas, cinematic scenes and stories</small></span><span class="category-icon" aria-hidden="true">▶</span></button></div></section>'+
      '<section class="projects-section" aria-labelledby="projects-title"><div class="section-heading"><div><div class="eyebrow">The prompt collection</div><h2 id="projects-title">Latest projects</h2><p id="result-count">Browse the newest creative ideas.</p></div>'+
      '<div class="filter-row" aria-label="Filter projects"><button class="filter-chip active" type="button" data-filter="All">All projects</button><button class="filter-chip" type="button" data-filter="AI Photo Prompts">Photo</button><button class="filter-chip" type="button" data-filter="AI Video Prompts">Video</button></div></div>'+
      '<div class="project-grid" id="project-grid" aria-live="polite"><div class="empty-state">Loading creative projects…</div></div></section>';
    var grid=document.getElementById("project-grid"), search=document.getElementById("project-search"), count=document.getElementById("result-count");
    var items=[], selected="All";
    function update(){
      var q=search.value.trim().toLowerCase();
      var visible=items.filter(function(p){
        var matchCategory=selected==="All"||p.category===selected;
        var hay=[p.number,p.title,p.category,p.description].concat(p.keywords||[]).join(" ").toLowerCase();
        return matchCategory&&(!q||hay.indexOf(q)!==-1);
      });
      grid.innerHTML=visible.length?visible.map(card).join(""):'<div class="empty-state">No projects match that search yet. Try another title, number or keyword.</div>';
      count.textContent=visible.length+" "+(visible.length===1?"project":"projects")+" found";
    }
    try{
      items=await catalogue();
      items.sort(function(a,b){return Number(b.number)-Number(a.number);});
      update();
    }catch(e){grid.innerHTML='<div class="empty-state">'+esc(e.message)+'</div>';}
    search.addEventListener("input",update);
    document.querySelectorAll("[data-filter]").forEach(function(btn){btn.addEventListener("click",function(){
      selected=btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(function(x){x.classList.toggle("active",x===btn);});
      document.querySelectorAll("[data-category]").forEach(function(x){x.classList.toggle("active",x.dataset.category===selected);});
      update();
    });});
    document.querySelectorAll("[data-category]").forEach(function(btn){btn.addEventListener("click",function(){
      selected=btn.dataset.category;
      document.querySelectorAll("[data-filter]").forEach(function(x){x.classList.toggle("active",x.dataset.filter===selected);});
      document.querySelectorAll("[data-category]").forEach(function(x){x.classList.toggle("active",x===btn);});
      update();
      document.getElementById("projects-title").scrollIntoView({behavior:"smooth",block:"start"});
    });});
  }
  function copyPrompt(text,button,status){
    function success(){button.textContent="✓ COPIED";button.disabled=true;status.textContent="Your complete prompt is copied. Paste it into your AI tool.";window.setTimeout(function(){button.textContent="✦ COPY COMPLETE PROMPT";button.disabled=false;},2200);}
    function fallback(){
      var area=document.createElement("textarea");area.value=text;area.setAttribute("readonly","");area.style.position="fixed";area.style.opacity="0";
      document.body.appendChild(area);area.select();var ok=false;try{ok=document.execCommand("copy");}catch(e){}area.remove();
      if(ok)success();else status.textContent="Copy was blocked. Select the prompt text below and copy it manually.";
    }
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(success).catch(fallback);else fallback();
  }
  async function showProject(n){
    try{
      var pair=await Promise.all([project(n),catalogue()]),p=pair[0],items=pair[1];
      document.title=p.title+" | SKILLORA AI";
      var related=items.filter(function(x){return x.number!==p.number&&x.category===p.category;}).slice(0,3);
      app.innerHTML='<section class="project-hero"><div class="breadcrumb"><a href="'+base+'">Home</a> / <a href="'+base+'#projects-title">Projects</a> / Project '+esc(p.number)+'</div></section>'+
        '<article class="project-panel"><div class="eyebrow">'+esc(p.category)+' · PROJECT '+esc(p.number)+'</div><h1>'+esc(p.title)+'</h1><p class="project-description">'+esc(p.description)+'</p>'+
        '<img class="project-cover" src="'+base+esc(p.image||('preview/assets/images/'+p.number+'.webp'))+'" alt="'+esc(p.title)+' preview artwork">'+
        '<div class="prompt-heading"><h2>Complete AI prompt</h2><div class="prompt-actions"><button class="howto-button" id="howto-open" type="button">ⓘ HOW TO USE</button><button class="copy-button" id="copy-prompt" type="button">✦ COPY COMPLETE PROMPT</button></div></div>'+
        '<pre class="prompt-box" id="prompt-content"></pre><p class="copy-status" id="copy-status" role="status" aria-live="polite"></p></article>'+
        '<div class="howto-overlay" id="howto-overlay" hidden><section class="howto-dialog" role="dialog" aria-modal="true" aria-labelledby="howto-title"><button class="howto-close" id="howto-close" type="button" aria-label="Close instructions">×</button><div class="eyebrow">A quick guide</div><h2 id="howto-title">How to use this prompt</h2><ol id="howto-list"></ol></section></div>'+
        (related.length?'<section class="related"><div class="eyebrow">Keep exploring</div><h2>Related projects</h2><div class="project-grid">'+related.map(card).join("")+'</div></section>':"");
      document.getElementById("prompt-content").textContent=p.prompt;
      document.getElementById("copy-prompt").addEventListener("click",function(e){copyPrompt(p.prompt,e.currentTarget,document.getElementById("copy-status"));});
      var overlay=document.getElementById("howto-overlay"),openGuide=document.getElementById("howto-open"),closeGuide=document.getElementById("howto-close");
      var steps=Array.isArray(p.instructions)?p.instructions:[];
      var languageOptions={en:"English",te:"Telugu (English letters)",hi:"Hindi (English letters)"};
      var translations=p.instructionsTranslations||{};
      var languageBar=document.createElement("div");
      languageBar.className="howto-language";
      languageBar.innerHTML='<label for="howto-language-select">Language</label><select id="howto-language-select"><option value="en">English</option><option value="te">Telugu (English letters)</option><option value="hi">Hindi (English letters)</option></select>';
      document.querySelector(".howto-dialog").insertBefore(languageBar,document.getElementById("howto-list"));
      var languageSelect=document.getElementById("howto-language-select");
      function renderInstructions(language){
        var translated=language==="en"?steps:(translations[language]||steps);
        document.getElementById("howto-list").innerHTML=translated.map(function(step){return "<li>"+esc(step)+"</li>";}).join("");
      }
      languageSelect.addEventListener("change",function(){renderInstructions(languageSelect.value);});
      renderInstructions("en");
      if(steps.length){openGuide.addEventListener("click",function(){overlay.hidden=false;closeGuide.focus();});}
      else{openGuide.hidden=true;}
      function closeHowto(){overlay.hidden=true;openGuide.focus();}
      closeGuide.addEventListener("click",closeHowto);
      overlay.addEventListener("click",function(e){if(e.target===overlay)closeHowto();});
      document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!overlay.hidden)closeHowto();});
    }catch(e){
      app.innerHTML='<div class="simple-page"><div class="eyebrow">Project unavailable</div><h1>We couldn’t find this prompt.</h1><p>'+esc(e.message)+'</p><a class="text-link" href="'+base+'">Return to the SKILLORA AI homepage →</a></div>';
    }
  }
  async function start(){
    var n=app.dataset.projectId,legacy=new URLSearchParams(window.location.search).get("id");
    if(n)return showProject(n);
    if(legacy){
      try{
        var items=await catalogue(),found=items.find(function(p){return p.legacyId===legacy||p.number===legacy;});
        if(!found)throw new Error("This older prompt link is not in the library.");
        return showProject(found.number);
      }catch(e){app.innerHTML='<div class="simple-page"><h1>Prompt not found</h1><p>'+esc(e.message)+'</p><a class="text-link" href="'+base+'">Visit the homepage →</a></div>';return;}
    }
    return home();
  }
  start();
})();