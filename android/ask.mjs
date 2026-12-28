// node ask.mjs 'expression': runs it in the game on the phone and prints the answer
// (needs: adb forward tcp:9222 localabstract:chrome_devtools_remote)
const pages = await (await fetch('http://127.0.0.1:9222/json')).json();
const page = pages.find(p => p.url.endsWith('raceboard.web.app/') || p.url.includes('raceboard.web.app/#')) ?? pages[0];
const ws = new WebSocket(page.webSocketDebuggerUrl);
ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: process.argv[2], returnByValue: true, awaitPromise: true } }));
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id !== 1) return; console.log('ASK', JSON.stringify(d.result.result?.value ?? d.result)); process.exit(); };
setTimeout(() => { console.log('ASK no answer'); process.exit(); }, 15000);
