import { approvedTlsOptions } from '../../config/tls-policy';
import { Injectable } from '@nestjs/common';
import { request } from 'node:https';
import { readFileSync } from 'node:fs';
import { randomBytes, sign, verify } from 'node:crypto';
export interface ObservationRequest { jobId: string; sessionId: string; resourceId: string; expectedVersion: number; path: string; nonce: string; at: number }
export interface ProviderObservation extends ObservationRequest { available: boolean; inboundBytes: number; observedAt: number }
@Injectable()
export class ProviderObserver {
  async observe(jobId: string, sessionId: string, resourceId: string, expectedVersion: number): Promise<ProviderObservation> {
    const body: ObservationRequest = { jobId, sessionId, resourceId, expectedVersion, path: `sessions/${sessionId}/starts/${expectedVersion}`, nonce: randomBytes(32).toString('hex'), at: Date.now() };
    const encoded = JSON.stringify(body);
    const signature = sign(null, Buffer.from(encoded), readFileSync('/run/keys/backend-sign.key')).toString('base64');
    const response = await new Promise<{ bytes: Buffer; signature: string }>((resolve, reject) => {
      const req = request('https://provider-adapter:9443/observe', { ...approvedTlsOptions, method: 'POST', ca: readFileSync('/run/tls/ca.crt'), timeout: 3000, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(encoded), 'X-Signature': signature } }, (res) => {
        const chunks: Buffer[] = []; let size = 0;
        res.on('data', (chunk: Buffer) => { size += chunk.length; if (size > 8192) { res.destroy(); reject(new Error('Provider size limit')); } else chunks.push(chunk); });
        res.on('error', reject);
        res.on('end', () => { const header = res.headers['x-signature']; if (res.statusCode !== 200 || typeof header !== 'string') reject(new Error('Provider unavailable')); else resolve({ bytes: Buffer.concat(chunks), signature: header }); });
      });
      req.on('timeout', () => req.destroy(new Error('Provider timeout'))); req.on('error', reject); req.end(encoded);
    });
    if (!verify(null, response.bytes, readFileSync('/run/keys/adapter-sign.pub'), Buffer.from(response.signature, 'base64'))) throw new Error('Provider authentication rejected');
    const value: unknown = JSON.parse(response.bytes.toString('utf8'));
    if (!value || typeof value !== 'object') throw new Error('Provider schema');
    for (const key of Object.keys(body) as (keyof ObservationRequest)[]) if (!(key in value) || Reflect.get(value, key) !== body[key]) throw new Error('Provider binding rejected');
    if (!('observedAt' in value) || typeof value.observedAt !== 'number' || Math.abs(Date.now() - value.observedAt) > 5000 || !('available' in value) || typeof value.available !== 'boolean'
      || !('inboundBytes' in value) || typeof value.inboundBytes !== 'number' || !Number.isSafeInteger(value.inboundBytes) || value.inboundBytes < 0) throw new Error('Provider schema');
    return { ...body, available: value.available, inboundBytes: value.inboundBytes, observedAt: value.observedAt };
  }
  async stop(jobId: string, sessionId: string, resourceId: string, expectedVersion: number, sharePath?: string, terminal = false): Promise<boolean> {
    const body: ObservationRequest = { jobId, sessionId, resourceId, expectedVersion, path: sharePath ?? `sessions/${sessionId}`, nonce: randomBytes(32).toString('hex'), at: Date.now() };
    const bytes = Buffer.from(JSON.stringify(body));
    const signature = sign(null, bytes, readFileSync('/run/keys/backend-sign.key')).toString('base64');
    const response = await new Promise<{ bytes: Buffer; signature: string }>((resolve, reject) => {
      const req = request('https://provider-adapter:9443/' + (terminal ? 'end-session' : sharePath ? 'stop-share' : 'stop'), { ...approvedTlsOptions, method: 'POST', ca: readFileSync('/run/tls/ca.crt'), timeout: 3000, headers: { 'Content-Type': 'application/json', 'Content-Length': bytes.length, 'X-Signature': signature } }, (res) => {
        const chunks: Buffer[] = []; let size = 0;
        res.on('data', (chunk: Buffer) => { size += chunk.length; if (size > 8192) { res.destroy(); reject(new Error('Provider size limit')); } else chunks.push(chunk); });
        res.on('error', reject);
        res.on('end', () => { const header = res.headers['x-signature']; if (res.statusCode !== 200 || typeof header !== 'string') reject(new Error('Provider unavailable')); else resolve({ bytes: Buffer.concat(chunks), signature: header }); });
      });
      req.on('timeout', () => req.destroy(new Error('Provider timeout'))); req.on('error', reject); req.end(bytes);
    });
    if (!verify(null, response.bytes, readFileSync('/run/keys/adapter-sign.pub'), Buffer.from(response.signature, 'base64'))) throw new Error('Provider authentication rejected');
    const value: unknown = JSON.parse(response.bytes.toString('utf8'));
    if (!value || typeof value !== 'object') throw new Error('Provider schema');
    for (const key of Object.keys(body) as (keyof ObservationRequest)[]) if (!(key in value) || Reflect.get(value, key) !== body[key]) throw new Error('Provider binding rejected');
    if (!('observedAt' in value) || typeof value.observedAt !== 'number' || Math.abs(Date.now() - value.observedAt) > 5000 || !('stopped' in value) || typeof value.stopped !== 'boolean') throw new Error('Provider schema');
    return value.stopped;
  }

}
