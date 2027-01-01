/* مغز زبانی: مدل متن‌باز را با WebGPU روی دستگاه کاربر اجرا می‌کند. ورودی ساخت ai-llm.js */
import { MLCEngine, prebuiltAppConfig, hasModelInCache, deleteModelAllInfoInCache } from '@mlc-ai/web-llm';
let engine = null, current = '', gen = 0;
const cfg = idb => ({ ...prebuiltAppConfig, cacheBackend: idb ? 'indexeddb' : 'cache' });
self.onmessage = async ({ data: d }) => {
  const send = (type, x) => postMessage({ id: d.id, type, ...x });
  try {
    if (d.op === 'has') return send('done', { value: await hasModelInCache(d.model, cfg(d.idb)) });
    if (d.op === 'delete') { if (engine) await engine.unload(); engine = null; current = ''; await deleteModelAllInfoInCache(d.model, cfg(d.idb)); return send('done'); }
    if (d.op === 'load') {
      if (engine && current === d.model) return send('done');
      if (engine) await engine.unload(); current = '';
      engine = new MLCEngine({ appConfig: cfg(d.idb), initProgressCallback: p => send('progress', { value: p.progress, text: p.text }) });
      await engine.reload(d.model); current = d.model; return send('done');
    }
    if (d.op === 'stop') { gen++; if (engine) engine.interruptGenerate(); return; }
    if (d.op === 'chat') {
      const me = ++gen, body = { messages: d.messages, stream: true, temperature: .6, top_p: .9, max_tokens: d.max || 900 };
      let why = ''; for await (const c of await engine.chat.completions.create(body)) { const x = c.choices[0]; if (!x) continue; if (x.delta.content && me === gen) send('delta', { text: x.delta.content }); why = x.finish_reason || why; }
      return send('done', { value: why });
    }
  } catch (e) { if (d.op === 'load') { engine = null; current = ''; } send('error', { text: String((e && e.message) || e) }); }
};
