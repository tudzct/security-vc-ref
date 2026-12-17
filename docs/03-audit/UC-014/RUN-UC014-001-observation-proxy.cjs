const http = require('node:http');
let dropped = false;
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/api/v1/account/browsing-history' && url.searchParams.get('q') === 'uc014-catalog503') {
    console.log('synthetic_catalog_503');
    res.writeHead(503, {'content-type':'application/json', 'cache-control':'no-store'});
    res.end(JSON.stringify({success:false,statusCode:503,message:'The product catalog is temporarily unavailable. Please try again later.',timestamp:new Date().toISOString(),path:url.pathname}));
    return;
  }
  const headers = {...req.headers, host:'frontend:8080'};
  if (headers.origin) headers.origin = 'http://localhost:63492';
  const upstream = http.request({host:'frontend',port:8080,path:req.url,method:req.method,headers}, (response) => {
    if (!dropped && req.method === 'PUT' && url.pathname === '/api/v1/account/browsing-history/preference') {
      dropped = true;
      console.log('preference_upstream_status=' + response.statusCode + '; downstream_response_dropped');
      response.resume();
      response.on('end', () => res.destroy());
      return;
    }
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  req.pipe(upstream);
}).listen(8080, '0.0.0.0', () => console.log('observation_proxy_ready'));
