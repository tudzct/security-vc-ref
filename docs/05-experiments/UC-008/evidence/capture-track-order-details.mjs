import { writeFile } from 'node:fs/promises';

const token = process.env.UC8_BROWSER_TOKEN;
const orderNumber = process.env.UC8_ORDER_NUMBER;
const billingEmail = process.env.UC8_BILLING_EMAIL;
const outputPath = process.env.UC8_SCREENSHOT_PATH;
if (!token || !orderNumber || !billingEmail || !outputPath) throw new Error('Missing capture input.');

const target = await fetch(`http://127.0.0.1:9223/json/new?${encodeURIComponent('http://localhost:8080/track-order')}`, { method: 'PUT' }).then((response) => response.json());
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (!message.id) return;
  const callback = pending.get(message.id);
  if (!callback) return;
  pending.delete(message.id);
  if (message.error) callback.reject(new Error(message.error.message));
  else callback.resolve(message.result);
});
function send(method, params = {}) {
  const id = nextId++;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1704, deviceScaleFactor: 1, mobile: false });
await send('Network.setCookie', { name: 'clicon_cart', value: token, url: 'http://localhost:8080', httpOnly: true, sameSite: 'Lax' });
await send('Page.navigate', { url: 'http://localhost:8080/track-order' });
await new Promise((resolve) => setTimeout(resolve, 1200));

const expression = `(() => {
  const inputs = [...document.querySelectorAll('input')];
  const order = inputs.find((input) => input.name === 'orderNumber' || input.placeholder === 'ID...');
  const email = inputs.find((input) => input.name === 'billingEmail' || input.type === 'email');
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  for (const [element, value] of [[order, ${JSON.stringify(orderNumber)}], [email, ${JSON.stringify(billingEmail)}]]) {
    if (!element) throw new Error('Tracking input not found.');
    setter.call(element, value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const button = [...document.querySelectorAll('button')].find((candidate) => candidate.textContent.includes('TRACK ORDER'));
  if (!button) throw new Error('Track Order button not found.');
  button.click();
  return true;
})()`;
await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });

let reachedDetails = false;
for (let attempt = 0; attempt < 30; attempt += 1) {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const result = await send('Runtime.evaluate', { expression: 'location.pathname', returnByValue: true });
  if (result.result.value === '/track-order/details') {
    reachedDetails = true;
    break;
  }
}
if (!reachedDetails) throw new Error('The runtime did not reach the tracking details route.');
await new Promise((resolve) => setTimeout(resolve, 500));
const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, fromSurface: true });
await writeFile(outputPath, Buffer.from(screenshot.data, 'base64'));
socket.close();
