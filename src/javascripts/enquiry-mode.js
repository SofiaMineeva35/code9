const page = location.pathname.split('/').pop()
const mode = page==='demo.html' ? '1' : page==='demo-retry.html' ? 'retry' : new URLSearchParams(location.search).get('demo')
export const demo = ['1','retry'].includes(mode) ? mode : ''
export const pageLink = page => demo ? page+'?demo='+demo : page

// Only an explicitly configured same-origin handler may receive form data.
// It must return JSON {received:true} after accepting the application.
const endpoint = document.querySelector('meta[name="enquiry-endpoint"]')?.content.trim()
export const available = !!(demo || endpoint)

export async function sendApplication(values, files, retry) {
  if (demo) {
    await new Promise(resolve => setTimeout(resolve,1500))
    if (demo==='retry' && !retry) throw new Error('demo')
    return
  }
  if (!endpoint) throw new Error('unconfigured')
  const url = new URL(endpoint,location.href)
  if (url.origin!==location.origin || url.protocol!=='https:') throw new Error('invalid endpoint')
  const body = new FormData()
  for (const [key,value] of Object.entries(values)) body.append(key,value.trim())
  files.forEach(file=>body.append('files',file))
  const controller = new AbortController()
  const timeout = setTimeout(()=>controller.abort(),15000)
  try {
    const response = await fetch(url,{method:'POST',body,signal:controller.signal,redirect:'error'})
    if (!response.ok || (await response.json()).received!==true) throw new Error('unconfirmed')
  } finally {
    clearTimeout(timeout)
  }
}
