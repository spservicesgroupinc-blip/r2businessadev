import {services, topics} from './content.js'

export function setupInquiry(){
  const form=document.querySelector('#inquiry')
  const buttonLabel=form.querySelector('button span')
  const status=form.querySelector('[role=status]')
  const interest=form.querySelector('#interest')
  const endpoint=__CONTACT_URL__
  const choices=new Set(['Free consultation',...services.map(s=>s.topic),...topics.map(t=>t.service),'Something else'])
  for(const name of choices)interest.add(new Option(name,name))

  let requestId='',sending=false
  function reset(){
    requestId=''
    status.textContent=''
  }
  form.addEventListener('input',e=>{
    e.target.setCustomValidity('')
    reset()
  })
  form.addEventListener('submit',async e=>{
    e.preventDefault()
    if(sending)return
    for(const name of ['name','message']){
      const field=form.elements.namedItem(name)
      if(!field.value.trim()){
        field.setCustomValidity('Please complete this field.')
        field.reportValidity()
        return
      }
    }
    if(!endpoint || !window.crypto?.randomUUID){
      status.textContent='This form is temporarily unavailable. Your message hasn’t been sent.'
      return
    }
    const {name,business,email,message,interest:topic}=Object.fromEntries(new FormData(form))
    sending=true
    buttonLabel.textContent='Submitting…'
    form.setAttribute('aria-busy','true')
    for(const field of form.elements)field.disabled=true
    status.textContent=''
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),30000)
    try{
      requestId ||= window.crypto.randomUUID()
      const response=await fetch(endpoint,{
        method:'POST',credentials:'omit',redirect:'follow',signal:controller.signal,
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({name:name.trim(),business:business.trim(),email:email.trim(),message:'Topic: '+topic+'\n\n'+message.trim(),requestId})
      })
      const result=await response.json()
      if(!response.ok||result.ok!==true||result.requestId!==requestId)throw Error('Unconfirmed inquiry')
      form.reset()
      requestId=''
      status.textContent='Inquiry received. We’ll reply by email.'
    }catch{
      status.textContent='We couldn’t confirm delivery. Please try again.'
    }finally{
      clearTimeout(timeout)
      sending=false
      for(const field of form.elements)field.disabled=false
      buttonLabel.textContent='Submit'
      form.removeAttribute('aria-busy')
    }
  })
  form.hidden=false
  return topic=>{
    if(!sending && choices.has(topic)){
      interest.value=topic
      reset()
    }
    if(location.hash!=='#contact')location.hash='contact'
    else document.querySelector('#contact').scrollIntoView()
    if(!sending)form.elements.namedItem('name').focus({preventScroll:true})
  }
}
