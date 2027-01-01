/* ساخت مغز زبانی و نسخه‌ی تک‌فایلی.
   npm i --no-save @mlc-ai/web-llm@0.2.89 esbuild
   node tools/build-ai.js            ← ai-llm.js
   node tools/build-ai.js out.html   ← علاوه بر آن، یک HTML کامل و تک‌فایلی */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
require('esbuild').buildSync({ entryPoints: [path.join(__dirname, 'llm-worker.js')], outfile: path.join(R, 'ai-llm.js'), bundle: true, minify: true, format: 'iife', platform: 'browser', target: 'es2022', external: ['url', 'module', 'perf_hooks', 'ws'], nodePaths: (process.env.NODE_PATH || '').split(':').filter(Boolean), legalComments: 'eof', logLevel: 'error' });
if (process.argv[2]) {
  const read = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/<\/script/gi, '<\\/script');
  let h = fs.readFileSync(path.join(R, 'ai.html'), 'utf8').replace(/<script src="(ai[\w-]*\.js)"><\/script>/g, (_, f) => '<script>' + read(f) + '</script>');
  h = h.replace('<!--LLM-->', () => '<script type="text/plain" id="llm64">' + fs.readFileSync(path.join(R, 'ai-llm.js')).toString('base64') + '</script>');
  fs.writeFileSync(process.argv[2], h); console.log(process.argv[2], h.length);
}
