(function(){
'use strict';
var API ='https://kyawminkhant976-github-io.onrender.com/api';
function token(){return sessionStorage.getItem('dd_api_token')||localStorage.getItem('dd_api_token')||'';}
function request(path,options){options=options||{};var headers=Object.assign({'Authorization':'Bearer '+token()},options.headers||{});if(options.body)headers['Content-Type']='application/json';return fetch(API+path,Object.assign({},options,{headers:headers})).then(async function(r){var d={};try{d=await r.json();}catch(e){}if(!r.ok)throw new Error(d.message||'Request failed');return d;});}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function money(v,currency){var n=Number(v)||0;return currency==='MMK'?'Ks '+Math.round(n).toLocaleString('en-US'):'Legacy USD $'+n.toFixed(2);}
function message(t,type){var el=document.getElementById('adminMessage');el.className='alert alert-'+(type||'info');el.textContent=t;}
var allOrders=[];
async function loadOrders(){
  var data=await request('/orders/admin/orders');allOrders=data.orders||[];
  document.getElementById('statTotal').textContent=allOrders.length;
  document.getElementById('statReview').textContent=allOrders.filter(o=>o.paymentStatus==='submitted').length;
  document.getElementById('statPaid').textContent=allOrders.filter(o=>o.paymentStatus==='paid').length;
  document.getElementById('statDelivery').textContent=allOrders.filter(o=>['shipped','delivered'].includes(o.status)).length;
  render();
}
function render(){
  var q=document.getElementById('orderSearch').value.trim().toLowerCase();
  var rows=allOrders.filter(o=>!q||String(o.orderNumber).toLowerCase().includes(q)||String(o.customer.email).toLowerCase().includes(q));
  var host=document.getElementById('ordersList');
  if(!rows.length){host.innerHTML='<div class="alert alert-secondary">No matching orders.</div>';return;}
  host.innerHTML=rows.map(o=>{
    var proof=o.paymentProof&&o.paymentProof.fileName;
    return `<article class="admin-order">
      <div class="d-flex flex-wrap justify-content-between gap-2"><div><h2 class="h5 mb-1">${esc(o.orderNumber)}</h2><div class="small text-muted">${new Date(o.createdAt).toLocaleString()}</div></div><div><span class="status-pill">${esc(o.paymentStatus)}</span> <span class="status-pill">${esc(o.status)}</span></div></div>
      <hr><div class="row g-3"><div class="col-md-6"><strong>${esc(o.customer.firstName)} ${esc(o.customer.lastName)}</strong><div>${esc(o.customer.email)}</div><div>${esc(o.customer.phone||'')}</div><div class="small text-muted">${esc(o.customer.address)}, ${esc(o.customer.city)}, ${esc(o.customer.state)} ${esc(o.customer.zip)}</div></div>
      <div class="col-md-6"><div><strong>Total: ${money(o.total,o.currency)}</strong></div><div class="small text-muted">Payment: KBZPay · ${esc(o.paymentStatus)}</div><div class="small text-muted">${(o.items||[]).map(i=>esc(i.name)+' × '+i.quantity+' ('+money(i.unitPrice,o.currency)+')').join('<br>')}</div></div></div>
      <div class="mt-3">${proof?`<button class="btn btn-outline-dark btn-sm view-proof" data-id="${esc(o._id)}">View payment screenshot</button><span class="small text-muted ms-2">${esc(o.paymentProof.fileName)}</span>`:'<span class="text-muted small">No payment screenshot uploaded yet.</span>'}</div>
      <div class="proof-area mt-3" id="proof-${esc(o._id)}"></div>
      <div class="d-flex flex-wrap gap-2 mt-3">
        <button class="btn btn-success btn-sm update-order" data-id="${esc(o._id)}" data-payment="paid">Confirm payment</button>
        <button class="btn btn-outline-danger btn-sm update-order" data-id="${esc(o._id)}" data-payment="rejected">Reject proof</button>
        <select class="form-select form-select-sm status-select" style="max-width:190px" data-id="${esc(o._id)}">
          ${['pending_payment','processing','shipped','delivered','cancelled'].map(s=>`<option value="${s}" ${o.status===s?'selected':''}>${s.replace('_',' ')}</option>`).join('')}
        </select><button class="btn btn-outline-primary btn-sm save-status" data-id="${esc(o._id)}">Update status</button>
      </div></article>`;
  }).join('');
}
document.addEventListener('click',async function(e){
  var view=e.target.closest('.view-proof');
  if(view){var id=view.dataset.id,box=document.getElementById('proof-'+id);view.disabled=true;try{var r=await fetch(API+'/orders/admin/orders/'+id+'/payment-proof',{headers:{Authorization:'Bearer '+token()}});if(!r.ok)throw new Error('Could not load payment proof');var blob=await r.blob();var url=URL.createObjectURL(blob);box.innerHTML='<img class="proof-img" alt="Customer payment proof" src="'+url+'">';}catch(err){box.textContent=err.message;}finally{view.disabled=false;}return;}
  var update=e.target.closest('.update-order');
  if(update){update.disabled=true;try{await request('/orders/admin/orders/'+update.dataset.id,{method:'PATCH',body:JSON.stringify({paymentStatus:update.dataset.payment})});message('Payment status updated. Please verify payments in your KBZPay account before confirming.','success');await loadOrders();}catch(err){message(err.message,'danger');}finally{update.disabled=false;}return;}
  var save=e.target.closest('.save-status');
  if(save){var sel=document.querySelector('.status-select[data-id="'+save.dataset.id+'"]');save.disabled=true;try{await request('/orders/admin/orders/'+save.dataset.id,{method:'PATCH',body:JSON.stringify({status:sel.value})});await loadOrders();message('Order status updated.','success');}catch(err){message(err.message,'danger');}finally{save.disabled=false;}}
});
document.getElementById('refreshOrders').addEventListener('click',()=>loadOrders().catch(e=>message(e.message,'danger')));
document.getElementById('orderSearch').addEventListener('input',render);
document.getElementById('adminLogout').addEventListener('click',function(){['dd_api_token','dd_api_user','dd_api_remember'].forEach(k=>{localStorage.removeItem(k);sessionStorage.removeItem(k);});location.href='login.html';});
(async function init(){
  if(!token()){message('Please log in with your administrator account first.','warning');return;}
  try{var me=await request('/auth/me');if(!me.user||me.user.role!=='admin')throw new Error('This account does not have administrator permission. Promote your account role to admin in MongoDB Atlas.');document.getElementById('adminPanel').classList.remove('d-none');message('Signed in as administrator.','success');await loadOrders();}
  catch(e){message(e.message,'danger');}
})();
})();