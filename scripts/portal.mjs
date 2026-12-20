import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync,writeFileSync} from 'node:fs';
function run(args){
 const result=spawnSync('npm',args,{cwd:'portal',stdio:'inherit',env:{...process.env,EXPO_NO_TELEMETRY:'1'}});
 if(result.status!==0) process.exit(result.status??1);
}
if(!existsSync('portal/node_modules/.bin/expo') || process.env.CI) run(['ci','--ignore-scripts','--no-audit','--no-fund']);
const env=process.env;
if(env.NEXT_PUBLIC_SUPABASE_URL)env.EXPO_PUBLIC_SUPABASE_URL ||= env.NEXT_PUBLIC_SUPABASE_URL;
if(env.NEXT_PUBLIC_SUPABASE_ANON_KEY)env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||= env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if(!existsSync('portal/.env.local') && !(env.EXPO_PUBLIC_SUPABASE_URL && env.EXPO_PUBLIC_SUPABASE_ANON_KEY)){
  throw Error('Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY for the portal build.');
}
run(['run','typecheck']);
run(['run','build:web','--','--output-dir','../public/portal']);
const name='public/portal/index.html';
const html=readFileSync(name,'utf8');
writeFileSync(name,html.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>'));
