const fs=require("fs"),path=require("path");
const out=path.join(__dirname,"dist");
fs.mkdirSync(out,{recursive:true});
for(const f of ["index.html","style.css","app.js","ar_vision.js","data.js","dioramas.js","ip_hall.js","assets","vendor"]){
 fs.cpSync(path.join(__dirname,f),path.join(out,f),{recursive:true});
}
if(fs.existsSync(path.join(__dirname,"landscapes.js")))fs.copyFileSync(path.join(__dirname,"landscapes.js"),path.join(out,"landscapes.js"));
console.log("Website assets ready in dist");
