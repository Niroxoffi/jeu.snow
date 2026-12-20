import {readFileSync,writeFileSync} from "node:fs"
import {pathToFileURL} from "node:url"
import {resolve} from "node:path"
import {chromium} from "playwright"
const read=path=>readFileSync("dist/"+path,"utf8")
const html=read("index.html")
.replace(/<script [^>]+src="([^"]+)"><\/script>/,(_,path)=>'<script type="module">'+read(path).replaceAll('</script','<\\/script')+'</script>')
.replace(/<link rel="stylesheet" [^>]+href="([^"]+)">/,(_,path)=>'<style>'+read(path)+'</style>')
writeFileSync("dist/Serac.html",html)
const browser=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]})
try{
const p=await browser.newPage()
p.on("pageerror",err=>{console.error(err);process.exitCode=1})
await p.context().setOffline(true)
await p.goto(pathToFileURL(resolve("dist/Serac.html")).href)
await p.locator("section button").waitFor({timeout:15000})
await p.keyboard.press("Enter")
await p.locator("#hud article").waitFor({timeout:8000})
console.log("Offline OK")
}finally{await browser.close()}
