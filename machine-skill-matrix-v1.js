/* Editable Section and work type Skill Matrix catalogs. */
(() => {
 'use strict';
 const builtInTypes={
  stamping_single:{section:'Stamping Section',label:'Stamping — Single Tooling',topics:['Single Tooling Setup','Die Alignment','Material Loading and Positioning','Press Parameter Check','First Piece Inspection','Single Tooling Defect Criteria','Abnormality Response']},
  stamping_progressive:{section:'Stamping Section',label:'Stamping — Progressive Tooling',topics:['Progressive Die Setup','Coil Feed and Pitch Check','Station Sequence Check','Scrap Discharge Check','Die Protection and Interlock Check','First Piece Inspection','Progressive Tooling Defect Criteria','Abnormality Response']},
  welding_co2:{section:'Welding Section',label:'CO₂ Welding',topics:['Wire and Gas Setup','Torch and Nozzle Condition','Welding Parameter Check','Torch Travel and Weld Bead','Weld Appearance and Defect Criteria','Abnormality Response']},
  welding_spot:{section:'Welding Section',label:'Spot Welding',topics:['Electrode Condition and Alignment','Current, Time and Pressure Check','Jig Positioning and Clamping','Weld Sequence Check','Weld Strength Verification','Weld Defect Criteria','Abnormality Response']},
  welding_projection:{section:'Welding Section',label:'Projection Welding',topics:['Projection Position and Condition','Electrode Alignment','Current, Time and Pressure Check','Workpiece Positioning','Projection Weld Verification','Weld Defect Criteria','Abnormality Response']},
  sorting_auto_parts:{section:'Sorting Section',label:'Auto Parts',topics:['อ่าน Drawing และ Q-Point งาน Auto Parts','เทียบตัวอย่าง OK / NG ตามเกณฑ์ลูกค้า','ตรวจรอยขีด รอยบุบ ครีบ รอยแตก และสนิม','ตรวจมิติด้วยเกจตาม WI','คัดแยก NG และสอบย้อนกลับ Lot','บรรจุและติดฉลากป้องกันชิ้นงานปะปน']},
  sorting_electronics:{section:'Sorting Section',label:'Electronics',topics:['การป้องกัน ESD และการจับชิ้นงาน','ตรวจขั้ว ทิศทาง และรหัสชิ้นส่วน','ตรวจขา Connector งอ ขาด หรือเสียหาย','ตรวจรอยบัดกรีและสิ่งปนเปื้อนตามเกณฑ์','ตรวจด้วยกล้องหรือแสงตาม WI','แยกงาน NG และใช้บรรจุภัณฑ์กันไฟฟ้าสถิตตาม WI']}
 };

 const catalogPath = 'ppms/skillMatrixCatalogV2';
 const cacheKey = 'ppms_skill_matrix_catalog_v2';
 const legacyCacheKey = 'ppms_machine_skill_topics_cache';
 const api = window.PPMSSkillCatalog ||= {};
 const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const readCache = key => { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } };
 let config = readCache(cacheKey);
 let legacyTopics = readCache(legacyCacheKey);
 const sectionName = section => window.PPMSOrganizationScope?.combinedSection(section) || section;
 const sectionKey = section => encodeURIComponent(sectionName(section)).replace(/\./g,'%2E');
 const uuid = prefix => prefix + crypto.randomUUID().replace(/-/g,'');
 const db = () => {
  if (!window.firebase || !window.PPMS_FIREBASE_CONFIG) throw Error('ยังไม่เชื่อมต่อ Firebase');
  if (!firebase.apps.length) firebase.initializeApp(window.PPMS_FIREBASE_CONFIG);
  return firebase.database();
 };
 function matrixContext() {
  const matrixSection = document.getElementById('matrixSection');
  const section = (matrixSection || document.getElementById('examPlanSection'))?.value;
  if (!section || !isEditor()) return null;
  const defaultSkills = window.PPMSSkillCatalog?.forSection?.(section) || [];
  if (!matrixSection) return {section, defaultSkills, people:[], catalogOnly:true};
  const matrixPeople = new Set((window.PPMS_RUNTIME?.matrixWorkTypePeople?.()||[]).map(person=>String(person.id)));
  const ids = new Set([...document.querySelectorAll('.skill-matrix-table .emp-col[data-skill-edit]')].map(cell=>cell.dataset.skillEdit));
  const runtime = window.PPMS_RUNTIME?.monthReportContext?.();
  if (!runtime?.isAdmin) return null;
  const sorting = document.getElementById('matrixSortingGroup');
  return {
   section,sortingGroup:sorting?.selectedOptions[0]?.textContent||'',
   defaultSkills,
   people:(runtime.employees||[]).filter(person=>ids.has(String(person.id)) || (document.querySelector('#matrixMachineType')?.value && matrixPeople.has(String(person.id))))
  };
 }
 const isEditor = () => sessionStorage.getItem('ppms_admin') === '1' && window.PPMSAccess?.permission?.() === 'edit';
 function acceptConfig(value) {
  const next = value || {};
  config = next;
  try { localStorage.setItem(cacheKey, JSON.stringify(config)); } catch {}
  syncTrainingPicker();
  window.dispatchEvent(new Event('ppms-work-type-catalog-changed'));
 }
 function topicRows(rows) {
  return Array.isArray(rows) ? rows.filter(row => row && typeof row.id === 'string' && typeof row.label === 'string') : [];
 }
 function configuredSection(section) {
  const rows = topicRows(config.sections?.[sectionKey(section)]);
  return rows.length ? rows : null;
 }
 function typesFor(section) {
  const name = sectionName(section);
  const hidden = config.disabledTypes && typeof config.disabledTypes === 'object' ? config.disabledTypes : {};
  return Object.entries({...builtInTypes, ...config.types}).filter(([id, type]) => type && !hidden[id] && sectionName(type.section) === name);
 }
 const selectionKey = section => 'ppms_work_type::' + sectionName(section);
 function selectedType(section) {
  const stored = sessionStorage.getItem(selectionKey(section)) ?? sessionStorage.getItem('ppms_training_machine_type') ?? '';
  return typesFor(section).some(([id]) => id === stored) ? stored : '';
 }
 function selectType(section,id) {
  sessionStorage.setItem(selectionKey(section), id);
  sessionStorage.removeItem('ppms_training_machine_type');
  for (const key of ['matrixSec','examPlanSection','examCheckSection']) sessionStorage.setItem(key, sectionName(section));
 }
 function typeTopics(id) {
  const saved = topicRows(config.types?.[id]?.topics);
  if (saved.length) return saved;
  const type = builtInTypes[id];
  if (!type) return [];
  const legacy = legacyTopics[id] || readCache(legacyCacheKey)[id];
  const labels = Array.isArray(legacy) && legacy.length ? legacy : type.topics;
  const used = new Set();
  return labels.map((label,index) => {
   let key = String(label).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
   if (!key || used.has(key)) key = 'original_' + index;
   used.add(key);
   return {id:key,label:String(label)};
  });
 }
 const catalogMethods = {
  sectionTopics:configuredSection,
  sectionLabel:(section,id)=>configuredSection(section)?.find(topic=>topic.id===id)?.label,
  machineTypesForSection:section=>typesFor(section).map(([id,type])=>({id,label:type.label})),
  forMachineType:id=>typeTopics(id).map(topic=>topic.label),
  machineTopicRows:typeTopics,
  selectedType,selectType,
  machineTypeLabel:(section,id)=>typesFor(section).find(([key])=>key===id)?.[1].label||id,
  employeeHasType:(employee,id)=>Array.isArray(employee?.skillMachineTypes)&&employee.skillMachineTypes.includes(id)
 };
 Object.assign(api,catalogMethods);
 function updateCatalog(path,value) {
  if (!isEditor()) throw Error('บัญชีนี้ไม่มีสิทธิ์แก้ไข Skill Matrix');
  window.PPMSAccess?.assertWrite();
  return db().ref(catalogPath+'/'+path).set(value);
 }
 async function updateEmployees(edits, section) {
  if (!isEditor()) throw Error('บัญชีนี้ไม่มีสิทธิ์บันทึกผลประเมิน');
  window.PPMSAccess?.assertWrite();
  const ref = db().ref('ppms/employees');
  await ref.once('value');
  const result = await ref.transaction(raw => {
   if (!raw || typeof raw !== 'object') return;
   const entries = Object.values(raw).filter(employee => employee && typeof employee === 'object');
   const people = new Map(entries.map(employee => [String(employee.id),employee]));
   const targets = [...edits].map(([id,change]) => [people.get(id), change]);
   if (targets.some(([employee]) => !employee || sectionName(employee.section) !== sectionName(section))) return;
   for (const [employee,change] of targets) change(employee,true);
   return raw;
  });
  if (!result.committed) throw Error('รายชื่อหรือแผนกเปลี่ยน กรุณาเปิดตารางใหม่');
 }
 function syncTrainingPicker() {
  const section = document.getElementById('examPlanSection')?.value;
  const picker = document.querySelector('#examPlanDetailsV592 [data-plan-machine-type]');
  if (!section || !picker) return;
  const types = typesFor(section);
  const existing = Array.from(picker.options).slice(1);
  if (existing.length === types.length && types.every(([id],index)=>id===existing[index].value)) return;
  const current = picker.value;
  // Keep the existing combined option and change handler supplied by the plan page.
  picker.options.length = 1;
  for (const [id,type] of types) {
   const option = document.createElement('option');
   option.value = id;
   option.textContent = type.label;
   picker.add(option);
  }
  picker.value = types.some(([id])=>id===current) ? current : '';
 }
 function mount() {
  const currentCatalog = window.PPMSSkillCatalog ||= {};
  if(currentCatalog.machineTypesForSection !== catalogMethods.machineTypesForSection)Object.assign(currentCatalog,catalogMethods);
  syncTrainingPicker();
  const filter = document.querySelector('.matrix-filter, .exam-plan-controls');
  if (!filter || !isEditor() || filter.querySelector('[data-skill-catalog-actions]')) return;
  const actions = document.createElement('div');
  actions.dataset.skillCatalogActions = '';
  actions.className = 'actions';
  for (const [mode,label] of [['section','แก้ไขหัวข้อ Skill Matrix แผนก'],['type','Skill Matrix แยกตามประเภทงาน']]) {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'secondary';
   button.textContent = label;
   button.onclick = () => void open(mode);
   actions.append(button);
  }
  filter.append(actions);
 }
 function topicMarkup(topic) {
  return '<div class="msm-topic" data-topic-id="'+esc(topic.id)+'"><input aria-label="ชื่อหัวข้อทักษะ" maxlength="140" value="'+esc(topic.label)+'"><button class="secondary" type="button" data-remove-topic>เอาหัวข้อออก</button></div>';
 }
 function takeTopics(dialog) {
  const topics = [...dialog.querySelectorAll('[data-topic-id]')].map(row => ({
   id:row.dataset.topicId, label:row.querySelector('input').value.trim()
  }));
  if (!topics.length || topics.some(topic => !topic.label)) throw Error('กรุณากรอกชื่อหัวข้อให้ครบอย่างน้อย 1 หัวข้อ');
  if (new Set(topics.map(topic => topic.label.normalize('NFKC').toLowerCase())).size !== topics.length) throw Error('ชื่อหัวข้อต้องไม่ซ้ำกัน');
  return topics;
 }
 async function open(mode) {
  if (document.getElementById('machineSkillMatrixOverlay')) return;
  const context = matrixContext();
  if (!context) return;
  const section = sectionName(context.section);
  let people = context.people;
  const dialog = document.createElement('dialog');
  dialog.id = 'machineSkillMatrixOverlay';
  dialog.setAttribute('data-i18n-ignore','');
  dialog.setAttribute('aria-label', mode==='section'?'แก้ไขหัวข้อ Skill Matrix แผนก':'Skill Matrix แยกตามประเภทงาน');
  dialog.style.cssText='width:min(1180px,96vw);max-width:96vw;max-height:92vh;padding:18px;border:1px solid #cad7e5;border-radius:12px;background:#fff;color:#152536';
  dialog.innerHTML='<style>.msm-top,.msm-actions,.msm-topic{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.msm-top{justify-content:space-between}.msm-topic{margin:6px 0}.msm-topic input{flex:1;min-width:180px}.msm-list{max-height:48vh;overflow:auto}.msm-list th,.msm-list td{padding:6px;white-space:nowrap}.msm-list thead th{position:sticky;top:0;background:#edf4fb}.msm-list tr[hidden]{display:none}</style><div class="msm-top"><h2>'+esc(dialog.getAttribute('aria-label'))+'</h2><button type="button" class="secondary" data-close>ปิด</button></div><p>'+esc([section,context.sortingGroup].filter(Boolean).join(' · '))+'</p><p data-status role="status">กำลังโหลดหัวข้อ Skill Matrix…</p><div data-editor></div>';
  document.body.append(dialog);
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
  const status = dialog.querySelector('[data-status]');
  const editor = dialog.querySelector('[data-editor]');
  let selected = selectedType(section);
  let busy = false;
  function render(message='') {
   if (!dialog.open) return;
   status.textContent = message;
   const types = typesFor(section);
   if (mode==='type' && !types.some(([id]) => id===selected)) selected=types[0]?.[0] || '';
   const type = types.find(([id]) => id===selected)?.[1];
   const topics = mode==='section' ? configuredSection(section) || context.defaultSkills.map(id=>({id,label:id})) : typeTopics(selected);
   const typePicker = mode==='type' ? '<div class="msm-actions"><label>ประเภทงาน <select data-type '+(!types.length?'disabled':'')+'>'+types.map(([id,item])=>'<option value="'+esc(id)+'" '+(id===selected?'selected':'')+'>'+esc(item.label)+'</option>').join('')+'</select></label><button type="button" class="secondary" data-delete-type '+(!type?'disabled':'')+'>ลบประเภทงานที่เลือก</button><form class="msm-actions" data-add-type><label>ชื่อประเภทงานใหม่ <input name="label" required maxlength="80" placeholder="เช่น ประเภทเครื่องหรือกลุ่มสินค้า"></label><button type="submit">เพิ่มประเภทงาน</button></form></div>' : '';
   const topicEditor = mode==='section'||type ? '<h3>หัวข้อทักษะ'+(type?' · '+esc(type.label):'รวมแผนก')+'</h3><div data-topics>'+topics.map(topicMarkup).join('')+'</div><div class="msm-actions"><button type="button" class="secondary" data-add-topic>เพิ่มหัวข้อ</button><button type="button" data-save-topics>บันทึกหัวข้อ</button></div>' : '<p>เพิ่มประเภทงานเพื่อกำหนดหัวข้อและประเมินทักษะ</p>';
   editor.innerHTML = typePicker+topicEditor+(!context.catalogOnly&&(mode==='section'||type)?peopleMarkup(people,topics,mode==='section'?null:selected):'');
   const picker = editor.querySelector('[data-type]');
   if (picker) picker.onchange=()=>{selected=picker.value;selectType(section,selected);window.dispatchEvent(new Event('ppms-work-type-changed'));render();};
   const deleteType = editor.querySelector('[data-delete-type]');
   if (deleteType) deleteType.onclick=()=>{
    const item=types.find(([id])=>id===selected);
    if(!item)return;
    const [id,type]=item;
    if(!confirm('ลบประเภทงาน “'+type.label+'” ออกจากรายการของ '+section+' หรือไม่?\n\nข้อมูลระดับ Skill และประวัติข้อสอบเดิมของพนักงานจะยังเก็บไว้ แต่จะไม่แสดงประเภทงานนี้ในตัวเลือก'))return;
    void run(async()=>{
     const next={...config};
     if(Object.prototype.hasOwnProperty.call(config.types||{},id)){
      await updateCatalog('types/'+id,null);
      next.types={...(config.types||{})};delete next.types[id];
     }else{
      const disabledTypes={...(config.disabledTypes||{}),[id]:true};
      await updateCatalog('disabledTypes/'+id,true);
      next.disabledTypes=disabledTypes;
     }
     acceptConfig(next);selected=typesFor(section)[0]?.[0]||'';selectType(section,selected);
     window.dispatchEvent(new Event('ppms-work-type-changed'));
     render('ลบประเภทงานแล้ว • ข้อมูลและประวัติเดิมยังเก็บไว้');
    });
   };
   const addType = editor.querySelector('[data-add-type]');
   if (addType) addType.onsubmit=event=>{
    event.preventDefault();
    const label=addType.elements.label.value.trim();
    if(!label || types.some(([,item])=>item.label.toLowerCase()===label.toLowerCase())){status.textContent='กรุณาระบุชื่อประเภทงานที่ยังไม่มี';return;}
    const id=uuid('type_');
    const starterTopics = configuredSection(section) || context.defaultSkills.map(skill=>({label:skill}));
    const topicNames = starterTopics.length ? starterTopics.map(topic=>topic.label) : ['มาตรฐานการปฏิบัติงาน'];
    const fresh={section,label,topics:topicNames.map(name=>({id:uuid('topic_'),label:name}))};
    void run(async()=>{
     await updateCatalog('types/'+id,fresh);
     acceptConfig({...config,types:{...config.types,[id]:fresh}});
     selected=id;selectType(section,id);window.dispatchEvent(new Event('ppms-work-type-changed'));
     render('เพิ่มประเภทงานแล้ว แก้หัวข้อให้ตรงกับงานจริงได้');
    });
   };
   editor.querySelector('[data-topics]')?.addEventListener('click',event=>event.target.closest('[data-remove-topic]')?.closest('[data-topic-id]')?.remove());
   const addTopic = editor.querySelector('[data-add-topic]');
   if (addTopic) addTopic.onclick=()=>{
    const rows=editor.querySelector('[data-topics]');
    if(rows.children.length>=40){status.textContent='เพิ่มได้สูงสุด 40 หัวข้อต่อตาราง';return;}
    rows.insertAdjacentHTML('beforeend',topicMarkup({id:uuid('topic_'),label:''}));
    rows.lastElementChild.querySelector('input').focus();
   };
   const saveTopics = editor.querySelector('[data-save-topics]');
   if (saveTopics) saveTopics.onclick=()=>void run(async()=>{
    const next=takeTopics(dialog);
    if(mode==='section'){
     const key=sectionKey(section);
     await updateCatalog('sections/'+key,next);
     acceptConfig({...config,sections:{...config.sections,[key]:next}});
    }else{
     const updated={section,label:type.label,topics:next};
     await updateCatalog('types/'+selected,updated);
     acceptConfig({...config,types:{...config.types,[selected]:updated}});
    }
    render('บันทึกหัวข้อแล้ว');
   });
   const search = editor.querySelector('[data-search]');
   if (search) search.oninput=()=>{
    const query=search.value.trim().toLowerCase();
    editor.querySelectorAll('[data-employee]').forEach(row=>{row.hidden=!row.dataset.searchValue.includes(query);});
   };
   const savePeople = editor.querySelector('[data-save-people]');
   if (savePeople) savePeople.onclick=()=>void run(async()=>{
    const edits=readEmployeeEdits(editor,mode==='section'?null:selected);
    if(!edits.size){status.textContent='ยังไม่มีรายการเปลี่ยนแปลง';return;}
    await updateEmployees(edits,section);
    people=people.map(person=>{const apply=edits.get(String(person.id));if(!apply)return person;const next={...person};apply(next);return next;});
    render(mode==='section'?'บันทึกระดับทักษะรวมแผนกแล้ว':'บันทึกการกำหนดประเภทงานและระดับทักษะแล้ว');
   });
  }
  async function run(action) {
   if (busy) return;
   busy=true;
   editor.inert=true;
   status.textContent='กำลังบันทึก…';
   try {await action();}
   catch(error){status.textContent=error.message||'บันทึกไม่สำเร็จ';}
   finally{busy=false;editor.inert=false;}
  }
  try {
   const [fresh, legacy]=await Promise.all([
    db().ref(catalogPath).once('value'),
    db().ref('ppms/machineSkillMatrixTopics').once('value').catch(()=>null)
   ]);
   if(legacy)legacyTopics=legacy.val()||{};
   acceptConfig(fresh.val());
   render();
  } catch(error) { status.textContent='โหลดหัวข้อไม่สำเร็จ · '+error.message; }
 }
 function peopleMarkup(people, topics, typeId) {
  const rows=people.map(employee=>{
   const assigned=Array.isArray(employee.skillMachineTypes)&&employee.skillMachineTypes.includes(typeId);
   const levels=(typeId?employee.machineSkillLevels?.[typeId]:employee.skillLevels)||{};
   return '<tr data-employee="'+esc(employee.id)+'" data-search-value="'+esc([employee.id,employee.thaiName,employee.name].join(' ').toLowerCase())+'">'+(typeId?'<td><input type="checkbox" aria-label="เข้าร่วมประเภทงาน '+esc(employee.id)+'" data-assigned="'+(assigned?'1':'0')+'" '+(assigned?'checked':'')+'></td>':'')+'<td>'+esc(employee.id)+'</td><td>'+esc(employee.thaiName||employee.name)+'</td>'+topics.map(({id,label})=>{
    const current=[1,2,3,4].includes(Number(levels[id]))?String(levels[id]):(!typeId&&!id.startsWith('topic_')?String(employee.currentSkillLevel||1):'');
    return '<td><select aria-label="'+esc(label+' '+employee.id)+'" data-level="'+esc(id)+'" data-previous="'+current+'">'+['',1,2,3,4].map(value=>'<option value="'+value+'" '+(String(value)===current?'selected':'')+'>'+(value||'–')+'</option>').join('')+'</select></td>';
   }).join('')+'</tr>';
  }).join('');
  return '<h3>ระดับทักษะพนักงาน</h3><div class="msm-actions"><label>ค้นหาพนักงาน <input type="search" data-search></label><button type="button" data-save-people>บันทึกพนักงานและระดับ</button></div><p>ระดับ 1–4 · ช่องว่างคือยังไม่ประเมิน</p><div class="msm-list"><table><thead><tr>'+(typeId?'<th>เข้าร่วม</th>':'')+'<th>รหัส</th><th>ชื่อ</th>'+topics.map(topic=>'<th>'+esc(topic.label)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+(people.length?'':'<p>ไม่มีพนักงานตามตัวกรองที่เลือก</p>');
 }
 function readEmployeeEdits(editor,typeId) {
  const edits = new Map();
  for(const row of editor.querySelectorAll('[data-employee]')){
   const checkbox=row.querySelector('[data-assigned]');
   const assigned=checkbox?.checked;
   const changedAssignment=!!checkbox&&assigned!==(checkbox.dataset.assigned==='1');
   const changes=[...row.querySelectorAll('[data-level]')].filter(field=>field.value!==field.dataset.previous).map(field=>[field.dataset.level,field.value]);
   if(!changedAssignment&&!changes.length)continue;
   edits.set(row.dataset.employee,(employee,encoded=false)=>{
    if(changedAssignment){
     const assignments=new Set(Array.isArray(employee.skillMachineTypes)?employee.skillMachineTypes:[]);
     if(assigned)assignments.add(typeId);else assignments.delete(typeId);
     employee.skillMachineTypes=[...assignments];
    }
    if(changes.length){
     const levels={...(typeId?employee.machineSkillLevels?.[typeId]:employee.skillLevels)};
     for(const [id,value] of changes){
      const key=encoded&&(id.startsWith('__ppmskey__')||/[.#$\/\[\]]/.test(id))?'__ppmskey__'+encodeURIComponent(id).replace(/\./g,'%2E'):id;
      if(value)levels[key]=Number(value);else delete levels[key];
     }
     if(typeId)employee.machineSkillLevels={...employee.machineSkillLevels,[typeId]:levels};
     else employee.skillLevels=levels;
    }
   });
  }
  return edits;
 }
 function boot() {
  const app=document.getElementById('app');
  if(app)new MutationObserver(records=>{
   if(records.some(record=>record.target===app||Array.from(record.addedNodes).some(node=>
    node.nodeType===1&&(node.matches('#examPlanDetailsV592, [data-plan-machine-type]')||
     node.querySelector('[data-plan-machine-type]'))
   )))mount();
  }).observe(app,{childList:true,subtree:true});
  mount();
  try { db().ref(catalogPath).on('value',snap=>acceptConfig(snap.val()),()=>{}); } catch {}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
