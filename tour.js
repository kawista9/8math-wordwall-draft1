(() => {
  const find = id => document.getElementById(id);
  const tips = [
    ['standardSearch', 'Search help', '.preview-search-tools', 'Type a TEKS code like 8.6A or a topic like volume or square roots. The list of standard groups narrows as you type. Choose a matching group, then select the specific standard on its overview or in the sidebar to open its lesson. Clear the search box to see all groups again.'],
    ['mapHotspots', 'Map help', '.map-note', 'Click a glowing point to open a group of related standards. On its first slide, select a specific standard to open the anchor chart and find calculator support or an interactive lab when available.'],
    ['groupList', 'Standards help', '.group-panel .panel-label', 'Choose a group by name or TEKS number. Its first slide shows the standards in that group. Choose one to open its anchor chart and see the resources for that standard.'],
    ['standardList', 'Standards help', '.standard-sidebar .sidebar-title', 'Select a TEKS code here to jump directly to that standard’s anchor chart. Use the lesson tabs to switch to available calculator support or an interactive lab. View group overview takes you back to the standards list.'],
    ['lessonViewer', 'Chart help', '.lesson-toolbar', 'Use this page to explore the standard. Click any play marker to open the video here.'],
    ['standardsLab', 'Lab help', '.standards-lab-header', 'The labs are built around common misconceptions. When a problem calls for it, you will work through the steps in order before entering the final answer. Use the feedback to rethink a step on your own or go back to the anchor chart for help.'],
    ['openWhiteboard', 'Whiteboard help', '.standards-lab-actions', 'Select Writing tools to work directly on top of the current question. Use Pen to show calculations, Highlight to mark important information, Line to draw straight lines, or Text to add a label. Your written work is separate from the answer field. Use Mouse to return to clicking, dragging, or entering an answer.'],
    ['whiteboardOverlay', 'Whiteboard help', '.whiteboard-toolbar', 'Use Pen, Highlight, Line, or Text to show your work directly on the question. With Text, tap where the label belongs, type it, then press Enter. Choose an ink color and adjust the stroke or text size. Eraser removes individual marks, Undo and Redo let you revise, and Clear wipes the current question’s marks. Select Mouse to use the question controls, or Close tools to close the overlay and return to the lab.'],
    ['transformLab', 'Lab help', '#transformLab .lab-heading', 'Test a transformation and see what happens to the figure. The lab makes common mix-ups visible so you can check your thinking and try again on your own.'],
    ['videoShelf', 'Video help', '#videoShelf > div:first-child', 'Choose a video here and it will open on this page. Rewatch an explanation or example whenever you need help working independently.'],
  ];
  const markers = [];
  let tipsEnabled = true;
  let ended = false;
  const deadline = Number(document.body.dataset.previewDeadline);

  for (const [id, label, slot, copy] of tips) {
    const target = find(id);
    const placement = document.querySelector(slot);
    if (!target || !placement) continue;
    const marker = document.createElement('button');
    const note = document.createElement('p');
    marker.type = 'button';
    marker.className = 'preview-marker';
    const icon = document.createElement('span');
    icon.className = 'preview-marker-icon';
    icon.textContent = '?';
    icon.setAttribute('aria-hidden','true');
    marker.append(icon, label);
    marker.setAttribute('aria-expanded', 'false');
    note.id = 'preview-note-' + id;
    note.className = 'preview-note';
    note.textContent = copy;
    note.hidden = true;
    marker.setAttribute('aria-controls', note.id);
    placement.append(marker);
    document.body.append(note);
    marker.onclick = () => {
      const open = note.hidden;
      for (const item of markers) {
        item.note.hidden = !open || item.note !== note;
        item.marker.setAttribute('aria-expanded', String(!item.note.hidden));
      }
      positionMarkers();
    };
    markers.push({id,target,marker,note});
  }

  function positionMarkers() {
    for (const {marker,note} of markers) {
      if (note.hidden) continue;
      const rect = marker.getBoundingClientRect();
      const left = Math.max(8,Math.min(rect.left,innerWidth - note.offsetWidth - 8));
      const below = rect.bottom + 6;
      note.style.left = left + 'px';
      note.style.top = (below + note.offsetHeight < innerHeight
        ? below : Math.max(8,rect.top - note.offsetHeight - 6)) + 'px';
      note.style.visibility = rect.bottom < 0 || rect.top > innerHeight ? 'hidden' : '';
    }
  }

  let frame;
  function queuePosition() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; positionMarkers(); });
  }
  window.addEventListener('scroll',queuePosition,{passive:true,capture:true});
  window.addEventListener('resize',queuePosition);
  document.addEventListener('load',queuePosition,true);
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape') return;
    const open = markers.find(item=>!item.note.hidden);
    if (open) { open.note.hidden = true; open.marker.setAttribute('aria-expanded','false'); open.marker.focus(); }
  });
  function refreshMarkers() {
    const title = find('pageTitle').textContent.toLowerCase();
    const overview = !find('lessonHotspots').hidden;
    const viewerTip = overview
      ? 'This first slide is the overview of the standards in this group. Click the TEKS standard you want on the slide or select its code in the sidebar. That opens its anchor chart. From there, use the tabs to see Calculator tips or open the Interactive lab for that specific standard when available. Use View group overview to return here.'
      : title.includes('anchor chart')
      ? 'Start with the vocabulary and examples on this anchor chart. Click a play marker on the chart to open an embedded video without leaving the page. The videos explain what the words mean and show how to do the work. Learners can replay them whenever they need help getting unstuck on their own.'
      : title.includes('calculator')
      ? 'Click a calculator video to watch Karista enter the problem and use the calculator step by step. The video opens on this page. Learners can replay the keystrokes while they practice and find help without waiting to ask their teacher.'
      : 'Use this page to explore the standard. Click any play marker to open its video without leaving the page.';
    for (const {id,target,marker,note} of markers) {
      if (id === 'lessonViewer') {
        if (note.textContent !== viewerTip) note.textContent = viewerTip;
        const label = overview ? 'Overview help' : title.includes('calculator') ? 'Calculator help' : 'Chart help';
        if (marker.lastChild.textContent !== label) marker.lastChild.textContent = label;
      }
      const visible = tipsEnabled && !target.closest('[hidden]') &&
        (id !== 'openWhiteboard' || find('whiteboardOverlay').hidden) &&
        getComputedStyle(target).display !== 'none' &&
        (!target.closest('.view') || target.closest('.view').classList.contains('is-active'));
      marker.hidden = !visible;
      if (!visible) {
        note.hidden = true;
        marker.setAttribute('aria-expanded', 'false');
      }
    }
    queuePosition();
  }
  const observer = new MutationObserver(records => {
    if (records.some(record => !record.target.matches('.preview-marker,.preview-note'))) refreshMarkers();
  });
  observer.observe(find('previewWall'), {subtree:true,attributes:true,attributeFilter:['hidden','class']});
  refreshMarkers();
  find('previewTips').onclick = event => {
    tipsEnabled = !tipsEnabled;
    event.currentTarget.setAttribute('aria-pressed', String(tipsEnabled));
    event.currentTarget.textContent = tipsEnabled ? 'Tips on' : 'Tips off';
    refreshMarkers();
  };
  find('previewPricing').onclick = () => find('previewPriceDialog').showModal();
  const exit = find('previewExit');
  function finish() {
    if (ended) return;
    ended = true;
    fetch('/api/preview/end',{method:'POST'}).catch(()=>{});
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    find('previewWall').hidden = true;
    document.querySelector('.app-bar').hidden = true;
    document.querySelector('.preview-controls').hidden = true;
    exit.showModal();
  }
  find('previewFinish').onclick = finish;
  exit.addEventListener('cancel',event => event.preventDefault());
  function tick() {
    const seconds = Math.max(0, Math.ceil((deadline-Date.now())/1000));
    find('previewClock').textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' left';
    if (!seconds) finish();
  }
  const welcome = find('previewWelcome');
  welcome.addEventListener('cancel',event => event.preventDefault());
  find('previewExplore').onclick = () => {
    welcome.close();
    tick();
    find('standardSearch').focus();
  };
  if (deadline && deadline <= Date.now()) {
    finish();
  } else {
    if (deadline) tick();
    welcome.showModal();
  }
  setInterval(() => { if (!ended && deadline) tick(); },1000);
const questions=[
 ['I’m interested, but…',['The price is outside my budget','I teach in a different state','I need to compare other options','I need my school or district to approve it','I need more time to decide','I’m unsure it fits what I teach']],
 ['What didn’t work for you?',['The site was confusing','The guided tour was confusing','The videos didn’t explain enough','The labs were hard to use','The anchor charts didn’t meet my needs','I couldn’t find my current topic','I had a technical issue']],
 ['I would purchase if…',['The price fit my budget','My school could pay by invoice or purchase order','I could see alignment to my state’s standards','There were more labs for my units','There were clearer or shorter videos','I could try more of the content','There were more ready-to-use classroom materials']]
];
find('previewSurvey').innerHTML=questions.map(([question,choices],i)=>'<fieldset><legend>'+question+'</legend>'+choices.map(choice=>'<label><input type="checkbox" name="q'+i+'" value="'+choice+'"> '+choice+'</label>').join('')+'<label>Other <input name="other'+i+'" maxlength="250"></label></fieldset>').join('')+'<button class="primary">Submit feedback</button>';
find('previewSurvey').onsubmit=async event=>{
 event.preventDefault();
 const form=event.currentTarget, submit=form.querySelector('button');
 const answers=Array.from(new FormData(form).entries());
 submit.disabled=true;
 try{
  const response=await fetch('/api/preview/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({answers})});
  if(!response.ok)throw Error();
  find('previewSurveyStatus').textContent='Thank you. Your feedback was saved.';
 }catch{
  find('previewSurveyStatus').textContent='Feedback could not be saved. Please try again.';
  submit.disabled=false;
 }
};
})();
