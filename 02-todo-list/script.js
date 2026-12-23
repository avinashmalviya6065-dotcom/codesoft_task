const STORAGE_KEY = 'momentum_tasks_v1';
const CATEGORIES_KEY = 'momentum_categories_v1';
const $ = selector => document.querySelector(selector);
const todayISO = () => new Date().toLocaleDateString('en-CA');
const safeLoad = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
let tasks = safeLoad(STORAGE_KEY, []);
let categories = safeLoad(CATEGORIES_KEY, ['Personal','Work','Study','Health']);
let currentView = 'all';
let editingId = null;
let toastTimer;
const colors = ['#8f80e9','#e6a45d','#57b98b','#e27d91','#62a5c8','#b18acb'];
const persist = () => { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories)); };
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const showToast = message => { const el=$('#toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2300); };
const formatDate = date => date ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined,{month:'short',day:'numeric'}) : '';
function renderCategories(){
  $('#categoryList').innerHTML = categories.map((cat,i)=>`<button class="category-item ${currentView===`cat:${cat}`?'active':''}" data-category="${escapeHTML(cat)}"><i class="cat-dot" style="background:${colors[i%colors.length]}"></i>${escapeHTML(cat)}</button>`).join('');
  $('#taskCategory').innerHTML = categories.map(cat=>`<option>${escapeHTML(cat)}</option>`).join('');
}
function getVisibleTasks(){
  const query=$('#searchInput').value.trim().toLowerCase(), status=$('#statusFilter').value, priority=$('#priorityFilter').value;
  return tasks.filter(task=>{
    const viewMatch = currentView==='all' || (currentView==='today' && task.due===todayISO() && !task.completed) || (currentView==='upcoming' && task.due>todayISO() && !task.completed) || (currentView==='completed' && task.completed) || (currentView.startsWith('cat:') && task.category===currentView.slice(4));
    return viewMatch && (status==='all' || (status==='completed')===task.completed) && (priority==='all'||task.priority===priority) && (`${task.title} ${task.description} ${task.category}`.toLowerCase().includes(query));
  }).sort((a,b)=>Number(a.completed)-Number(b.completed)||(a.due||'9999').localeCompare(b.due||'9999')||b.created-a.created);
}
function render(){
  renderCategories();
  const completed=tasks.filter(t=>t.completed).length,pending=tasks.length-completed;
  $('#totalCount').textContent=tasks.length;$('#completedCount').textContent=completed;$('#pendingCount').textContent=pending;
  $('#sideAll').textContent=tasks.length;$('#sideToday').textContent=tasks.filter(t=>t.due===todayISO()&&!t.completed).length;
  $('#totalBar').style.width=tasks.length?'100%':'0';$('#completedBar').style.width=tasks.length?`${completed/tasks.length*100}%`:'0';$('#pendingBar').style.width=tasks.length?`${pending/tasks.length*100}%`:'0';
  const names={all:'All tasks',today:'Today',upcoming:'Upcoming',completed:'Completed'};
  const title=currentView.startsWith('cat:')?currentView.slice(4):names[currentView];
  $('#pageTitle').innerHTML=`${escapeHTML(title)}<span>.</span>`;$('#crumb').textContent=title;
  document.querySelectorAll('.side-link').forEach(btn=>btn.classList.toggle('active',btn.dataset.filter===currentView));
  const visible=getVisibleTasks();
  $('#taskList').innerHTML=visible.map(task=>`<article class="task-row ${task.completed?'done':''}" data-id="${task.id}">
    <input class="task-check" type="checkbox" aria-label="Mark ${escapeHTML(task.title)} complete" ${task.completed?'checked':''}>
    <div class="task-main"><span class="task-title">${escapeHTML(task.title)}</span>${task.description?`<span class="task-description">${escapeHTML(task.description)}</span>`:''}
      <div class="task-meta"><span class="pill">${escapeHTML(task.category)}</span><span class="priority ${task.priority}">${task.priority[0].toUpperCase()+task.priority.slice(1)} priority</span>${task.due?`<span class="due ${task.due<todayISO()&&!task.completed?'overdue':''}">◷ ${formatDate(task.due)}${task.due<todayISO()&&!task.completed?' · overdue':''}</span>`:''}</div></div>
    <div class="task-actions"><button class="edit-task" title="Edit task" aria-label="Edit task">✎</button><button class="delete-task" title="Delete task" aria-label="Delete task">⌫</button></div></article>`).join('');
  $('#emptyState').classList.toggle('show',visible.length===0);$('#taskList').style.display=visible.length?'grid':'none';$('#resultCount').textContent=`Showing ${visible.length} of ${tasks.length} task${tasks.length===1?'':'s'}`;
}
function openModal(task=null){
  editingId=task?.id??null;$('#taskForm').reset();$('#modalTitle').textContent=task?'Edit task':'Create a task';$('#saveTask').innerHTML=task?'Save changes <span>→</span>':'Create task <span>→</span>';
  renderCategories();$('#taskTitle').value=task?.title??'';$('#taskDescription').value=task?.description??'';$('#taskCategory').value=task?.category??categories[0];$('#taskPriority').value=task?.priority??'medium';$('#taskDue').value=task?.due??'';
  $('#modalBackdrop').classList.add('open');setTimeout(()=>$('#taskTitle').focus(),50);
}
function closeModal(){$('#modalBackdrop').classList.remove('open');editingId=null;}
$('#openAdd').addEventListener('click',()=>openModal());$('#emptyAdd').addEventListener('click',()=>openModal());$('#closeModal').addEventListener('click',closeModal);$('#cancelModal').addEventListener('click',closeModal);
$('#modalBackdrop').addEventListener('click',e=>{if(e.target===$('#modalBackdrop'))closeModal();});
$('#taskForm').addEventListener('submit',e=>{
  e.preventDefault();const title=$('#taskTitle').value.trim();if(title.length<2){$('#taskTitle').setCustomValidity('Please enter at least 2 characters.');$('#taskTitle').reportValidity();return;}$('#taskTitle').setCustomValidity('');
  const data={title,description:$('#taskDescription').value.trim(),category:$('#taskCategory').value,priority:$('#taskPriority').value,due:$('#taskDue').value};
  if(editingId){tasks=tasks.map(t=>t.id===editingId?{...t,...data}:t);showToast('Task updated successfully');}else{tasks.unshift({id:crypto.randomUUID(),...data,completed:false,created:Date.now()});showToast('New task added');}
  persist();closeModal();render();
});
$('#taskList').addEventListener('click',e=>{
  const row=e.target.closest('.task-row');if(!row)return;const id=row.dataset.id,task=tasks.find(t=>t.id===id);
  if(e.target.matches('.task-check')){task.completed=e.target.checked;persist();render();showToast(task.completed?'Task completed — great work!':'Task moved to pending');}
  if(e.target.closest('.edit-task'))openModal(task);
  if(e.target.closest('.delete-task')){tasks=tasks.filter(t=>t.id!==id);persist();render();showToast('Task deleted');}
});
document.querySelectorAll('.side-link').forEach(btn=>btn.addEventListener('click',()=>{currentView=btn.dataset.filter;render();}));
$('#categoryList').addEventListener('click',e=>{const btn=e.target.closest('[data-category]');if(btn){currentView=`cat:${btn.dataset.category}`;render();}});
$('#addCategory').addEventListener('click',()=>{const name=prompt('Enter a category name:');if(!name)return;const clean=name.trim();if(clean.length<2)return showToast('Category name is too short');if(categories.some(c=>c.toLowerCase()===clean.toLowerCase()))return showToast('Category already exists');categories.push(clean.slice(0,22));persist();render();showToast('Category added');});
['searchInput','statusFilter','priorityFilter'].forEach(id=>$(`#${id}`).addEventListener(id==='searchInput'?'input':'change',render));
$('#clearCompleted').addEventListener('click',()=>{const count=tasks.filter(t=>t.completed).length;if(!count)return showToast('No completed tasks to clear');if(confirm(`Delete ${count} completed task(s)?`)){tasks=tasks.filter(t=>!t.completed);persist();render();showToast('Completed tasks cleared');}});
$('#themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('momentum_dark',String(document.body.classList.contains('dark')));});
if(localStorage.getItem('momentum_dark')==='true')document.body.classList.add('dark');
$('#todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#searchInput').focus();}});
render();
