import { readFile, writeFile, readdir } from 'node:fs/promises';

const read = name => readFile(new URL(name,import.meta.url),'utf8');
const [html, styles, icon, ...modules] = await Promise.all(
  ['index.html','styles.css','icon.svg','lessons.js','practice.js','videos.js','labs.js','plan.js','sync.js','app.js'].map(read)
);
const script = modules.map(source=>source
  .replace(/^import .*;\r?\n/gm,'')
  .replace(/^export (const|function)/gm,'$1')
).join('\n').replace(/<\/script/gi,'<\\/script');

const recordings = {};
const directory = new URL('audio/',import.meta.url);
for (const file of await readdir(directory)) {
  if (!file.endsWith('.mp3')) continue;
  recordings[file]='data:audio/mpeg;base64,'+await readFile(new URL(file,directory),'base64');
}
const sdk=await read('supabase-client.js');
const art=await readFile(new URL('quest.png',import.meta.url),'base64');
const font=await readFile(new URL('space.woff2',import.meta.url),'base64');
const inlineStyles=styles.replace('./quest.png','data:image/png;base64,'+art).replace('./space.woff2','data:font/woff2;base64,'+font);
const portable = html
  .replace('<script src="./supabase-client.js"></script>',()=>'<script>'+sdk.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('<link rel="icon" href="./icon.svg" type="image/svg+xml">','<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'+encodeURIComponent(icon)+'">')
  .replace(/  <link rel="(?:manifest|apple-touch-icon)"[^>]+>\n/g,'')
  .replace('<link rel="stylesheet" href="./styles.css">',()=>'<style>'+inlineStyles+'</style>')
  .replace('＋ Add to phone','＋ Install help')
  .replace('<script type="module" src="./app.js"></script>',()=>'<script>globalThis.studyRecordings='+JSON.stringify(recordings)+';'+script+'</script>');

await writeFile(new URL('Open study app.html',import.meta.url),portable);
console.log('Built the direct-open desktop edition.');
