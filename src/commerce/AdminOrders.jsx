import { useEffect,useState } from 'react'

const button='ap-button'
const input='ap-field'
const money=n=>new Intl.NumberFormat('es-AR',{style:'currency',currency:'ARS'}).format(n/100)
const payment={reserved:'Reservado',pending:'Pago pendiente',paid:'Pagado',canceled:'Cancelado',review:'Requiere revisión'}
const delivery={unfulfilled:'Sin preparar',processing:'En preparación',fulfilled:'Entregado / despachado',canceled:'Cancelado'}
const returns={none:'Sin devolución',open:'Caso abierto',closed:'Caso cerrado (no confirma reintegro)'}
const inventory={held:'Reservado',consumed:'Descontado',released:'Liberado'}
async function request(query='',body,signal){
  const response=await fetch('/api/admin/orders'+query,{method:body?'PATCH':'GET',signal,credentials:'same-origin',redirect:'error',cache:'no-store',headers:{Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})})
  if(response.status===403)throw new Error('Acceso no autorizado.')
  if(response.status===409)throw new Error('El pedido cambió o la operación no está permitida. Actualizá el detalle.')
  if(!response.ok)throw new Error('Operación no disponible. Revisá la configuración o volvé a intentar.')
  return response.json()
}
function Detail({data,onChange,onReload}){
  const {order,items,events}=data
  const [providerId,setProviderId]=useState('')
  const [carrier,setCarrier]=useState(order.carrier||'')
  const [tracking,setTracking]=useState(order.tracking_code||'')
  const [note,setNote]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const paid=order.payment_state==='paid'&&order.inventory_state==='consumed'&&order.return_state==='none'&&!order.payment_signal
  async function act(action,extra={}){
    if(busy)return
    setBusy(true);setError('');setNotice('')
    try{
      const value=await request('',{id:order.id,action,...(['reconcile','recover_checkout'].includes(action)?{}:{revision:order.ops_revision}),...extra})
      if(value.order?.id!==order.id)throw new Error('Respuesta inválida.')
      onChange(value);setNotice(action==='reconcile'?'Consulta al proveedor realizada. Revisá el estado actual.':'Operación registrada.')
      setNote('')
    }catch(e){setError(e.message||'No se pudo completar.')}
    finally{setBusy(false)}
  }
  return <section className="border border-neutral-200 p-5 space-y-4">
    <h2 className="text-xl">Detalle del pedido</h2><p className="text-xs break-all">{order.id}</p>
    <p>Pago: {payment[order.payment_state]} · Inventario: {inventory[order.inventory_state]}</p>
    <p>Entrega: {delivery[order.fulfillment_state]} · {order.fulfillment_method==='pickup'?'Retiro':'Envío'}</p>
    <p>Devolución: {returns[order.return_state]}</p>
    <p className="font-medium">Total: {money(order.total_minor)} (envío: {money(order.shipping_minor)})</p>
    <ul className="space-y-2">{items.map(i=><li key={i.sku}>{i.quantity} × {i.title} — {money(i.quantity*i.unit_price_minor)}</li>)}</ul>
    <details><summary className="cursor-pointer text-sm">Datos de entrega (privados)</summary><pre className="whitespace-pre-wrap break-all text-sm">{order.fulfillment_snapshot}</pre></details>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} disabled={busy} onClick={onReload}>Actualizar detalle</button>
      {order.provider_order_id&&<button type="button" className={button} disabled={busy} onClick={()=>act('reconcile')}>Consultar Mercado Pago</button>}
      {paid&&order.fulfillment_state==='unfulfilled'&&<button type="button" className={button} disabled={busy} onClick={()=>act('prepare')}>Preparar pedido</button>}
      {paid&&order.fulfillment_state==='processing'&&(order.fulfillment_method==='pickup'||(order.carrier&&order.tracking_code))&&<button type="button" className={button} disabled={busy} onClick={()=>{if(window.confirm('¿Confirmás el despacho o retiro?'))act('fulfill')}}>Confirmar despacho / retiro</button>}
    </div>
    {order.checkout_started_at && !order.provider_order_id && <form className="space-y-2" onSubmit={e=>{e.preventDefault();act('recover_checkout',{provider_order_id:providerId.trim()})}}>
      <label className="block text-sm">ID de la orden verificada en Mercado Pago<input className={input} value={providerId} maxLength={83} required onChange={e=>setProviderId(e.target.value)}/></label>
      <button className={button} disabled={busy}>Vincular y conciliar</button>
    </form>}
    {!!order.payment_signal&&<p role="status" className="text-sm">Notificación de pago pendiente de conciliación.</p>}
    {paid&&order.fulfillment_method==='delivery'&&['processing','fulfilled'].includes(order.fulfillment_state)&&<form className="space-y-2" onSubmit={e=>{e.preventDefault();act('tracking',{carrier,tracking_code:tracking})}}>
      <label className="block text-sm">Transportista<input className={input} value={carrier} maxLength={80} required onChange={e=>setCarrier(e.target.value)}/></label>
      <label className="block text-sm">Código de seguimiento<input className={input} value={tracking} maxLength={120} required onChange={e=>setTracking(e.target.value)}/></label>
      <button className={button} disabled={busy}>Guardar seguimiento</button>
    </form>}
    {order.return_note&&<p className="text-sm break-words">Última nota de devolución: {order.return_note}</p>}
    {((order.return_state==='none'&&order.inventory_state==='consumed')||order.return_state==='open')&&<form className="space-y-2" onSubmit={e=>{e.preventDefault();const closing=order.return_state==='open';if(!closing||window.confirm('¿Cerrar el caso administrativo? Esto no confirma ni ejecuta un reembolso.'))act(closing?'close_return':'open_return',{note})}}>
      <label className="block text-sm">Nota de devolución (sin datos personales)<textarea className={input} value={note} maxLength={500} required onChange={e=>setNote(e.target.value)}/></label>
      <button className={button} disabled={busy||!note.trim()}>{order.return_state==='open'?'Cerrar caso':'Registrar devolución'}</button>
      <p className="text-xs text-neutral-600">El reintegro se gestiona y verifica por separado en Mercado Pago. No repone stock automáticamente.</p>
    </form>}
    {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
    {notice&&<p role="status" className="text-sm">{notice}</p>}
    <details><summary className="cursor-pointer">Historial de estados</summary><ul className="text-sm space-y-2 mt-2">{events.map(e=><li key={e.seq}>{e.created_at} UTC · {e.kind==='payment'?'Pago':'Operación'} · {payment[e.payment_state]} · {delivery[e.fulfillment_state]} · {returns[e.return_state]}</li>)}</ul>{!events.length&&<p className="text-sm">Todavía no hay cambios registrados.</p>}</details>
  </section>
}
export default function AdminOrders(){
  const [filter,setFilter]=useState('')
  const [offset,setOffset]=useState(0)
  const [reload,setReload]=useState(0)
  const [list,setList]=useState(null)
  const [error,setError]=useState('')
  const [selected,setSelected]=useState(null)
  const [detail,setDetail]=useState(null)
  const [detailError,setDetailError]=useState('')
  const [detailVersion,setDetailVersion]=useState(0)
  useEffect(()=>{
    const controller=new AbortController()
    setList(null);setError('')
    request('?payment='+encodeURIComponent(filter)+'&offset='+offset,undefined,controller.signal).then(v=>{if(!controller.signal.aborted)setList(v)}).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
    return()=>controller.abort()
  },[filter,offset,reload])
  useEffect(()=>{
    const controller=new AbortController()
    setDetail(null);setDetailError('')
    if(selected)request('?id='+encodeURIComponent(selected),undefined,controller.signal).then(v=>{if(!controller.signal.aborted)setDetail(v)}).catch(e=>{if(!controller.signal.aborted)setDetailError(e.message)})
    return()=>controller.abort()
  },[selected,detailVersion])
  return <main className="mx-auto max-w-5xl px-6 py-10 text-black space-y-6">
    <header className="flex flex-wrap gap-4 items-center justify-between"><div><p className="text-xs uppercase tracking-widest">ALTAPINT.AR / Administración</p><h1 className="text-3xl mt-2">Pedidos</h1></div><nav className="flex gap-4 text-sm"><a className="underline" href="/admin">Catálogo</a><a className="underline" href="/">Tienda</a></nav></header>
    <div className="flex flex-wrap items-center gap-3"><label className="text-sm">Estado de pago <select className="border px-2 py-2" value={filter} onChange={e=>{setFilter(e.target.value);setOffset(0)}}><option value="">Todos</option>{Object.entries(payment).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><button className={button} onClick={()=>setReload(v=>v+1)}>Actualizar pedidos</button></div>
    {error&&<p role="alert">{error}</p>}
    {!list&&!error&&<p role="status">Cargando pedidos…</p>}
    {list?.orders?.length===0&&<p>No hay pedidos registrados para este filtro.</p>}
    {list?.orders?.map(o=><button key={o.id} type="button" aria-pressed={selected===o.id} className="w-full border border-neutral-300 p-3 text-left hover:border-black" onClick={()=>setSelected(o.id)}><span className="block text-xs">{o.created_at} UTC · {o.id.slice(0,8)}</span><span className="block font-medium">{money(o.total_minor)} · {payment[o.payment_state]} · {delivery[o.fulfillment_state]}</span><span className="text-xs">{returns[o.return_state]}{o.payment_signal?' · Conciliación pendiente':''}</span></button>)}
    {list&&<div className="flex gap-3"><button className={button} disabled={offset===0} onClick={()=>setOffset(v=>Math.max(0,v-30))}>Anterior</button><button className={button} disabled={list.next_offset===null} onClick={()=>setOffset(list.next_offset)}>Siguiente</button></div>}
    {selected&&detailError&&<p role="alert">{detailError}</p>}
    {selected&&!detail&&!detailError&&<p role="status">Cargando detalle…</p>}
    {detail?.order&&<Detail key={detail.order.id+':'+detailVersion} data={detail} onChange={v=>{setDetail(v);setReload(n=>n+1)}} onReload={()=>setDetailVersion(n=>n+1)}/>}
  </main>
}
