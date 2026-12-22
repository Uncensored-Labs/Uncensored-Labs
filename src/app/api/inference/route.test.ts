import {it,expect,vi,afterEach} from 'vitest';
import {POST} from './route';
afterEach(()=>vi.unstubAllGlobals());
function request(body:unknown,origin='https://snarkapi.example'){return new Request('https://snarkapi.example/api/inference',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)});}
it('blocks cross-origin usage before calling a provider',async()=>{const f=vi.fn();vi.stubGlobal('fetch',f);expect((await POST(request({},'https://other.example'))).status).toBe(403);expect(f).not.toHaveBeenCalled();});
it('validates required inputs without forwarding secrets',async()=>{const f=vi.fn();vi.stubGlobal('fetch',f);expect((await POST(request({prompt:'hello'}))).status).toBe(400);expect(f).not.toHaveBeenCalled();});
it('returns actual provider output without echoing the API key',async()=>{vi.stubGlobal('fetch',vi.fn().mockResolvedValue(Response.json({choices:[{message:{content:'Hello from provider'}}],model:'test/model'})));const r=await POST(request({model:'test/model',prompt:'Hello',apiKey:'secret-example-key'}));const text=await r.text();expect(text).toContain('Hello from provider');expect(text).not.toContain('secret-example-key');expect(r.headers.get('cache-control')).toBe('no-store');});
