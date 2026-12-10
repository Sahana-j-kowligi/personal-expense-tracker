const money=value=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(value);
const form=document.querySelector("#transaction-form"),message=document.querySelector("#form-message"),list=document.querySelector("#transaction-list");
const monthFilter=document.querySelector("#month-filter");
let allTransactions=[];

document.querySelector("#today").textContent=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"}).format(new Date());
document.querySelector("#transaction-date").value=new Date().toISOString().slice(0,10);

function monthKey(dateString){return dateString.slice(0,7);}
function monthLabel(key){return new Intl.DateTimeFormat("en-IN",{month:"short",year:"2-digit"}).format(new Date(key+"-01T12:00:00"));}
function monthKeys(){
  const keys=[];
  const now=new Date();
  for(let offset=5;offset>=0;offset--){
    const d=new Date(now.getFullYear(),now.getMonth()-offset,1);
    keys.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"));
  }
  return keys;
}
function setMonthOptions(){
  const selected=monthFilter.value;
  const keys=[...new Set([...monthKeys(),...allTransactions.map(t=>monthKey(t.transaction_date))])].sort().reverse();
  monthFilter.innerHTML="";
  keys.forEach(key=>{
    const option=document.createElement("option");
    option.value=key;
    option.textContent=new Intl.DateTimeFormat("en-IN",{month:"long",year:"numeric"}).format(new Date(key+"-01T12:00:00"));
    monthFilter.append(option);
  });
  monthFilter.value=keys.includes(selected)?selected:monthKey(new Date().toISOString().slice(0,10));
}
async function loadTransactions(){
  try{
    const response=await fetch("/api/transactions");
    if(!response.ok)throw new Error();
    allTransactions=await response.json();
    setMonthOptions();
    render();
  }catch{
    list.textContent="Unable to load transactions. Please refresh.";
    list.className="transaction-list empty-state";
  }
}
function render(){
  const income=allTransactions.filter(t=>t.entry_type==="income").reduce((s,t)=>s+t.amount,0);
  const expenses=allTransactions.filter(t=>t.entry_type==="expense").reduce((s,t)=>s+t.amount,0);
  document.querySelector("#income").textContent=money(income);
  document.querySelector("#expenses").textContent=money(expenses);
  document.querySelector("#balance").textContent=money(income-expenses);
  const filter=document.querySelector("#filter").value;
  const visible=allTransactions.filter(t=>filter==="all"||t.entry_type===filter);
  if(!visible.length){
    list.innerHTML='<p class="empty-state">No transactions yet. Add your first entry!</p>';
  }else{
    list.innerHTML="";
    visible.forEach(t=>{
      const row=document.createElement("div");row.className="transaction";
      const main=document.createElement("div");main.className="transaction-main";
      const icon=document.createElement("span");icon.className="transaction-icon";icon.textContent=t.entry_type==="income"?"↗":"↘";
      const detail=document.createElement("div"),title=document.createElement("div"),meta=document.createElement("div");
      title.className="transaction-title";title.textContent=t.category;
      meta.className="transaction-meta";meta.textContent=[t.description,t.transaction_date].filter(Boolean).join(" · ");
      detail.append(title,meta);main.append(icon,detail);
      const right=document.createElement("div");right.className="transaction-right";
      const amount=document.createElement("div");amount.className="transaction-amount "+t.entry_type;
      amount.textContent=(t.entry_type==="income"?"+":"−")+money(t.amount);
      const remove=document.createElement("button");remove.className="delete-button";remove.textContent="Delete";
      remove.addEventListener("click",()=>deleteTransaction(t.id));
      right.append(amount,remove);row.append(main,right);list.append(row);
    });
  }
  renderInsights();
}
function renderInsights(){
  const selected=monthFilter.value;
  const monthly=allTransactions.filter(t=>monthKey(t.transaction_date)===selected);
  const income=monthly.filter(t=>t.entry_type==="income").reduce((s,t)=>s+t.amount,0);
  const expenses=monthly.filter(t=>t.entry_type==="expense").reduce((s,t)=>s+t.amount,0);
  document.querySelector("#month-income").textContent=money(income);
  document.querySelector("#month-expenses").textContent=money(expenses);
  document.querySelector("#month-net").textContent=money(income-expenses);
  renderMonthlyChart();
  renderCategoryChart(monthly);
}
function renderMonthlyChart(){
  const container=document.querySelector("#monthly-chart");container.innerHTML="";
  const keys=monthKeys();
  const values=keys.map(key=>{
    const items=allTransactions.filter(t=>monthKey(t.transaction_date)===key);
    return {key,income:items.filter(t=>t.entry_type==="income").reduce((s,t)=>s+t.amount,0),expense:items.filter(t=>t.entry_type==="expense").reduce((s,t)=>s+t.amount,0)};
  });
  const max=Math.max(1,...values.flatMap(v=>[v.income,v.expense]));
  values.forEach(v=>{
    const group=document.createElement("div");group.className="month-column";
    const bars=document.createElement("div");bars.className="month-bars";
    [["income",v.income],["expense",v.expense]].forEach(([type,amount])=>{
      const bar=document.createElement("div");bar.className="month-bar "+type;
      bar.style.height=Math.max(amount?3:0,(amount/max)*100)+"%";
      bar.title=(type==="income"?"Income: ":"Expenses: ")+money(amount);
      bars.append(bar);
    });
    const label=document.createElement("span");label.textContent=monthLabel(v.key);
    group.append(bars,label);container.append(group);
  });
}
function renderCategoryChart(monthly){
  const container=document.querySelector("#category-chart");container.innerHTML="";
  const totals={};
  monthly.filter(t=>t.entry_type==="expense").forEach(t=>{totals[t.category]=(totals[t.category]||0)+t.amount;});
  const categories=Object.entries(totals).sort((a,b)=>b[1]-a[1]);
  if(!categories.length){container.innerHTML='<p class="empty-state">No expenses recorded for this month.</p>';return;}
  const max=categories[0][1];
  categories.forEach(([category,amount])=>{
    const item=document.createElement("div");item.className="category-row";
    const header=document.createElement("div");header.className="category-header";
    const name=document.createElement("span");name.textContent=category;
    const value=document.createElement("strong");value.textContent=money(amount);
    header.append(name,value);
    const track=document.createElement("div");track.className="category-track";
    const fill=document.createElement("div");fill.className="category-fill";fill.style.width=(amount/max*100)+"%";
    track.append(fill);item.append(header,track);container.append(item);
  });
}
form.addEventListener("submit",async event=>{
  event.preventDefault();message.textContent="";
  const payload={entry_type:document.querySelector("#entry-type").value,category:document.querySelector("#category").value,amount:document.querySelector("#amount").value,transaction_date:document.querySelector("#transaction-date").value,description:document.querySelector("#description").value};
  try{
    const response=await fetch("/api/transactions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||"Could not save transaction.");
    form.reset();document.querySelector("#entry-type").value=payload.entry_type;
    document.querySelector("#transaction-date").value=new Date().toISOString().slice(0,10);
    message.textContent="Transaction added successfully.";await loadTransactions();
  }catch(error){message.textContent=error.message;}
});
async function deleteTransaction(id){
  if(!confirm("Delete this transaction?"))return;
  const response=await fetch("/api/transactions/"+id,{method:"DELETE"});
  if(response.ok)await loadTransactions();
}
document.querySelector("#filter").addEventListener("change",render);
monthFilter.addEventListener("change",renderInsights);
loadTransactions();
