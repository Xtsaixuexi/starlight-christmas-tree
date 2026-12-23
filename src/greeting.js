let greetingData=unpacked.greetingData||{to:'亲爱的你',line:'愿你所想，皆有星光'};
const addressKey='noel:address:'+key;
try{let stored=JSON.parse(localStorage.getItem(addressKey));if(stored&&stored.to)greetingData=stored}catch{}
function inscription(){
 $('named').textContent=greetingData.to;
 $('dear').textContent=greetingData.line
}
inscription();
$('address').onclick=()=>{$('recipient').value=greetingData.to;$('blessing').value=greetingData.line;$('writeTo').showModal();$('recipient').select()};
$('noEdit').onclick=()=>$('writeTo').close();
$('postcard').onsubmit=e=>{
 e.preventDefault();
 greetingData={to:$('recipient').value.trim()||'亲爱的你',line:$('blessing').value.trim()||'愿你所想，皆有星光'};
 inscription();$('writeTo').close();
 try{localStorage.setItem(addressKey,JSON.stringify(greetingData))}catch{}
 toast('已写好，点右上角下载可带走整棵树。')
};
