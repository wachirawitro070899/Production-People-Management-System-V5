// One-time cleanup of the Plant 2 directory only. Retain role metadata for recovery.
(()=>{
 'use strict';
 const division='Production Division',plant='โรง 2',key=division+'::'+plant,flag='plantTwoCleanup20261214';
 function clean(m,people,map){
  const names=m?.sectionMap?.[key];
  if(!m?.castingPlant2Dec2026||m[flag]||!Array.isArray(names)||!people.length)return false;
  const active=new Set();
  for(const e of people){
   if(!e||e.id==null)continue;
   const org=map[e.id]||{};
   if((org.division||e.organizationDivision||division)!==division)continue;
   if((org.plant||e.organizationPlant||m.plants[0])!==plant)continue;
   if(e.section)active.add(e.section);
   if(e.sortingGroup)active.add(e.sortingGroup);
  }
  if(!active.size)return false;
  const occupied=n=>[...active].some(a=>window.PPMSOrganizationScope.sameSection(a,n));
  const empty=names.filter(n=>!occupied(n)&&!cnc(n));
  m.sectionMap[key]=[...new Set([...names.filter(n=>occupied(n)||cnc(n)),...[...active].filter(a=>empty.some(n=>window.PPMSOrganizationScope.sectionGroupKey(n)===window.PPMSOrganizationScope.sectionGroupKey(a)))])];
  m.removedSections||={};
  m.removedSections[key]=[...new Set([...(m.removedSections[key]||[]),...empty])].filter(n=>!occupied(n));
  m[flag]={count:empty.length,when:Date.now()};
  m._updatedAt=Math.max(Date.now(),Number(m._updatedAt||0)+1);
  return true;
 }
 const origin=division+'::โรง 1',done='cncPlant2Verified1221';
 const cnc=name=>window.PPMSOrganizationScope.sectionGroupKey(name)==='cnc';
 function rosterForCnc(people,map,m){
  return people.filter(e=>{
   if(e.id==null||!cnc(e.section))return false;
   const x=window.PPMSOrganizationScope.employeeScope(e,m,map);
   return x.division===division&&['โรง 1',plant].includes(x.plant);
  });
 }
 function transfer(m,staff){
  if(m[done]||!m.sectionMap||!m.plants.includes(plant))return false;
  const from=m.sectionMap[origin]||[],to=m.sectionMap[key]||[];
  const name=staff[0]?.section||from.find(cnc)||to.find(cnc)||'CNC Section';
  m.sectionMap[origin]=from.filter(n=>!cnc(n));
  m.sectionMap[key]=[...to.filter(n=>!cnc(n)),name];
  m.removedSections||={};
  m.removedSections[origin]=[...new Set([...(m.removedSections[origin]||[]),...from.filter(cnc),name,'CNC Section','CNC'])];
  m.removedSections[key]=(m.removedSections[key]||[]).filter(n=>!cnc(n));
  const slots=m.sectionPositions||{};
  for(const k of Object.keys(slots)){
   if(!k.startsWith(origin+'::')||!cnc(k.slice(origin.length+2)))continue;
   const dest=key+'::'+name;
   slots[dest]=[...new Set([...(slots[dest]||[]),...slots[k]])];delete slots[k];
  }
  if(m.sectionLabels?.[origin]){
   const labels=m.sectionLabels[origin],label=labels.find(x=>cnc(x.section));
   m.sectionLabels[origin]=labels.filter(x=>!cnc(x.section));
   if(label&&!(m.sectionLabels[key]||[]).some(x=>cnc(x.section)))m.sectionLabels[key]=[...(m.sectionLabels[key]||[]),{...label,section:name}];
  }
  for(const v of Object.values(m.positionVacancies||{}))if(v?.division===division&&v.plant==='โรง 1'&&cnc(v.section))v.plant=plant;
  m[done]={count:staff.length,when:Date.now()};
  m._updatedAt=Math.max(Date.now(),Number(m._updatedAt||0)+1);
  return true;
 }
 async function run(){
  const db=window.firebase.database(),ref=db.ref('settings/organizationMaster');
  const master=(await ref.once('value')).val();
  if(master?.[flag]&&master[done])return true;
  if(!master?.plants?.includes(plant))return false;
  const [employees,org,deleted]=await Promise.all(['ppms/employees','employeeOrganization','ppms/deletedEmployeeIds'].map(path=>db.ref(path).once('value')));
  if(!employees.exists())return false;
  const gone=new Set(Object.values(deleted.val()||{}).map(String));
  const raw=employees.val(),rows=raw.employees||raw;
  const people=Object.entries(rows).filter(([,e])=>e&&typeof e==='object'&&e.section).map(([k,e])=>({...e,id:e.id||(!Array.isArray(rows)?k:null)})).filter(e=>e.id!=null&&!gone.has(String(e.id))&&e.employmentStatus!=='resigned');
  let map=org.val()||{};
  const staff=rosterForCnc(people,map,master);
  if(!master[done]){
   if(!staff.length||!master.sectionMap)return false;
   const ids=staff.filter(e=>map[e.id]?.plant!==plant).map(e=>String(e.id));
   if(ids.length){
    const saved=await db.ref('employeeOrganization').transaction(current=>{
     current||={};
     if(ids.some(id=>current[id]?.plant!==map[id]?.plant||current[id]?.division!==map[id]?.division))return;
     const next={...current};
     for(const id of ids)next[id]={...current[id],division,plant};
     return next;
    },undefined,false);
    if(!saved.committed)return false;
    map=saved.snapshot.val();
   }
   if(!staff.every(e=>map[e.id]?.plant===plant))return false;
   localStorage.setItem('ppms_employee_organization_v1',JSON.stringify(map));
  }
  const local=JSON.parse(localStorage.getItem('ppms_v3_employees')||'[]');
  if(Array.isArray(local))people.push(...local.filter(e=>e&&!gone.has(String(e.id))&&e.employmentStatus!=='resigned'));

  const result=await ref.transaction(current=>{
   if(!current||current._updatedAt!==master._updatedAt)return;
   const moved=transfer(current,staff);
   if(clean(current,people,map)||moved)return current;
  },undefined,false);
  if(result.committed){
   window.PPMSOrganizationManager.applyMaster(result.snapshot.val());
   window.dispatchEvent(new Event('ppms-employees-changed'));
   if(result.snapshot.val()?.[done]&&!master[done]){
    const note=document.createElement('div');
    note.style.cssText='position:fixed;right:18px;bottom:24px;z-index:99999;background:#075647;color:white;border-radius:10px;padding:14px';
    note.textContent='บันทึก CNC ใน Production โรง 2 แล้ว '+staff.length+' คน';
    document.body.append(note);setTimeout(()=>note.remove(),12000);
   }
  }
  return result.committed&&!!result.snapshot.val()?.[flag];
 }
 let busy=false,attempts=0;
 const timer=setInterval(async()=>{
  if(busy||sessionStorage.getItem('ppms_admin')!=='1'||!window.PPMSAccess?.canEdit()||!window.PPMSOrganizationManager?.applyMaster||window.PPMSOrganizationManager.pendingSections().length)return;
  busy=true;
  try{
   if(Object.values(JSON.parse(localStorage.getItem('ppms_v3_pending_employee_saves')||'{}')).some(job=>cnc(job?.data?.section)))return;
   if(await run()||++attempts>=12)clearInterval(timer);
  }catch(error){console.warn('Plant 2 directory',error);if(++attempts>=12)clearInterval(timer)}
  finally{busy=false}
 },5000);
})();