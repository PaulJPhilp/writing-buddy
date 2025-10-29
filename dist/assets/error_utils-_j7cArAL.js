const E=(r,e)=>{if(r instanceof Error){const s=r.message.toLowerCase();return s.includes("failed to fetch")||s.includes("network error")?`Connection failed${e!=null&&e.serverUrl?` (trying to connect to: ${e.serverUrl})`:""}. This usually means the proxy is either offline or the browser request was blocked by CORS. Try the following:

1. Verify the proxy is responding: \`curl -i ${(e==null?void 0:e.serverUrl)??"<proxy-url>"}/api/health\`.
2. Ensure the proxy .env includes:
   EFFECT_NOTION_CORS_ORIGINS=http://localhost:5173
   EFFECT_NOTION_CORS_ALLOW_CREDENTIALS=true
   EFFECT_NOTION_CORS_MAX_AGE_SECONDS=3600
   EFFECT_NOTION_ENABLE_SECURITY_HEADERS=true
   EFFECT_NOTION_ENABLE_REQUEST_VALIDATION=true
3. Restart the proxy and confirm an OPTIONS preflight works:
   \`curl -i -X OPTIONS ${(e==null?void 0:e.serverUrl)??"<proxy-url>"}/api/articles/list \\
     -H "Origin: http://localhost:5173" \\
     -H "Access-Control-Request-Method: POST" \\
     -H "Access-Control-Request-Headers: content-type"\`.

If those checks pass, reload Writing Buddy and try again.`:s.includes("cors")||s.includes("cross-origin")?`CORS error detected. Update the effect-notion proxy configuration and restart it.

Recommended .env values:
EFFECT_NOTION_CORS_ORIGINS=http://localhost:5173
EFFECT_NOTION_CORS_ALLOW_CREDENTIALS=true
EFFECT_NOTION_CORS_MAX_AGE_SECONDS=3600
EFFECT_NOTION_ENABLE_SECURITY_HEADERS=true
EFFECT_NOTION_ENABLE_REQUEST_VALIDATION=true`:r.message}if(typeof r=="string")return r;if(r&&typeof r=="object")try{return JSON.stringify(r)}catch{return"An un-serializable error object was thrown."}return"An unknown error occurred."};export{E as g};
