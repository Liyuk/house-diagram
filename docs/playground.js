"use strict";(()=>{function Nn(t,e){let i=t.replace(/[^a-zA-Z0-9_]/g,"_").replace(/^_+|_+$/g,"");return i?/^[0-9]/.test(i)?`n_${i}`:i:e}function $e(t){return t.replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function Es(t,e,i){let n=`M_${Nn(t.id,e)}`,s=t.items.length>0?`<br/>${$e(t.items.join(" \xB7 "))}`:"",o=t.pills&&t.pills.length>0?`<br/>[${$e(t.pills.join(", "))}]`:"";return`${i}${n}["<b>${$e(t.title)}</b>${s}${o}"]`}function Cs(t){let e=[];if(e.push("flowchart TB"),e.push(`  %% ${t.title}`),e.push(`  ROOF["<b>${$e(t.roof.label)}</b><br/>${$e(t.roof.goal)}"]`),t.leftRail){e.push(`  subgraph LEFT_RAIL["${$e(t.leftRail.title)}"]`),e.push("    direction TB");let n=0;t.leftRail.items.forEach(s=>{n+=1,e.push(`    LR_${n}["${$e(s)}"]`)}),t.leftRail.sections?.forEach(s=>{s.items.forEach(o=>{n+=1,e.push(`    LR_${n}["<b>${$e(s.title)}:</b> ${$e(o)}"]`)})}),e.push("  end")}e.push(`  subgraph BODY["${$e(t.title)}"]`),e.push("    direction TB");let i=[];t.layers.forEach((n,s)=>{let o=`L_${Nn(n.id,String(s+1))}`;i.push(o),e.push(`    subgraph ${o}["${String(s+1).padStart(2,"0")} \xB7 ${$e(n.title)}"]`),e.push("      direction LR"),n.groups?.forEach((r,a)=>{let l=`G_${Nn(r.id,`${s+1}_${a+1}`)}`;e.push(`      subgraph ${l}["${rr(r.title)}"]`),e.push("        direction LR"),r.modules.forEach((c,u)=>{e.push(Es(c,`${s+1}_${a+1}_${u+1}`,"        "))}),e.push("      end")}),n.modules.forEach((r,a)=>{e.push(Es(r,`${s+1}_${a+1}`,"      "))}),e.push("    end")});for(let n=0;n<i.length-1;n+=1){let s=t.layers[n].flowLabel;s?e.push(`    ${i[n]} -->|"${$e(s)}"| ${i[n+1]}`):e.push(`    ${i[n]} --> ${i[n+1]}`)}if(e.push("  end"),t.rightRail){e.push(`  subgraph RIGHT_RAIL["${$e(t.rightRail.title)}"]`),e.push("    direction TB");let n=0;t.rightRail.items.forEach(s=>{n+=1,e.push(`    RR_${n}["${$e(s)}"]`)}),t.rightRail.sections?.forEach(s=>{s.items.forEach(o=>{n+=1,e.push(`    RR_${n}["<b>${$e(s.title)}:</b> ${$e(o)}"]`)})}),e.push("  end")}return e.push(`  INVARIANT["<b>${$e(t.bottomBar.label)}</b><br/>${$e(t.bottomBar.invariant)}"]`),e.push("  ROOF --> BODY"),t.leftRail&&e.push("  LEFT_RAIL -.-> BODY"),t.rightRail&&e.push("  BODY -.-> RIGHT_RAIL"),e.push("  BODY --> INVARIANT"),e.join(`
`)+`
`}function rr(t){return $e(t)}var _t=["editorial-paper","blueprint-slate","warm-stone","dark-studio","high-contrast"];function Ye(t){return[...t.groups?t.groups.flatMap(i=>i.modules):[],...t.modules]}var Bi={"editorial-paper":{id:"editorial-paper",label:"Editorial Paper",canvasBg:"#f7f6f2",layerBg:"#f0eee7",groupBg:"#f8f6f0",groupStroke:"#ccc5b7",cardBg:"#ffffff",cardAccentBg:"#fdf6f3",railBg:"#eae7de",roofBg:"#fbf0ec",roofStroke:"#b8421e",bottomBg:"#eae7de",ink:"#1f2430",muted:"#475569",accent:"#a63a19",badgeBg:"#e2dfd5",badgeInk:"#252c3b",pillBg:"#edeae1",pillStroke:"#d2ccc0",pillInk:"#1f2430",metaBg:"#f4f2ec",metaInk:"#334155",flowStroke:"#9c9484",border:"#cfc9bc",divider:"#e3dfd5",cardStroke:"#cbc5b8",railStroke:"#c7c1b4",tones:{info:{bg:"#eff6ff",stroke:"#2563eb",ink:"#1e3a8a"},warn:{bg:"#fffbeb",stroke:"#d97706",ink:"#78350f"},ok:{bg:"#ecfdf5",stroke:"#059669",ink:"#064e3b"}}},"blueprint-slate":{id:"blueprint-slate",label:"Blueprint Slate",canvasBg:"#f2f6fb",layerBg:"#e8eff8",groupBg:"#f4f8fe",groupStroke:"#bfd0e6",cardBg:"#ffffff",cardAccentBg:"#f1f6ff",railBg:"#e2ebf6",roofBg:"#e7efff",roofStroke:"#1d4ed8",bottomBg:"#e4ecf6",ink:"#0f1e36",muted:"#384c69",accent:"#1d4ed8",badgeBg:"#dbeafe",badgeInk:"#1e3a8a",pillBg:"#e2ecf8",pillStroke:"#bdd0e8",pillInk:"#0f1e36",metaBg:"#edf3fc",metaInk:"#273c5c",flowStroke:"#7f9bc0",border:"#bfd0e4",divider:"#dce5f0",cardStroke:"#bccde2",railStroke:"#b6c8de",tones:{info:{bg:"#e8f1ff",stroke:"#1d4ed8",ink:"#1e3a8a"},warn:{bg:"#fff8e6",stroke:"#b45309",ink:"#78350f"},ok:{bg:"#e9fbf3",stroke:"#047857",ink:"#064e3b"}}},"warm-stone":{id:"warm-stone",label:"Warm Stone",canvasBg:"#f5f0e9",layerBg:"#ece4d9",groupBg:"#f8f4ee",groupStroke:"#cfc2b0",cardBg:"#fcfaf7",cardAccentBg:"#faf2e8",railBg:"#e6ddd0",roofBg:"#f6ebdf",roofStroke:"#8a4816",bottomBg:"#e8dfd3",ink:"#241e18",muted:"#52463a",accent:"#8a4816",badgeBg:"#e7dac8",badgeInk:"#3d2511",pillBg:"#ece2d5",pillStroke:"#cfc0ad",pillInk:"#241e18",metaBg:"#f5efe7",metaInk:"#453a2f",flowStroke:"#9c8b76",border:"#cfc2b0",divider:"#e4dacb",cardStroke:"#ccbfad",railStroke:"#c7b9a5",tones:{info:{bg:"#eef5fb",stroke:"#1d5b8c",ink:"#143c5c"},warn:{bg:"#fbf1e4",stroke:"#9a4d12",ink:"#5c2b06"},ok:{bg:"#ebf7ef",stroke:"#156f49",ink:"#0a462b"}}},"dark-studio":{id:"dark-studio",label:"Dark Studio",canvasBg:"#0f141d",layerBg:"#161e2b",groupBg:"#192232",groupStroke:"#384a68",cardBg:"#1d2738",cardAccentBg:"#1d2d44",railBg:"#172130",roofBg:"#182a42",roofStroke:"#38bdf8",bottomBg:"#17202e",ink:"#eef2f7",muted:"#a4b4ca",accent:"#66d1ff",badgeBg:"#27354c",badgeInk:"#dbeafe",pillBg:"#243147",pillStroke:"#3e5170",pillInk:"#e2ebf8",metaBg:"#151e2c",metaInk:"#b7c7dc",flowStroke:"#64748b",border:"#324159",divider:"#2c394f",cardStroke:"#364660",railStroke:"#33425b",tones:{info:{bg:"#182b44",stroke:"#38bdf8",ink:"#93ddff"},warn:{bg:"#2f2518",stroke:"#f59e0b",ink:"#fcd34d"},ok:{bg:"#142f26",stroke:"#34d399",ink:"#6ee7b7"}}},"high-contrast":{id:"high-contrast",label:"High Contrast",canvasBg:"#ffffff",layerBg:"#f3f5f8",groupBg:"#fafbfd",groupStroke:"#1e293b",cardBg:"#ffffff",cardAccentBg:"#eff4ff",railBg:"#edf1f7",roofBg:"#e8efff",roofStroke:"#0b4fd6",bottomBg:"#edf1f7",ink:"#000000",muted:"#1e293b",accent:"#0b4fd6",badgeBg:"#dbeafe",badgeInk:"#001e5a",pillBg:"#e2e8f0",pillStroke:"#334155",pillInk:"#000000",metaBg:"#f1f5f9",metaInk:"#0f172a",flowStroke:"#1e293b",border:"#1e293b",divider:"#cbd5e1",cardStroke:"#1e293b",railStroke:"#1e293b",tones:{info:{bg:"#e8f0fe",stroke:"#0b4fd6",ink:"#001e5a"},warn:{bg:"#fef3c7",stroke:"#92400e",ink:"#451a03"},ok:{bg:"#dcfce7",stroke:"#047857",ink:"#022c22"}}}};function Is(t){return Bi[t]??Bi["editorial-paper"]}var lr={" ":.28,"!":.3,'"':.4,"#":.7,$:.6,"%":.88,"&":.72,"'":.26,"(":.35,")":.35,"*":.5,"+":.6,",":.29,"-":.36,".":.29,"/":.36,":":.3,";":.3,"<":.6,"=":.6,">":.6,"?":.52,"@":.92,"[":.34,"\\":.36,"]":.34,"^":.54,_:.54,"`":.36,"{":.38,"|":.28,"}":.38,"~":.6},ar=new Set(["i","j","l"]),cr=new Set(["f","r","t"]),ur=new Set(["m","w"]),fr=new Set(["M","W"]),dr=new Set(["D","G","H","N","O","Q","U"]),mr=new Set(["A","B","C","E","F","K","L","P","R","S","T","V","X","Y","Z"]),Ms=new Set(["\u2014","\u2015","\u2013","\u2026","\u2025","\xA7","\xB6","\u203B","\u2103","\u2109","\u2116","\xB1","\xD7","\xF7","\u2248","\u2260","\u2264","\u2265","\u221E"]),Bs=new Set(["\xB7","\u2022","\u2023","\u2043","\u2018","\u2019","\u201C","\u201D","\xB0"]),Ri=new Set([",",".",":",";","!","?",")","]","}","\xB7","\uFF0C","\u3002","\u3001","\uFF1B","\uFF1A","\uFF01","\uFF1F","\uFF09","\u3011","\u300D","\u300F","\u300B","\u3009","\u2026","\u2014"]),Pn=new Set(["(","[","{","\uFF08","\u3010","\u300C","\u300E","\u300A","\u3008"]);function hr(t){return t>=768&&t<=879||t>=8203&&t<=8207||t>=8234&&t<=8238||t>=8288&&t<=8303||t>=65024&&t<=65039||t>=917760&&t<=917999}function ii(t){return t>=11904&&t<=12031||t>=12032&&t<=12255||t>=12288&&t<=12351||t>=12352&&t<=12543||t>=12544&&t<=12591||t>=12688&&t<=12783||t>=12800&&t<=19903||t>=19968&&t<=40959||t>=43360&&t<=43391||t>=44032&&t<=55215||t>=63744&&t<=64255||t>=65040&&t<=65055||t>=65072&&t<=65135||t>=65281&&t<=65376||t>=65504&&t<=65510||t>=127744&&t<=129791||t>=131072&&t<=201551}function pr(t){let e=t.codePointAt(0);return e===void 0?!1:!!(Ms.has(t)||Bs.has(t)||e>=8592&&e<=8703||e>=9472&&e<=9727||e>=9312&&e<=9471)}function Ht(t){for(let e of t){let i=e.codePointAt(0);if(i!==void 0&&ii(i))return!0}return!1}function gr(t){return t?/\b(?:ui-monospace|monospace|mono|geist mono|jetbrains mono|fira code|sfmono-regular|menlo|consolas|courier)\b/i.test(t):!1}function Ft(t){if(typeof t=="number")return t>=600;if(typeof t=="string"){let e=t.trim().toLowerCase();if(e==="bold"||e==="bolder")return!0;let i=Number(e);return Number.isFinite(i)&&i>=600}return!1}function br(t,e={}){let i=t.codePointAt(0);if(i===void 0||hr(i))return 0;let{contextHasCjk:n=!1,monospace:s=!1,bold:o=!1}=e,r=o?1.2:1.05,a=o?1.14:1;if(ii(i))return 1.02*a;if(Ms.has(t)||i>=8592&&i<=8703||i>=9472&&i<=9727)return .98*a;if(Bs.has(t))return t==="\xB7"?(n?.92:.56)*a:(n?.95:.72)*a;if(s&&i>=32&&i<=126)return .61*(o?1.14:1);let l=lr[t];return l!==void 0?l*r:i>=48&&i<=57?.6*r:ar.has(t)?.33*r:cr.has(t)?.42*r:ur.has(t)?.85*r:t>="a"&&t<="z"?.59*r:fr.has(t)?.91*r:dr.has(t)?.76*r:mr.has(t)?.68*r:t==="I"||t==="J"?.45*r:i>=65377&&i<=65439?.54*a:i<592?.58*r:.78*a}function Ae(t,e){if(!t)return 0;let i=Ht(t),n=gr(e.fontFamily),s=Ft(e.fontWeight),o=0;for(let r of t)o+=br(r,{contextHasCjk:i,monospace:n,bold:s});return o*e.fontSize}function yr(t){let e=[],i="",n=()=>{i.length>0&&(e.push({text:i,isSpace:!1,isCjk:!1}),i="")};for(let s of t){let o=s.codePointAt(0)??0;s===" "||s==="	"?(n(),e.push({text:s,isSpace:!0,isCjk:!1})):ii(o)||pr(s)?(n(),e.push({text:s,isSpace:!1,isCjk:!0})):s==="-"||s==="/"||s==="\xB7"?(i+=s,n()):i+=s}return n(),e}function Dn(t,e,i){let n=yr(t),s=[],o=[],r="",a=!1,l=(c,u)=>{s.push(c),o.push(a)};for(let c=0;c<n.length;c+=1){let u=n[c];if(u.isSpace&&!r)continue;let f=r+u.text;if(Ae(f,i)<=e){r=f;continue}if(!r){let d="";for(let y of u.text)d&&Ae(d+y,i)>e?(l(d,!1),d=y):d+=y;r=d,a=!1;continue}let h=[...u.text][0]??"";if(Ri.has(h)&&r.length>1){if(Ae(r+u.text,i)<=e)l((r+u.text).trimEnd(),!1),r="",a=!1;else{let d=[...r],y=d.pop()??"",T=d.join("").trimEnd();T&&l(T,!1),r=y+u.text,a=!1}continue}let p=[...r.trimEnd()],b=p.at(-1)??"";if(Pn.has(b)&&p.length>1){let d=p.slice(0,-1).join("").trimEnd();l(d,!1),r=u.isSpace?b:b+u.text,a=!1;continue}l(r.trimEnd(),u.isSpace),r=u.isSpace?"":u.text,a=u.isSpace}if(r.trimEnd()&&s.push(r.trimEnd()),s.length>=2){let c=s[s.length-2],u=s[s.length-1],f=[...u.trim()],h=f[0]?.codePointAt(0)??0;if(f.length===1&&ii(h)||f.length===2&&ii(h)&&Ri.has(f[1]??"")){let d=o[s.length-2]??!1?" ":"",y=!1,T=c.lastIndexOf(" ");if(T>0){let g=c.slice(0,T).trimEnd(),m=c.slice(T+1).trimStart()+d+u;[...g].length>=2&&[...m].length>=2&&!Pn.has([...g].at(-1)??"")&&!Ri.has([...m][0]??"")&&Ae(g,i)<=e&&Ae(m,i)<=e&&(s[s.length-2]=g,s[s.length-1]=m,y=!0)}if(!y){let g=[...c];for(let x of[1,2]){if(g.length-x<2)continue;let m=g[g.length-x-1]??"",v=g.slice(g.length-x),w=v[0]??"";if(/[a-zA-Z0-9]/.test(m)&&/[a-zA-Z0-9]/.test(w))continue;let S=g.slice(0,g.length-x).join("").trimEnd(),$=v.join("").trimStart()+d+u;if([...S].length>=2&&[...$].length>=2&&!Pn.has([...S].at(-1)??"")&&!Ri.has([...$][0]??"")&&Ae(S,i)<=e&&Ae($,i)<=e){s[s.length-2]=S,s[s.length-1]=$;break}}}}}return s}function xr(t,e,i){let n=t.split(/\s*·\s*/).map(r=>r.trim()).filter(Boolean);if(n.length<=1)return Dn(t,e,i);let s=[],o="";for(let r of n){if(Ae(r,i)>e){o&&(s.push(o),o=""),s.push(...Dn(r,e,i));continue}if(!o){o=r;continue}let a=`${o} \xB7 ${r}`;Ae(a,i)<=e?o=a:(s.push(o),o=r)}return o&&s.push(o),s}function re(t,e,i){let n=t.replace(/\r\n/g,`
`).trim();if(!n)return[];let s=Math.max(e,i.fontSize*1.5),o=n.split(`
`),r=[];for(let a of o){let l=a.trim();if(!l){r.push("");continue}l.includes("\xB7")?r.push(...xr(l,s,i)):r.push(...Dn(l,s,i))}return r.length>0?r:[n]}function Sr(t,e){if(t==="accent")return{fill:e.cardAccentBg,stroke:e.roofStroke,titleFill:e.accent,itemsFill:e.ink,strokeWidth:1.5};if(t==="info"||t==="warn"||t==="ok"){let i=e.tones[t];return{fill:i.bg,stroke:i.stroke,titleFill:i.ink,itemsFill:e.ink,strokeWidth:1.35}}return{fill:e.cardBg,stroke:e.cardStroke,titleFill:e.ink,itemsFill:e.muted,strokeWidth:1}}function wr(t,e,i,n){let o=Math.max(60,e-2*(i==="mobile"?12:n?10:12)),a={fontSize:i==="mobile"?11.5:11,fontWeight:400},l=t.filter(c=>c.items.length>=2);if(l.length===0)return"bullet";for(let c of t)for(let u of c.items)if(Ae(u,a)>o)return"bullet";for(let c of l)if(!re(c.items.join(" \xB7 "),o,a).some(f=>f.includes(" \xB7 ")))return"bullet";return"middot"}function Rs(t,e){if(t.y+=e,t.badgeBox&&(t.badgeBox.y+=e,t.badgeBox.text.y+=e),t.titleText.y+=e,t.dividerY+=e,t.itemsText&&(t.itemsText.y+=e),t.pills)for(let i of t.pills)i.box.y+=e,i.text.y+=e;t.metaBox&&(t.metaBox.box.y+=e,t.metaBox.text.y+=e)}function Ni(t,e,i){let n=e-t.height;if(t.height=e,n>0&&t.metaBox){let o=t.y+e-i-t.metaBox.box.height-t.metaBox.box.y;o>0&&(t.metaBox.box.y+=o,t.metaBox.text.y+=o)}}function Os(t,e,i,n,s,o,r,a,l){let c=r==="mobile"?12:a?10:12,u=r==="mobile"?11:9,f=r==="mobile"?11:9,h=s-2*c,p=t.tone??(t.accent?"accent":"default"),b=Sr(p,o),d=n+u,y,T=h;if(t.badge){let C=r==="mobile"?10.5:10,_=Ae(t.badge,{fontSize:C,fontWeight:700,fontFamily:"mono"}),F=Math.min(h,Math.ceil(_+14)),O=18,Y=h-F-8;if(Y>=Math.max(70,h*.45)){let I=i+s-c-F,N=d-1;y={x:I,y:N,width:F,height:O,text:{x:I+F/2,y:N+O/2+C*.35,lines:[t.badge],fontSize:C,lineHeight:14,fontWeight:700,fontFamily:"mono",fill:o.badgeInk,textAnchor:"middle"}},T=Y}else y={x:i+c,y:d,width:F,height:O,text:{x:i+c+F/2,y:d+O/2+C*.35,lines:[t.badge],fontSize:C,lineHeight:14,fontWeight:700,fontFamily:"mono",fill:o.badgeInk,textAnchor:"middle"}},d+=O+6}let g=d-n,x=r==="mobile"?13:a?11.5:12.5,m=r==="mobile"?18:16,v=re(t.title,T,{fontSize:x,fontWeight:700}),w={x:i+c,y:d+x,lines:v,fontSize:x,lineHeight:m,fontWeight:700,fontFamily:"sans",fill:b.titleFill,textAnchor:"start"};d+=v.length*m+4;let S=d+3;d=S+8;let k;if(t.items.length>0){let C=r==="mobile"?11.5:11,_=r==="mobile"?16.5:15,F=[];if(l==="middot")F.push(...re(t.items.join(" \xB7 "),h,{fontSize:C,fontWeight:400}));else for(let O of t.items)F.push(...re(`\u2022 ${O}`,h,{fontSize:C,fontWeight:400}));k={x:i+c,y:d+C,lines:F,fontSize:C,lineHeight:_,fontWeight:400,fontFamily:"sans",fill:b.itemsFill,textAnchor:"start"},d+=F.length*_}let $;if(t.pills&&t.pills.length>0){d+=5;let C=r==="mobile"?10.5:10,_=r==="mobile"?20:18,F=7,O=5,Y=5,I=i+c,N=d;$=[];for(let W of t.pills){let z=Ae(W,{fontSize:C,fontWeight:600,fontFamily:"mono"}),U=Math.min(h,Math.ceil(z+F*2));I>i+c&&I+U>i+c+h+.5&&(I=i+c,N+=_+Y);let X=U===h&&z>h-F*2?re(W,h-F*2,{fontSize:C,fontWeight:600,fontFamily:"mono"}):[W],H=X.length<=1?_:Math.ceil(X.length*14+6);$.push({box:{x:I,y:N,width:U,height:H,fill:o.pillBg,stroke:o.pillStroke},text:{x:I+U/2,y:X.length<=1?N+H/2+C*.35:N+3+C,lines:X,fontSize:C,lineHeight:14,fontWeight:600,fontFamily:"mono",fill:o.pillInk,textAnchor:"middle"}}),I+=U+O}let P=$[$.length-1];d=P.box.y+P.box.height}let E;if(t.meta){d+=7;let C=r==="mobile"?10.5:10,_=r==="mobile"?15:14,F=7,O=5,Y=re(t.meta,Math.max(40,h-2*F),{fontSize:C,fontWeight:600,fontFamily:"mono"}),I=Math.ceil(Y.length*_+2*O-(_-C));E={box:{x:i+c,y:d,width:h,height:I,fill:o.metaBg,stroke:o.border},text:{x:i+c+F,y:d+O+C-1,lines:Y,fontSize:C,lineHeight:_,fontWeight:600,fontFamily:"mono",fill:o.metaInk,textAnchor:"start"}},d+=I}let B=Math.ceil(d-n+f);return{minHeight:B,titleTopOffset:g,padBottom:f,layout:{id:t.id,row:e,x:i,y:n,width:s,height:B,accent:p==="accent",tone:p,fill:b.fill,stroke:b.stroke,strokeWidth:b.strokeWidth,...y?{badgeBox:y}:{},titleText:w,dividerY:S,...k?{itemsText:k}:{},...$?{pills:$}:{},...E?{metaBox:E}:{}}}}function Ds(t,e,i,n,s,o,r,a,l,c,u){let f=[],h=i,p=l==="mobile"?11:9;if(l==="mobile"||s<=1){for(let d=0;d<t.length;d+=1){let y=Os(t[d],d,e,h,n,a,l,c,u);f.push(y.layout),h+=y.minHeight+r,p=y.padBottom}return{modules:f,totalH:Math.max(0,h-i-r),lastRowBottomPad:p}}let b=Math.ceil(t.length/s);for(let d=0;d<b;d+=1){let y=t.slice(d*s,(d+1)*s),T=y.length,g=(n-(T-1)*o)/T,x=y.map((S,k)=>Os(S,d,e+k*(g+o),h,g,a,"desktop",c,u)),m=Math.max(...x.map(S=>S.titleTopOffset));for(let S of x){let k=m-S.titleTopOffset;if(k>0){if(S.layout.titleText.y+=k,S.layout.dividerY+=k,S.layout.itemsText&&(S.layout.itemsText.y+=k),S.layout.pills)for(let $ of S.layout.pills)$.box.y+=k,$.text.y+=k;S.layout.metaBox&&(S.layout.metaBox.box.y+=k,S.layout.metaBox.text.y+=k),S.minHeight+=k}}let v=Math.max(...x.map(S=>S.layout.dividerY));for(let S of x){let k=v-S.layout.dividerY;if(k>0){if(S.layout.dividerY=v,S.layout.itemsText&&(S.layout.itemsText.y+=k),S.layout.pills)for(let $ of S.layout.pills)$.box.y+=k,$.text.y+=k;S.layout.metaBox&&(S.layout.metaBox.box.y+=k,S.layout.metaBox.text.y+=k),S.layout.titleText.lines.length===1&&(S.layout.titleText.y+=k/2),S.minHeight+=k}}let w=Math.max(...x.map(S=>S.minHeight),72);for(let S of x)Ni(S.layout,w,S.padBottom),f.push(S.layout),p=S.padBottom;h+=w+r}return{modules:f,totalH:Math.max(0,h-i-r),lastRowBottomPad:p}}function Ns(t,e,i,n,s,o,r,a){let f=n-20,h=i+9,p,b=f;if(t.badge){let B=o==="mobile"?10.5:10,C=Ae(t.badge,{fontSize:B,fontWeight:700,fontFamily:"mono"}),_=Math.min(f*.45,Math.ceil(C+14)),F=17,O=e+n-10-_;p={x:O,y:h,width:_,height:F,text:{x:O+_/2,y:h+F/2+B*.35,lines:[t.badge],fontSize:B,lineHeight:13,fontWeight:700,fontFamily:"mono",fill:s.badgeInk,textAnchor:"middle"}},b=Math.max(80,f-_-8)}let d=o==="mobile"?12:11.5,y=15.5,T=re(t.title,b,{fontSize:d,fontWeight:700}),g={x:e+10,y:h+d,lines:T,fontSize:d,lineHeight:y,fontWeight:700,fontFamily:"sans",fill:s.ink,textAnchor:"start"};h+=Math.max(p?p.height:0,T.length*y)+6;let x=8,m=8,v=o==="mobile"?1:Math.max(1,Math.min(t.modules.length,Math.floor((f+x)/(128+x)))),w=Math.max(1,Math.ceil(t.modules.length/v)),S=o==="mobile"?1:Math.ceil(t.modules.length/w),k=Ds(t.modules,e+10,h,f,S,x,m,s,o,r,a),$=Math.ceil(h+k.totalH-i+9),E=t.tone??"default";return{minHeight:$,padBottom:9,layout:{id:t.id,x:e,y:i,width:n,height:$,tone:E,fill:s.groupBg,stroke:s.groupStroke,...p?{badgeBox:p}:{},titleText:g,modules:k.modules}}}function Oi(t,e,i,n,s,o,r,a){let l=r==="mobile"?14:11,c=12,u=12,f=s-2*l,h=e==="left-rail"?a?"\u4E0A\u4E0B\u6587 / \u5165\u53E3":"CONTEXT / ENTRY":a?"\u6CBB\u7406 / \u7EA6\u675F":"GOVERNANCE",p=r==="mobile"?10.5:10,b=n+c,d={x:i+l,y:b+p,lines:[h],fontSize:p,lineHeight:14,fontWeight:700,fontFamily:"mono",fill:o.accent,textAnchor:"start",letterSpacing:.6};b+=17;let y=r==="mobile"?14:13,T=r==="mobile"?19:17.5,g=re(t.title,f,{fontSize:y,fontWeight:700}),x={x:i+l,y:b+y,lines:g,fontSize:y,lineHeight:T,fontWeight:700,fontFamily:"sans",fill:o.ink,textAnchor:"start"};b+=g.length*T+2;let m;if(t.subtitle){let O=r==="mobile"?11.5:11,Y=15.5,I=re(t.subtitle,f,{fontSize:O,fontWeight:400});m={x:i+l,y:b+O,lines:I,fontSize:O,lineHeight:Y,fontWeight:400,fontFamily:"sans",fill:o.muted,textAnchor:"start"},b+=I.length*Y+4}let v=b+3;b=v+10;let w=r==="mobile"?12:11,S=r==="mobile"?17:15.5,k=8,$=7,E=8,B=O=>{let Y=[];for(let I of O){let N=re(I,f-2*k,{fontSize:w,fontWeight:500}),P=Math.ceil(N.length*S+2*$-(S-w));Y.push({box:{x:i+l,y:b,width:f,height:P,fill:o.cardBg,stroke:o.cardStroke},text:{x:i+l+k,y:b+$+w-1,lines:N,fontSize:w,lineHeight:S,fontWeight:500,fontFamily:"sans",fill:o.ink,textAnchor:"start"}}),b+=P+E}return Y},C=B(t.items),_;if(t.sections&&t.sections.length>0){_=[];let O=r==="mobile"?10.5:10,Y=14;t.items.length>0&&(b+=4);for(let I=0;I<t.sections.length;I+=1){let N=t.sections[I];I>0&&(b+=5);let P=re(N.title,f,{fontSize:O,fontWeight:700,fontFamily:"mono"}),W={x:i+l,y:b+O,lines:P,fontSize:O,lineHeight:Y,fontWeight:700,fontFamily:"mono",fill:o.accent,textAnchor:"start",letterSpacing:.4};b+=P.length*Y+5;let z=B(N.items);_.push({titleText:W,itemBlocks:z})}}let F=Math.ceil(b-n-E+u);return{minHeight:F,layout:{id:t.id,role:e,x:i,y:n,width:s,height:F,fill:o.railBg,stroke:o.railStroke,eyebrowText:d,titleText:x,...m?{subtitleText:m}:{},dividerY:v,itemBlocks:C,..._?{sections:_}:{}}}}function Ps(t,e,i,n,s,o,r,a){let l=r==="mobile"?12:14,c=12,u=12,f=s-2*l,h=28,p=21,b=String(e+1).padStart(2,"0"),d=r==="mobile"?10.5:10,y={x:i+l,y:n+c,width:h,height:p,text:{x:i+l+h/2,y:n+c+p/2+d*.35,lines:[b],fontSize:d,lineHeight:14,fontWeight:700,fontFamily:"mono",fill:o.badgeInk,textAnchor:"middle"}},T,g=i+l+h+10,x=f-h-10;if(t.badge){let I=r==="mobile"?10.5:10,N=Ae(t.badge,{fontSize:I,fontWeight:700,fontFamily:"mono"}),P=Math.min(Math.floor(f*.42),Math.ceil(N+16)),W=20,z=i+s-l-P,U=n+c;T={x:z,y:U,width:P,height:W,text:{x:z+P/2,y:U+W/2+I*.35,lines:[t.badge],fontSize:I,lineHeight:14,fontWeight:700,fontFamily:"mono",fill:o.badgeInk,textAnchor:"middle"}},x=Math.max(110,x-P-10)}let m=r==="mobile"?14:13.5,v=r==="mobile"?19:18,w=re(t.title,x,{fontSize:m,fontWeight:700}),S={x:g,y:n+c+15,lines:w,fontSize:m,lineHeight:v,fontWeight:700,fontFamily:"sans",fill:o.ink,textAnchor:"start"},k=n+c+Math.max(p,w.length*v)+4,$;if(t.subtitle){let I=r==="mobile"?11.5:11,N=15.5,P=re(t.subtitle,x,{fontSize:I,fontWeight:400});$={x:g,y:k+I-2,lines:P,fontSize:I,lineHeight:N,fontWeight:400,fontFamily:"sans",fill:o.muted,textAnchor:"start"},k+=P.length*N+5}else k+=4;let E=Ye(t),B=a||E.length>=5,C=f;if(r==="desktop"){if(t.groups&&t.groups.length>0){let N=t.groups.reduce((U,X)=>U+Math.max(1,Math.min(X.modules.length,3)),0),W=Math.min(...t.groups.map(U=>(f-(t.groups.length-1)*10)*Math.max(1,Math.min(U.modules.length,3))/N))-20,z=Math.max(1,Math.floor((W+8)/136));C=(W-(z-1)*8)/z}else if(t.modules.length>0){let I=t.columns?Math.min(t.columns,t.modules.length):t.modules.length<=5?t.modules.length:Math.ceil(t.modules.length/2);C=(f-(I-1)*10)/I}}let _=wr(E,C,r,B),F,O=[];if(t.groups&&t.groups.length>0)if(F=[],r==="mobile"){for(let N of t.groups){let P=Ns(N,i+l,k,f,o,"mobile",!1,_);F.push(P.layout),k+=P.minHeight+10}k-=10}else{let N=f-(t.groups.length-1)*10,P=t.groups.map(H=>Math.max(1,Math.min(H.modules.length,3))),W=P.reduce((H,ue)=>H+ue,0),z=i+l,U=[];for(let H=0;H<t.groups.length;H+=1){let ue=H===t.groups.length-1?i+l+f-z:Math.round(N*P[H]/W),Se=Ns(t.groups[H],z,k,ue,o,"desktop",B,_);U.push(Se),z+=ue+10}let X=Math.max(...U.map(H=>H.minHeight));for(let H of U){let ue=X-H.layout.height;if(H.layout.height=X,ue>0&&H.layout.modules.length>0){let Se=Math.max(...H.layout.modules.map(le=>le.row));for(let le of H.layout.modules)le.row===Se&&Ni(le,le.height+ue,9)}F.push(H.layout)}k+=X}if(t.modules.length>0){F&&F.length>0&&(k+=10);let I=10,N=r==="mobile"?9:10,P=r==="mobile"?1:t.columns?Math.min(t.columns,t.modules.length):t.modules.length<=5?t.modules.length:Math.ceil(t.modules.length/2),W=Ds(t.modules,i+l,k,f,P,I,N,o,r,B&&r==="desktop",_);O=W.modules,k+=W.totalH}let Y=Math.ceil(k-n+u);return{minHeight:Y,padBottom:u,layout:{id:t.id,x:i,y:n,width:s,height:Y,fill:o.layerBg,stroke:o.border,indexBox:y,...T?{badgeBox:T}:{},titleText:S,...$?{subtitleText:$}:{},...F?{groups:F}:{},modules:O}}}function _s(t,e={}){let i=e.mode??"desktop",n=t.density??"standard",s=n==="poster",o=s?1440:1080,r=i==="mobile"?375:Math.max(840,Math.min(1680,e.width??o)),a=Is(t.theme),l=t.locale==="zh-CN",c=i==="mobile"?16:s?28:26,u=r-2*c,f=i==="mobile"?20:18,h=t.kicker??(l?"\u76EE\u6807\u9A71\u52A8\u80FD\u529B\u5C4B \xB7 CAPABILITY HOUSE":"CAPABILITY HOUSE"),p=i==="mobile"?10.5:11,b=15,d=re(h,u*.96,{fontSize:p,fontWeight:700,fontFamily:"mono"}),y={x:c,y:f+p,lines:d,fontSize:p,lineHeight:b,fontWeight:700,fontFamily:"mono",fill:a.accent,textAnchor:"start",letterSpacing:.8};f+=d.length*b+(i==="mobile"?5:2);let T=i==="mobile"?19:s?24:22,g=i==="mobile"?25:s?30:28,x=re(t.title,u,{fontSize:T,fontWeight:700}),m={x:c,y:f+T-2,lines:x,fontSize:T,lineHeight:g,fontWeight:700,fontFamily:"sans",fill:a.ink,textAnchor:"start"};f+=x.length*g+2;let v;if(t.subtitle){let j=i==="mobile"?12:s?13:12.5,ce=i==="mobile"?17:18,me=re(t.subtitle,u,{fontSize:j,fontWeight:400});v={x:c,y:f+j-1,lines:me,fontSize:j,lineHeight:ce,fontWeight:400,fontFamily:"sans",fill:a.muted,textAnchor:"start"},f+=me.length*ce+5}else f+=6;let w=i==="mobile"?14:22,S=i==="mobile"?14:11,k=i==="mobile"?14:11,$=4,E=i==="mobile"?10.5:11,B=i==="mobile"?13.5:s?15.5:15,C=i==="mobile"?19:21,_=u-2*w,F=re(t.roof.label,_,{fontSize:E,fontWeight:700,fontFamily:"mono"}),O=re(t.roof.goal,_,{fontSize:B,fontWeight:600}),Y=f,I={x:c+u/2,y:Y+$+S+E-2,lines:F,fontSize:E,lineHeight:15,fontWeight:700,fontFamily:"mono",fill:a.accent,textAnchor:"middle",letterSpacing:.8},N={x:c+u/2,y:Y+$+S+F.length*15+3+B-2,lines:O,fontSize:B,lineHeight:C,fontWeight:600,fontFamily:"sans",fill:a.ink,textAnchor:"middle"},P=N.y+(O.length-1)*C+B*.25,W;if(t.roof.metrics&&t.roof.metrics.length>0){let j=i==="mobile"?10.5:10,ce=14,me=10,he=i==="mobile"?23:22,ve=8,Me=6,Be=t.roof.metrics.map(J=>{let ne=Ae(J,{fontSize:j,fontWeight:600,fontFamily:"mono"}),fe=Math.min(_,Math.ceil(ne+me*2)),Ie=fe===_&&ne>_-me*2?re(J,_-me*2,{fontSize:j,fontWeight:600,fontFamily:"mono"}):[J],oe=Ie.length<=1?he:Math.ceil(Ie.length*ce+8);return{lines:Ie,w:fe,h:oe}}),Le=[],ye=[],Fe=0;for(let J of Be){let ne=ye.length===0?J.w:Fe+ve+J.w;ye.length>0&&ne>_?(Le.push(ye),ye=[J],Fe=J.w):(ye.push(J),Fe=ne)}ye.length>0&&Le.push(ye),W=[];let Re=P+9;for(let J of Le){let ne=J.reduce((oe,st)=>oe+st.w,0)+(J.length-1)*ve,fe=Math.max(...J.map(oe=>oe.h)),Ie=c+(u-ne)/2;for(let oe of J)W.push({box:{x:Ie,y:Re,width:oe.w,height:fe,fill:a.cardBg,stroke:a.roofStroke},text:{x:Ie+oe.w/2,y:oe.lines.length<=1?Re+fe/2+j*.35:Re+4+j,lines:oe.lines,fontSize:j,lineHeight:ce,fontWeight:600,fontFamily:"mono",fill:a.accent,textAnchor:"middle"}}),Ie+=oe.w+ve;Re+=fe+Me}P=Re-Me}let z=Math.ceil(P-Y+k);f=Y+z+12;let U,X,H=[],ue=i==="desktop"&&s&&r>=1320,Se=14,le=!!t.leftRail,ge=!!t.rightRail,G=i==="desktop"&&le?Math.round(u*(ue?ge?.145:.17:ge?.175:.21)):0,Z=i==="desktop"&&ge?Math.round(u*(ue?le?.155:.175:le?.185:.215)):0,ae=i==="mobile"?u:u-(le?G+Se:0)-(ge?Z+Se:0),be=i==="mobile"?10.5:10,L=14,R=Math.max(120,ae-24),Oe=[];for(let j=0;j<t.layers.length;j+=1){let ce=t.layers[j].flowLabel;if(ce){let me=re(ce,R-16,{fontSize:be,fontWeight:600,fontFamily:"mono"}),he=Math.max(...me.map(Le=>Ae(Le,{fontSize:be,fontWeight:600,fontFamily:"mono"}))),ve=Math.min(R,Math.ceil(he+16)),Me=me.length<=1?18:Math.ceil(me.length*L+6),Be=Me+14;Oe.push({gapAfter:Be,flowLines:me,pillW:ve,pillH:Me})}else Oe.push({gapAfter:s?18:10})}if(i==="mobile"){if(t.leftRail){let j=Oi(t.leftRail,"left-rail",c,f,u,a,"mobile",l);U=j.layout,f+=j.minHeight+12}for(let j=0;j<t.layers.length;j+=1){let ce=Ps(t.layers[j],j,c,f,u,a,"mobile",s);H.push(ce.layout),f+=ce.minHeight+(j<t.layers.length-1?Oe[j].gapAfter:12)}if(t.rightRail){let j=Oi(t.rightRail,"right-rail",c,f,u,a,"mobile",l);X=j.layout,f+=j.minHeight+12}}else{let j=Se,ce=G,me=Z,he=ae,ve=c+(ce>0?ce+j:0),Me=f,Be=0;if(t.leftRail){let ne=Oi(t.leftRail,"left-rail",c,Me,ce,a,"desktop",l);U=ne.layout,Be=ne.minHeight}let Le=0;if(t.rightRail){let ne=ve+he+j,fe=Oi(t.rightRail,"right-rail",ne,Me,me,a,"desktop",l);X=fe.layout,Le=fe.minHeight}let ye=Me,Fe=[];for(let ne=0;ne<t.layers.length;ne+=1){let fe=Ps(t.layers[ne],ne,ve,ye,he,a,"desktop",s);H.push(fe.layout),Fe.push({layout:fe.layout,padBottom:fe.padBottom}),ye+=fe.minHeight+(ne<t.layers.length-1?Oe[ne].gapAfter:0)}let Re=Math.max(0,ye-Me),J=Math.max(Re,Be,Le);if(J>Re&&H.length>0){let ne=J-Re,fe=Math.floor(ne/H.length),Ie=ne-fe*H.length,oe=0;for(let st=0;st<H.length;st+=1){let St=H[st];oe>0&&kr(St,oe);let mt=fe+(Ie>0?1:0);Ie>0&&(Ie-=1),vr(St,mt),oe+=mt}}U&&(U.height=J),X&&(X.height=J),f=Me+J+12}let we=[];for(let j=0;j<H.length-1;j+=1){let ce=H[j],me=H[j+1],he=Oe[j];if(!he.flowLines&&!s)continue;let ve=ce.y+ce.height,Me=me.y,Be=ce.x+ce.width/2,Le;if(he.flowLines&&he.pillW&&he.pillH){let ye=he.pillW,Fe=he.pillH,Re=ve+(Me-ve-4)/2,J=Math.max(ve+2,Re-Fe/2);Le={box:{x:Be-ye/2,y:J,width:ye,height:Fe,fill:a.cardBg,stroke:a.flowStroke},text:{x:Be,y:he.flowLines.length<=1?J+Fe/2+be*.35:J+3+be,lines:he.flowLines,fontSize:be,lineHeight:L,fontWeight:600,fontFamily:"mono",fill:a.ink,textAnchor:"middle"}}}we.push({fromLayerId:ce.id,toLayerId:me.id,cx:Be,startY:ve,endY:Me,stroke:a.flowStroke,...Le?{pill:Le}:{}})}let ie=f,Te=i==="mobile"?14:22,nt=i==="mobile"?14:13,Ge=i==="mobile"?16:15,te=u-2*Te,He=10.5,Nt=re(t.bottomBar.label,te,{fontSize:He,fontWeight:700,fontFamily:"mono"}),dt=i==="mobile"?12.5:13,Pt=i==="mobile"?18:19,ks=re(t.bottomBar.invariant,te*.94,{fontSize:dt,fontWeight:600}),er={x:c+Te,y:ie+nt+He-1,lines:Nt,fontSize:He,lineHeight:15,fontWeight:700,fontFamily:"mono",fill:a.accent,textAnchor:"start",letterSpacing:.8},Dt=ie+nt+Nt.length*15+3,Ts={x:c+Te,y:Dt+dt-1,lines:ks,fontSize:dt,lineHeight:Pt,fontWeight:600,fontFamily:"sans",fill:a.ink,textAnchor:"start"};Dt+=ks.length*Pt;let Ii;if(t.bottomBar.note){let me=re(t.bottomBar.note,te*.94,{fontSize:11.5,fontWeight:400});Dt+=4,Ii={x:c+Te,y:Dt+11.5-1,lines:me,fontSize:11.5,lineHeight:16.5,fontWeight:400,fontFamily:"sans",fill:a.muted,textAnchor:"start"},Dt+=me.length*16.5}let ti,On=0;if(t.bottomBar.pillars&&t.bottomBar.pillars.length>0){let j=t.bottomBar.pillars,ce=10,me=8,he=10,ve=8,Me=9,Be=i==="mobile"?12:11.5,Le=16,ye=i==="mobile"?11:10.5,Fe=15,Re=Dt+10;if(ti=[],i==="mobile"){let J=Re;for(let ne of j){let fe=te-2*he,Ie=re(ne.title,fe,{fontSize:Be,fontWeight:700}),oe=re(ne.detail,fe,{fontSize:ye,fontWeight:400}),st=J+ve+Be-1,St=J+ve+Ie.length*Le+3+ye-1,mt=Math.ceil(ve+Ie.length*Le+3+oe.length*Fe+Me-2);ti.push({box:{x:c+Te,y:J,width:te,height:mt,fill:a.cardBg,stroke:a.cardStroke},titleText:{x:c+Te+he,y:st,lines:Ie,fontSize:Be,lineHeight:Le,fontWeight:700,fontFamily:"sans",fill:a.accent,textAnchor:"start"},detailText:{x:c+Te+he,y:St,lines:oe,fontSize:ye,lineHeight:Fe,fontWeight:400,fontFamily:"sans",fill:a.ink,textAnchor:"start"}}),J+=mt+me}On=J-me}else{let J=(te-(j.length-1)*ce)/j.length,ne=J-2*he,fe=[];for(let oe=0;oe<j.length;oe+=1){let st=j[oe],St=c+Te+oe*(J+ce),mt=re(st.title,ne,{fontSize:Be,fontWeight:700}),$s=re(st.detail,ne,{fontSize:ye,fontWeight:400}),sr=Re+ve+Be-1,or=Re+ve+mt.length*Le+3+ye-1,As=Math.ceil(ve+mt.length*Le+3+$s.length*Fe+Me-2);fe.push({minH:As,layout:{box:{x:St,y:Re,width:J,height:As,fill:a.cardBg,stroke:a.cardStroke},titleText:{x:St+he,y:sr,lines:mt,fontSize:Be,lineHeight:Le,fontWeight:700,fontFamily:"sans",fill:a.accent,textAnchor:"start"},detailText:{x:St+he,y:or,lines:$s,fontSize:ye,lineHeight:Fe,fontWeight:400,fontFamily:"sans",fill:a.ink,textAnchor:"start"}}})}let Ie=Math.max(...fe.map(oe=>oe.minH));for(let oe of fe)oe.layout.box.height=Ie,ti.push(oe.layout);On=Re+Ie}}let Mi=Ii??Ts,tr=Mi.y+(Mi.lines.length-1)*Mi.lineHeight+Mi.fontSize*.25,ir=Math.max(tr,On),Ls=Math.ceil(ir-ie+Ge),nr=Math.ceil(ie+Ls+18);return{id:t.id,mode:i,density:n,width:r,height:nr,theme:a,title:t.title,description:`${t.roof.goal} \u2014 ${t.bottomBar.invariant}`,kickerText:y,titleText:m,...v?{subtitleText:v}:{},roof:{x:c,y:Y,width:u,height:z,fill:a.roofBg,stroke:a.roofStroke,accentBarHeight:$,eyebrowText:I,goalText:N,...W?{metrics:W}:{}},...U?{leftRail:U}:{},layers:H,flowConnectors:we,...X?{rightRail:X}:{},bottomBar:{x:c,y:ie,width:u,height:Ls,fill:a.bottomBg,stroke:a.border,eyebrowText:er,invariantText:Ts,...Ii?{noteText:Ii}:{},...ti?{pillars:ti}:{}}}}function vr(t,e){if(!(e<=0)){if(t.height+=e,t.groups&&t.groups.length>0&&t.modules.length===0){for(let i of t.groups)if(i.height+=e,i.modules.length>0){let n=Math.max(...i.modules.map(s=>s.row));for(let s of i.modules)s.row===n&&Ni(s,s.height+e,9)}}else if(t.modules.length>0){let i=Math.max(...t.modules.map(n=>n.row));for(let n of t.modules)n.row===i&&Ni(n,n.height+e,9)}}}function kr(t,e){if(t.y+=e,t.indexBox.y+=e,t.indexBox.text.y+=e,t.badgeBox&&(t.badgeBox.y+=e,t.badgeBox.text.y+=e),t.titleText.y+=e,t.subtitleText&&(t.subtitleText.y+=e),t.groups)for(let i of t.groups){i.y+=e,i.badgeBox&&(i.badgeBox.y+=e,i.badgeBox.text.y+=e),i.titleText.y+=e;for(let n of i.modules)Rs(n,e)}for(let i of t.modules)Rs(i,e)}var zs="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans CJK SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",Gs="ui-monospace, 'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', 'Noto Sans CJK SC', monospace";function ke(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function A(t){return Number.isInteger(t)?String(t):t.toFixed(1).replace(/\.0$/,"")}function se(t,e=""){let i=t.fontFamily==="mono"?"hd-mono":"hd-sans",n=t.fontFamily==="mono"?Gs:zs,s=t.letterSpacing!==void 0?` letter-spacing="${A(t.letterSpacing)}"`:"",o=e?` ${e}`:"";if(t.lines.length<=1){let a=t.lines[0]??"";return`<text x="${A(t.x)}" y="${A(t.y)}" class="${i}"${o} font-family="${n}" fill="${t.fill}" font-size="${A(t.fontSize)}" font-weight="${t.fontWeight}" text-anchor="${t.textAnchor}"${s}>${ke(a)}</text>`}let r=t.lines.map((a,l)=>l===0?`<tspan x="${A(t.x)}">${ke(a)}</tspan>`:`<tspan x="${A(t.x)}" dy="${A(t.lineHeight)}">${ke(a)}</tspan>`).join("");return`<text x="${A(t.x)}" y="${A(t.y)}" class="${i}"${o} font-family="${n}" fill="${t.fill}" font-size="${A(t.fontSize)}" font-weight="${t.fontWeight}" text-anchor="${t.textAnchor}"${s}>${r}</text>`}function Hs(t,e,i){let n=[];if(n.push(`${i}<g data-house-role="module" data-module-id="${ke(t.id)}" data-module-row="${t.row}" data-module-tone="${t.tone}">`),n.push(`${i}  <rect data-module-part="card" x="${A(t.x)}" y="${A(t.y)}" width="${A(t.width)}" height="${A(t.height)}" rx="6" fill="${t.fill}" stroke="${t.stroke}" stroke-width="${t.strokeWidth}"/>`),t.badgeBox&&(n.push(`${i}  <rect data-module-part="badge" x="${A(t.badgeBox.x)}" y="${A(t.badgeBox.y)}" width="${A(t.badgeBox.width)}" height="${A(t.badgeBox.height)}" rx="3" fill="${e.badgeBg}"/>`),n.push(`${i}  ${se(t.badgeBox.text,'data-module-part="badge-text"')}`)),n.push(`${i}  ${se(t.titleText,'data-module-part="title"')}`),n.push(`${i}  <line x1="${A(t.x+10)}" y1="${A(t.dividerY)}" x2="${A(t.x+t.width-10)}" y2="${A(t.dividerY)}" stroke="${e.divider}" stroke-width="1"/>`),t.itemsText&&n.push(`${i}  ${se(t.itemsText,'data-module-part="items"')}`),t.pills)for(let s of t.pills)n.push(`${i}  <g data-house-role="module-pill">`),n.push(`${i}    <rect x="${A(s.box.x)}" y="${A(s.box.y)}" width="${A(s.box.width)}" height="${A(s.box.height)}" rx="4" fill="${s.box.fill}" stroke="${s.box.stroke}" stroke-width="1"/>`),n.push(`${i}    ${se(s.text)}`),n.push(`${i}  </g>`);return t.metaBox&&(n.push(`${i}  <g data-house-role="module-meta">`),n.push(`${i}    <rect x="${A(t.metaBox.box.x)}" y="${A(t.metaBox.box.y)}" width="${A(t.metaBox.box.width)}" height="${A(t.metaBox.box.height)}" rx="4" fill="${t.metaBox.box.fill}" stroke="${t.metaBox.box.stroke}" stroke-width="1"/>`),n.push(`${i}    ${se(t.metaBox.text)}`),n.push(`${i}  </g>`)),n.push(`${i}</g>`),n.join(`
`)}function Fs(t){let e=[];e.push(`<g data-house-role="${t.role}" data-rail-id="${ke(t.id)}">`),e.push(`  <rect x="${A(t.x)}" y="${A(t.y)}" width="${A(t.width)}" height="${A(t.height)}" rx="8" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1"/>`),e.push(`  ${se(t.eyebrowText)}`),e.push(`  ${se(t.titleText)}`),t.subtitleText&&e.push(`  ${se(t.subtitleText)}`),e.push(`  <line x1="${A(t.x+11)}" y1="${A(t.dividerY)}" x2="${A(t.x+t.width-11)}" y2="${A(t.dividerY)}" stroke="${t.stroke}" stroke-width="1"/>`);for(let i of t.itemBlocks)e.push(`  <rect x="${A(i.box.x)}" y="${A(i.box.y)}" width="${A(i.box.width)}" height="${A(i.box.height)}" rx="5" fill="${i.box.fill}" stroke="${i.box.stroke}" stroke-width="1"/>`),e.push(`  ${se(i.text)}`);if(t.sections)for(let i of t.sections){e.push('  <g data-house-role="rail-section">'),i.titleText&&e.push(`    ${se(i.titleText)}`);for(let n of i.itemBlocks)e.push(`    <rect x="${A(n.box.x)}" y="${A(n.box.y)}" width="${A(n.box.width)}" height="${A(n.box.height)}" rx="5" fill="${n.box.fill}" stroke="${n.box.stroke}" stroke-width="1"/>`),e.push(`    ${se(n.text)}`);e.push("  </g>")}return e.push("</g>"),e.join(`
`)}function Tr(t){let i=`hd-${t.id.replace(/[^a-zA-Z0-9_-]/g,"-")}-${t.mode}`,n=`${i}-title`,s=`${i}-desc`,o=`${i}-roof-clip`,{theme:r,roof:a}=t,l=[];if(l.push('<?xml version="1.0" encoding="UTF-8"?>'),l.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${A(t.width)}" height="${A(t.height)}" viewBox="0 0 ${A(t.width)} ${A(t.height)}" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="${ke(n)} ${ke(s)}" id="${ke(i)}" data-house-mode="${t.mode}" data-house-density="${t.density}" data-house-theme="${r.id}">`),l.push(`<title id="${ke(n)}">${ke(t.title)}</title>`),l.push(`<desc id="${ke(s)}">${ke(t.description)}</desc>`),l.push("<defs>"),l.push("  <style>"),l.push(`    #${ke(i)} .hd-sans { font-family: ${zs}; }`),l.push(`    #${ke(i)} .hd-mono { font-family: ${Gs}; }`),l.push("  </style>"),l.push(`  <clipPath id="${ke(o)}">`),l.push(`    <rect x="${A(a.x)}" y="${A(a.y)}" width="${A(a.width)}" height="${A(a.height)}" rx="8"/>`),l.push("  </clipPath>"),l.push("</defs>"),l.push(`<rect data-house-role="canvas" x="0" y="0" width="${A(t.width)}" height="${A(t.height)}" fill="${r.canvasBg}"/>`),l.push('<g data-house-role="header">'),t.kickerText&&l.push(`  ${se(t.kickerText)}`),l.push(`  ${se(t.titleText)}`),t.subtitleText&&l.push(`  ${se(t.subtitleText)}`),l.push("</g>"),l.push('<g data-house-role="roof">'),l.push(`  <rect x="${A(a.x)}" y="${A(a.y)}" width="${A(a.width)}" height="${A(a.height)}" rx="8" fill="${a.fill}" stroke="${a.stroke}" stroke-width="1.5"/>`),l.push(`  <rect x="${A(a.x)}" y="${A(a.y)}" width="${A(a.width)}" height="${A(a.accentBarHeight)}" fill="${a.stroke}" clip-path="url(#${ke(o)})"/>`),l.push(`  ${se(a.eyebrowText)}`),l.push(`  ${se(a.goalText)}`),a.metrics)for(let u of a.metrics)l.push('  <g data-house-role="roof-metric">'),l.push(`    <rect x="${A(u.box.x)}" y="${A(u.box.y)}" width="${A(u.box.width)}" height="${A(u.box.height)}" rx="11" fill="${u.box.fill}" stroke="${u.box.stroke}" stroke-width="1"/>`),l.push(`    ${se(u.text)}`),l.push("  </g>");l.push("</g>"),t.leftRail&&l.push(Fs(t.leftRail)),l.push('<g data-house-role="body">');for(let u of t.layers){if(l.push(`  <g data-house-role="layer" data-layer-id="${ke(u.id)}">`),l.push(`    <rect x="${A(u.x)}" y="${A(u.y)}" width="${A(u.width)}" height="${A(u.height)}" rx="8" fill="${u.fill}" stroke="${u.stroke}" stroke-width="1"/>`),l.push(`    <rect x="${A(u.indexBox.x)}" y="${A(u.indexBox.y)}" width="${A(u.indexBox.width)}" height="${A(u.indexBox.height)}" rx="4" fill="${r.badgeBg}"/>`),l.push(`    ${se(u.indexBox.text)}`),u.badgeBox&&(l.push('    <g data-house-role="layer-badge">'),l.push(`      <rect x="${A(u.badgeBox.x)}" y="${A(u.badgeBox.y)}" width="${A(u.badgeBox.width)}" height="${A(u.badgeBox.height)}" rx="4" fill="${r.badgeBg}"/>`),l.push(`      ${se(u.badgeBox.text)}`),l.push("    </g>")),l.push(`    ${se(u.titleText)}`),u.subtitleText&&l.push(`    ${se(u.subtitleText)}`),u.groups)for(let f of u.groups){l.push(`    <g data-house-role="group" data-group-id="${ke(f.id)}">`),l.push(`      <rect x="${A(f.x)}" y="${A(f.y)}" width="${A(f.width)}" height="${A(f.height)}" rx="6" fill="${f.fill}" stroke="${f.stroke}" stroke-width="1" stroke-dasharray="4 3"/>`),f.badgeBox&&(l.push(`      <rect x="${A(f.badgeBox.x)}" y="${A(f.badgeBox.y)}" width="${A(f.badgeBox.width)}" height="${A(f.badgeBox.height)}" rx="3" fill="${r.badgeBg}"/>`),l.push(`      ${se(f.badgeBox.text)}`)),l.push(`      ${se(f.titleText)}`);for(let h of f.modules)l.push(Hs(h,r,"      "));l.push("    </g>")}for(let f of u.modules)l.push(Hs(f,r,"    "));l.push("  </g>")}for(let u of t.flowConnectors){let f=u.endY,h=f-5;if(l.push(`  <g data-house-role="flow-connector" data-from="${ke(u.fromLayerId)}" data-to="${ke(u.toLayerId)}">`),u.pill){let p=u.pill.box.y;p>u.startY+.5&&l.push(`    <line x1="${A(u.cx)}" y1="${A(u.startY)}" x2="${A(u.cx)}" y2="${A(p)}" stroke="${u.stroke}" stroke-width="1.25"/>`),l.push(`    <rect x="${A(u.pill.box.x)}" y="${A(u.pill.box.y)}" width="${A(u.pill.box.width)}" height="${A(u.pill.box.height)}" rx="9" fill="${u.pill.box.fill}" stroke="${u.pill.box.stroke}" stroke-width="1"/>`),l.push(`    ${se(u.pill.text)}`);let b=u.pill.box.y+u.pill.box.height;h>b+.5&&l.push(`    <line x1="${A(u.cx)}" y1="${A(b)}" x2="${A(u.cx)}" y2="${A(h)}" stroke="${u.stroke}" stroke-width="1.25"/>`)}else h>u.startY+.5&&l.push(`    <line x1="${A(u.cx)}" y1="${A(u.startY)}" x2="${A(u.cx)}" y2="${A(h)}" stroke="${u.stroke}" stroke-width="1.25"/>`);l.push(`    <polygon points="${A(u.cx-4)},${A(h)} ${A(u.cx+4)},${A(h)} ${A(u.cx)},${A(f)}" fill="${u.stroke}"/>`),l.push("  </g>")}l.push("</g>"),t.rightRail&&l.push(Fs(t.rightRail));let{bottomBar:c}=t;if(l.push('<g data-house-role="bottom-bar">'),l.push(`  <rect x="${A(c.x)}" y="${A(c.y)}" width="${A(c.width)}" height="${A(c.height)}" rx="8" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1"/>`),l.push(`  ${se(c.eyebrowText)}`),l.push(`  ${se(c.invariantText)}`),c.noteText&&l.push(`  ${se(c.noteText)}`),c.pillars)for(let u of c.pillars)l.push('  <g data-house-role="invariant-pillar">'),l.push(`    <rect x="${A(u.box.x)}" y="${A(u.box.y)}" width="${A(u.box.width)}" height="${A(u.box.height)}" rx="5" fill="${u.box.fill}" stroke="${u.box.stroke}" stroke-width="1"/>`),l.push(`    ${se(u.titleText)}`),l.push(`    ${se(u.detailText)}`),l.push("  </g>");return l.push("</g>"),l.push("</svg>"),l.join(`
`)+`
`}function Ws(t,e={}){let i=_s(t,e);return{svg:Tr(i),layout:i}}var Pi=Symbol.for("yaml.alias"),Di=Symbol.for("yaml.document"),Ve=Symbol.for("yaml.map"),_n=Symbol.for("yaml.pair"),We=Symbol.for("yaml.scalar"),ht=Symbol.for("yaml.seq"),De=Symbol.for("yaml.node.type"),Ke=t=>!!t&&typeof t=="object"&&t[De]===Pi,qe=t=>!!t&&typeof t=="object"&&t[De]===Di,Xe=t=>!!t&&typeof t=="object"&&t[De]===Ve,K=t=>!!t&&typeof t=="object"&&t[De]===_n,V=t=>!!t&&typeof t=="object"&&t[De]===We,Je=t=>!!t&&typeof t=="object"&&t[De]===ht;function ee(t){if(t&&typeof t=="object")switch(t[De]){case Ve:case ht:return!0}return!1}function q(t){if(t&&typeof t=="object")switch(t[De]){case Pi:case Ve:case We:case ht:return!0}return!1}var _i=t=>(V(t)||ee(t))&&!!t.anchor;var ze=Symbol("break visit"),Ys=Symbol("skip children"),ot=Symbol("remove node");function rt(t,e){let i=Us(e);qe(t)?zt(null,t.contents,i,Object.freeze([t]))===ot&&(t.contents=null):zt(null,t,i,Object.freeze([]))}rt.BREAK=ze;rt.SKIP=Ys;rt.REMOVE=ot;function zt(t,e,i,n){let s=js(t,e,i,n);if(q(s)||K(s))return Vs(t,n,s),zt(t,s,i,n);if(typeof s!="symbol"){if(ee(e)){n=Object.freeze(n.concat(e));for(let o=0;o<e.items.length;++o){let r=zt(o,e.items[o],i,n);if(typeof r=="number")o=r-1;else{if(r===ze)return ze;r===ot&&(e.items.splice(o,1),o-=1)}}}else if(K(e)){n=Object.freeze(n.concat(e));let o=zt("key",e.key,i,n);if(o===ze)return ze;o===ot&&(e.key=null);let r=zt("value",e.value,i,n);if(r===ze)return ze;r===ot&&(e.value=null)}}return s}async function Hi(t,e){let i=Us(e);qe(t)?await Gt(null,t.contents,i,Object.freeze([t]))===ot&&(t.contents=null):await Gt(null,t,i,Object.freeze([]))}Hi.BREAK=ze;Hi.SKIP=Ys;Hi.REMOVE=ot;async function Gt(t,e,i,n){let s=await js(t,e,i,n);if(q(s)||K(s))return Vs(t,n,s),Gt(t,s,i,n);if(typeof s!="symbol"){if(ee(e)){n=Object.freeze(n.concat(e));for(let o=0;o<e.items.length;++o){let r=await Gt(o,e.items[o],i,n);if(typeof r=="number")o=r-1;else{if(r===ze)return ze;r===ot&&(e.items.splice(o,1),o-=1)}}}else if(K(e)){n=Object.freeze(n.concat(e));let o=await Gt("key",e.key,i,n);if(o===ze)return ze;o===ot&&(e.key=null);let r=await Gt("value",e.value,i,n);if(r===ze)return ze;r===ot&&(e.value=null)}}return s}function Us(t){return typeof t=="object"&&(t.Collection||t.Node||t.Value)?Object.assign({Alias:t.Node,Map:t.Node,Scalar:t.Node,Seq:t.Node},t.Value&&{Map:t.Value,Scalar:t.Value,Seq:t.Value},t.Collection&&{Map:t.Collection,Seq:t.Collection},t):t}function js(t,e,i,n){if(typeof i=="function")return i(t,e,n);if(Xe(e))return i.Map?.(t,e,n);if(Je(e))return i.Seq?.(t,e,n);if(K(e))return i.Pair?.(t,e,n);if(V(e))return i.Scalar?.(t,e,n);if(Ke(e))return i.Alias?.(t,e,n)}function Vs(t,e,i){let n=e[e.length-1];if(ee(n))n.items[t]=i;else if(K(n))t==="key"?n.key=i:n.value=i;else if(qe(n))n.contents=i;else{let s=Ke(n)?"alias":"scalar";throw new Error(`Cannot replace node with ${s} parent`)}}var Lr={"!":"%21",",":"%2C","[":"%5B","]":"%5D","{":"%7B","}":"%7D"},$r=t=>t.replace(/[!,[\]{}]/g,e=>Lr[e]),lt=class t{constructor(e,i){this.docStart=null,this.docEnd=!1,this.yaml=Object.assign({},t.defaultYaml,e),this.tags=Object.assign({},t.defaultTags,i)}clone(){let e=new t(this.yaml,this.tags);return e.docStart=this.docStart,e}atDocument(){let e=new t(this.yaml,this.tags);switch(this.yaml.version){case"1.1":this.atNextDocument=!0;break;case"1.2":this.atNextDocument=!1,this.yaml={explicit:t.defaultYaml.explicit,version:"1.2"},this.tags=Object.assign({},t.defaultTags);break}return e}add(e,i){this.atNextDocument&&(this.yaml={explicit:t.defaultYaml.explicit,version:"1.1"},this.tags=Object.assign({},t.defaultTags),this.atNextDocument=!1);let n=e.trim().split(/[ \t]+/),s=n.shift();switch(s){case"%TAG":{if(n.length!==2&&(i(0,"%TAG directive should contain exactly two parts"),n.length<2))return!1;let[o,r]=n;return this.tags[o]=r,!0}case"%YAML":{if(this.yaml.explicit=!0,n.length!==1)return i(0,"%YAML directive should contain exactly one part"),!1;let[o]=n;if(o==="1.1"||o==="1.2")return this.yaml.version=o,!0;{let r=/^\d+\.\d+$/.test(o);return i(6,`Unsupported YAML version ${o}`,r),!1}}default:return i(0,`Unknown directive ${s}`,!0),!1}}tagName(e,i){if(e==="!")return"!";if(e[0]!=="!")return i(`Not a valid tag: ${e}`),null;if(e[1]==="<"){let r=e.slice(2,-1);return r==="!"||r==="!!"?(i(`Verbatim tags aren't resolved, so ${e} is invalid.`),null):(e[e.length-1]!==">"&&i("Verbatim tags must end with a >"),r)}let[,n,s]=e.match(/^(.*!)([^!]*)$/s);s||i(`The ${e} tag has no suffix`);let o=this.tags[n];if(o)try{return o+decodeURIComponent(s)}catch(r){return i(String(r)),null}return n==="!"?e:(i(`Could not resolve tag: ${e}`),null)}tagString(e){for(let[i,n]of Object.entries(this.tags))if(e.startsWith(n))return i+$r(e.substring(n.length));return e[0]==="!"?e:`!<${e}>`}toString(e){let i=this.yaml.explicit?[`%YAML ${this.yaml.version||"1.2"}`]:[],n=Object.entries(this.tags),s;if(e&&n.length>0&&q(e.contents)){let o={};rt(e.contents,(r,a)=>{q(a)&&a.tag&&(o[a.tag]=!0)}),s=Object.keys(o)}else s=[];for(let[o,r]of n)o==="!!"&&r==="tag:yaml.org,2002:"||(!e||s.some(a=>a.startsWith(r)))&&i.push(`%TAG ${o} ${r}`);return i.join(`
`)}};lt.defaultYaml={explicit:!1,version:"1.2"};lt.defaultTags={"!!":"tag:yaml.org,2002:"};function Fi(t){if(/[\x00-\x19\s,[\]{}]/.test(t)){let i=`Anchor must not contain whitespace or control characters: ${JSON.stringify(t)}`;throw new Error(i)}return!0}function Hn(t){let e=new Set;return rt(t,{Value(i,n){n.anchor&&e.add(n.anchor)}}),e}function Fn(t,e){for(let i=1;;++i){let n=`${t}${i}`;if(!e.has(n))return n}}function Ks(t,e){let i=[],n=new Map,s=null;return{onAnchor:o=>{i.push(o),s??(s=Hn(t));let r=Fn(e,s);return s.add(r),r},setAnchors:()=>{for(let o of i){let r=n.get(o);if(typeof r=="object"&&r.anchor&&(V(r.node)||ee(r.node)))r.node.anchor=r.anchor;else{let a=new Error("Failed to resolve repeated object (this should not happen)");throw a.source=o,a}}},sourceObjects:n}}function wt(t,e,i,n){if(n&&typeof n=="object")if(Array.isArray(n))for(let s=0,o=n.length;s<o;++s){let r=n[s],a=wt(t,n,String(s),r);a===void 0?delete n[s]:a!==r&&(n[s]=a)}else if(n instanceof Map)for(let s of Array.from(n.keys())){let o=n.get(s),r=wt(t,n,s,o);r===void 0?n.delete(s):r!==o&&n.set(s,r)}else if(n instanceof Set)for(let s of Array.from(n)){let o=wt(t,n,s,s);o===void 0?n.delete(s):o!==s&&(n.delete(s),n.add(o))}else for(let[s,o]of Object.entries(n)){let r=wt(t,n,s,o);r===void 0?delete n[s]:r!==o&&(n[s]=r)}return t.call(e,i,n)}function Ee(t,e,i){if(Array.isArray(t))return t.map((n,s)=>Ee(n,String(s),i));if(t&&typeof t.toJSON=="function"){if(!i||!_i(t))return t.toJSON(e,i);let n={aliasCount:0,count:1,res:void 0};i.anchors.set(t,n),i.onCreate=o=>{n.res=o,delete i.onCreate};let s=t.toJSON(e,i);return i.onCreate&&i.onCreate(s),s}return typeof t=="bigint"&&!i?.keep?Number(t):t}var vt=class{constructor(e){Object.defineProperty(this,De,{value:e})}clone(){let e=Object.create(Object.getPrototypeOf(this),Object.getOwnPropertyDescriptors(this));return this.range&&(e.range=this.range.slice()),e}toJS(e,{mapAsMap:i,maxAliasCount:n,onAnchor:s,reviver:o}={}){if(!qe(e))throw new TypeError("A document argument is required");let r={anchors:new Map,doc:e,keep:!0,mapAsMap:i===!0,mapKeyWarned:!1,maxAliasCount:typeof n=="number"?n:100},a=Ee(this,"",r);if(typeof s=="function")for(let{count:l,res:c}of r.anchors.values())s(c,l);return typeof o=="function"?wt(o,{"":a},"",a):a}};var pt=class extends vt{constructor(e){super(Pi),this.source=e,Object.defineProperty(this,"tag",{set(){throw new Error("Alias nodes cannot have tags")}})}resolve(e,i){if(i?.maxAliasCount===0)throw new ReferenceError("Alias resolution is disabled");let n;i?.aliasResolveCache?n=i.aliasResolveCache:(n=[],rt(e,{Node:(o,r)=>{(Ke(r)||_i(r))&&n.push(r)}}),i&&(i.aliasResolveCache=n));let s;for(let o of n){if(o===this)break;o.anchor===this.source&&(s=o)}if(s&&i){let{anchors:o,doc:r,maxAliasCount:a}=i,l=o.get(s);if(l||(Ee(s,null,i),l=o.get(s)),l?.res===void 0){let c="This should not happen: Alias anchor was not resolved?";throw new ReferenceError(c)}if(a>=0&&(l.count+=1,l.aliasCount===0&&(l.aliasCount=zi(r,s,o)),l.count*l.aliasCount>a)){let c="Excessive alias count indicates a resource exhaustion attack";throw new ReferenceError(c)}}return s}toJSON(e,i){if(!i)return{source:this.source};let n=this.resolve(i.doc,i);if(!n){let s=`Unresolved alias (the anchor must be set before the alias): ${this.source}`;throw new ReferenceError(s)}return i.anchors.get(n).res}toString(e,i,n){let s=`*${this.source}`;if(e){if(Fi(this.source),e.options.verifyAliasOrder&&!e.anchors.has(this.source)){let o=`Unresolved alias (the anchor must be set before the alias): ${this.source}`;throw new Error(o)}if(e.implicitKey)return`${s} `}return s}};function zi(t,e,i){if(Ke(e)){let n=e.resolve(t),s=i&&n&&i.get(n);return s?s.count*s.aliasCount:0}else if(ee(e)){let n=0;for(let s of e.items){let o=zi(t,s,i);o>n&&(n=o)}return n}else if(K(e)){let n=zi(t,e.key,i),s=zi(t,e.value,i);return Math.max(n,s)}return 1}var Gi=t=>!t||typeof t!="function"&&typeof t!="object",D=class extends vt{constructor(e){super(We),this.value=e}toJSON(e,i){return i?.keep?this.value:Ee(this.value,e,i)}toString(){return String(this.value)}};D.BLOCK_FOLDED="BLOCK_FOLDED";D.BLOCK_LITERAL="BLOCK_LITERAL";D.PLAIN="PLAIN";D.QUOTE_DOUBLE="QUOTE_DOUBLE";D.QUOTE_SINGLE="QUOTE_SINGLE";var Ar="tag:yaml.org,2002:";function Er(t,e,i){if(e){let n=i.filter(o=>o.tag===e),s=n.find(o=>!o.format)??n[0];if(!s)throw new Error(`Tag ${e} not found`);return s}return i.find(n=>n.identify?.(t)&&!n.format)}function gt(t,e,i){if(qe(t)&&(t=t.contents),q(t))return t;if(K(t)){let f=i.schema[Ve].createNode?.(i.schema,null,i);return f.items.push(t),f}(t instanceof String||t instanceof Number||t instanceof Boolean||typeof BigInt<"u"&&t instanceof BigInt)&&(t=t.valueOf());let{aliasDuplicateObjects:n,onAnchor:s,onTagObj:o,schema:r,sourceObjects:a}=i,l;if(n&&t&&typeof t=="object"){if(l=a.get(t),l)return l.anchor??(l.anchor=s(t)),new pt(l.anchor);l={anchor:null,node:null},a.set(t,l)}e?.startsWith("!!")&&(e=Ar+e.slice(2));let c=Er(t,e,r.tags);if(!c){if(t&&typeof t.toJSON=="function"&&(t=t.toJSON()),!t||typeof t!="object"){let f=new D(t);return l&&(l.node=f),f}c=t instanceof Map?r[Ve]:Symbol.iterator in Object(t)?r[ht]:r[Ve]}o&&(o(c),delete i.onTagObj);let u=c?.createNode?c.createNode(i.schema,t,i):typeof c?.nodeClass?.from=="function"?c.nodeClass.from(i.schema,t,i):new D(t);return e?u.tag=e:c.default||(u.tag=c.tag),l&&(l.node=u),u}function ni(t,e,i){let n=i;for(let s=e.length-1;s>=0;--s){let o=e[s];if(typeof o=="number"&&Number.isInteger(o)&&o>=0){let r=[];r[o]=n,n=r}else n=new Map([[o,n]])}return gt(n,void 0,{aliasDuplicateObjects:!1,keepUndefined:!1,onAnchor:()=>{throw new Error("This should not happen, please report a bug.")},schema:t,sourceObjects:new Map})}var Yt=t=>t==null||typeof t=="object"&&!!t[Symbol.iterator]().next().done,Wt=class extends vt{constructor(e,i){super(e),Object.defineProperty(this,"schema",{value:i,configurable:!0,enumerable:!1,writable:!0})}clone(e){let i=Object.create(Object.getPrototypeOf(this),Object.getOwnPropertyDescriptors(this));return e&&(i.schema=e),i.items=i.items.map(n=>q(n)||K(n)?n.clone(e):n),this.range&&(i.range=this.range.slice()),i}addIn(e,i){if(Yt(e))this.add(i);else{let[n,...s]=e,o=this.get(n,!0);if(ee(o))o.addIn(s,i);else if(o===void 0&&this.schema)this.set(n,ni(this.schema,s,i));else throw new Error(`Expected YAML collection at ${n}. Remaining path: ${s}`)}}deleteIn(e){let[i,...n]=e;if(n.length===0)return this.delete(i);let s=this.get(i,!0);if(ee(s))return s.deleteIn(n);throw new Error(`Expected YAML collection at ${i}. Remaining path: ${n}`)}getIn(e,i){let[n,...s]=e,o=this.get(n,!0);return s.length===0?!i&&V(o)?o.value:o:ee(o)?o.getIn(s,i):void 0}hasAllNullValues(e){return this.items.every(i=>{if(!K(i))return!1;let n=i.value;return n==null||e&&V(n)&&n.value==null&&!n.commentBefore&&!n.comment&&!n.tag})}hasIn(e){let[i,...n]=e;if(n.length===0)return this.has(i);let s=this.get(i,!0);return ee(s)?s.hasIn(n):!1}setIn(e,i){let[n,...s]=e;if(s.length===0)this.set(n,i);else{let o=this.get(n,!0);if(ee(o))o.setIn(s,i);else if(o===void 0&&this.schema)this.set(n,ni(this.schema,s,i));else throw new Error(`Expected YAML collection at ${n}. Remaining path: ${s}`)}}};var qs=t=>t.replace(/^(?!$)(?: $)?/gm,"#");function Ue(t,e){return/^\n+$/.test(t)?t.substring(1):e?t.replace(/^(?! *$)/gm,e):t}var at=(t,e,i)=>t.endsWith(`
`)?Ue(i,e):i.includes(`
`)?`
`+Ue(i,e):(t.endsWith(" ")?"":" ")+i;var zn="flow",Wi="block",si="quoted";function oi(t,e,i="flow",{indentAtStart:n,lineWidth:s=80,minContentWidth:o=20,onFold:r,onOverflow:a}={}){if(!s||s<0)return t;s<o&&(o=0);let l=Math.max(1+o,1+s-e.length);if(t.length<=l)return t;let c=[],u={},f=s-e.length;typeof n=="number"&&(n>s-Math.max(2,o)?c.push(0):f=s-n);let h,p,b=!1,d=-1,y=-1,T=-1;i===Wi&&(d=Xs(t,d,e.length),d!==-1&&(f=d+l));for(let x;x=t[d+=1];){if(i===si&&x==="\\"){switch(y=d,t[d+1]){case"x":d+=3;break;case"u":d+=5;break;case"U":d+=9;break;default:d+=1}T=d}if(x===`
`)i===Wi&&(d=Xs(t,d,e.length)),f=d+e.length+l,h=void 0;else{if(x===" "&&p&&p!==" "&&p!==`
`&&p!=="	"){let m=t[d+1];m&&m!==" "&&m!==`
`&&m!=="	"&&(h=d)}if(d>=f)if(h)c.push(h),f=h+l,h=void 0;else if(i===si){for(;p===" "||p==="	";)p=x,x=t[d+=1],b=!0;let m=d>T+1?d-2:y-1;if(u[m])return t;c.push(m),u[m]=!0,f=m+l,h=void 0}else b=!0}p=x}if(b&&a&&a(),c.length===0)return t;r&&r();let g=t.slice(0,c[0]);for(let x=0;x<c.length;++x){let m=c[x],v=c[x+1]||t.length;m===0?g=`
${e}${t.slice(0,v)}`:(i===si&&u[m]&&(g+=`${t[m]}\\`),g+=`
${e}${t.slice(m+1,v)}`)}return g}function Xs(t,e,i){let n=e,s=e+1,o=t[s];for(;o===" "||o==="	";)if(e<s+i)o=t[++e];else{do o=t[++e];while(o&&o!==`
`);n=e,s=e+1,o=t[s]}return n}var Ui=(t,e)=>({indentAtStart:e?t.indent.length:t.indentAtStart,lineWidth:t.options.lineWidth,minContentWidth:t.options.minContentWidth}),ji=t=>/^(%|---|\.\.\.)/m.test(t);function Cr(t,e,i){if(!e||e<0)return!1;let n=e-i,s=t.length;if(s<=n)return!1;for(let o=0,r=0;o<s;++o)if(t[o]===`
`){if(o-r>n)return!0;if(r=o+1,s-r<=n)return!1}return!0}function ri(t,e){let i=JSON.stringify(t);if(e.options.doubleQuotedAsJSON)return i;let{implicitKey:n}=e,s=e.options.doubleQuotedMinMultiLineLength,o=e.indent||(ji(t)?"  ":""),r="",a=0;for(let l=0,c=i[l];c;c=i[++l])if(c===" "&&i[l+1]==="\\"&&i[l+2]==="n"&&(r+=i.slice(a,l)+"\\ ",l+=1,a=l,c="\\"),c==="\\")switch(i[l+1]){case"u":{r+=i.slice(a,l);let u=i.substr(l+2,4);switch(u){case"0000":r+="\\0";break;case"0007":r+="\\a";break;case"000b":r+="\\v";break;case"001b":r+="\\e";break;case"0085":r+="\\N";break;case"00a0":r+="\\_";break;case"2028":r+="\\L";break;case"2029":r+="\\P";break;default:u.substr(0,2)==="00"?r+="\\x"+u.substr(2):r+=i.substr(l,6)}l+=5,a=l+1}break;case"n":if(n||i[l+2]==='"'||i.length<s)l+=1;else{for(r+=i.slice(a,l)+`

`;i[l+2]==="\\"&&i[l+3]==="n"&&i[l+4]!=='"';)r+=`
`,l+=2;r+=o,i[l+2]===" "&&(r+="\\"),l+=1,a=l+1}break;default:l+=1}return r=a?r+i.slice(a):i,n?r:oi(r,o,si,Ui(e,!1))}function Gn(t,e){if(e.options.singleQuote===!1||e.implicitKey&&t.includes(`
`)||/[ \t]\n|\n[ \t]/.test(t))return ri(t,e);let i=e.indent||(ji(t)?"  ":""),n="'"+t.replace(/'/g,"''").replace(/\n+/g,`$&
${i}`)+"'";return e.implicitKey?n:oi(n,i,zn,Ui(e,!1))}function Ut(t,e){let{singleQuote:i}=e.options,n;if(i===!1)n=ri;else{let s=t.includes('"'),o=t.includes("'");s&&!o?n=Gn:o&&!s?n=ri:n=i?Gn:ri}return n(t,e)}var Wn;try{Wn=new RegExp(`(^|(?<!
))
+(?!
|$)`,"g")}catch{Wn=/\n+(?!\n|$)/g}function Yi({comment:t,type:e,value:i},n,s,o){let{blockQuote:r,commentString:a,lineWidth:l}=n.options;if(!r||/\n[\t ]+$/.test(i))return Ut(i,n);let c=n.indent||(n.forceBlockIndent||ji(i)?"  ":""),u=r==="literal"?!0:r==="folded"||e===D.BLOCK_FOLDED?!1:e===D.BLOCK_LITERAL?!0:!Cr(i,l,c.length);if(!i)return u?`|
`:`>
`;let f,h;for(h=i.length;h>0;--h){let v=i[h-1];if(v!==`
`&&v!=="	"&&v!==" ")break}let p=i.substring(h),b=p.indexOf(`
`);b===-1?f="-":i===p||b!==p.length-1?(f="+",o&&o()):f="",p&&(i=i.slice(0,-p.length),p[p.length-1]===`
`&&(p=p.slice(0,-1)),p=p.replace(Wn,`$&${c}`));let d=!1,y,T=-1;for(y=0;y<i.length;++y){let v=i[y];if(v===" ")d=!0;else if(v===`
`)T=y;else break}let g=i.substring(0,T<y?T+1:y);g&&(i=i.substring(g.length),g=g.replace(/\n+/g,`$&${c}`));let m=(d?c?"2":"1":"")+f;if(t&&(m+=" "+a(t.replace(/ ?[\r\n]+/g," ")),s&&s()),!u){let v=i.replace(/\n+/g,`
$&`).replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g,"$1$2").replace(/\n+/g,`$&${c}`),w=!1,S=Ui(n,!0);r!=="folded"&&e!==D.BLOCK_FOLDED&&(S.onOverflow=()=>{w=!0});let k=oi(`${g}${v}${p}`,c,Wi,S);if(!w)return`>${m}
${c}${k}`}return i=i.replace(/\n+/g,`$&${c}`),`|${m}
${c}${g}${i}${p}`}function Ir(t,e,i,n){let{type:s,value:o}=t,{actualString:r,implicitKey:a,indent:l,indentStep:c,inFlow:u}=e;if(a&&o.includes(`
`)||u&&/[[\]{},]/.test(o))return Ut(o,e);if(/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(o))return a||u||!o.includes(`
`)?Ut(o,e):Yi(t,e,i,n);if(!a&&!u&&s!==D.PLAIN&&o.includes(`
`))return Yi(t,e,i,n);if(ji(o)){if(l==="")return e.forceBlockIndent=!0,Yi(t,e,i,n);if(a&&l===c)return Ut(o,e)}let f=o.replace(/\n+/g,`$&
${l}`);if(r){let h=d=>d.default&&d.tag!=="tag:yaml.org,2002:str"&&d.test?.test(f),{compat:p,tags:b}=e.doc.schema;if(b.some(h)||p?.some(h))return Ut(o,e)}return a?f:oi(f,l,zn,Ui(e,!1))}function It(t,e,i,n){let{implicitKey:s,inFlow:o}=e,r=typeof t.value=="string"?t:Object.assign({},t,{value:String(t.value)}),{type:a}=t;a!==D.QUOTE_DOUBLE&&/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(r.value)&&(a=D.QUOTE_DOUBLE);let l=u=>{switch(u){case D.BLOCK_FOLDED:case D.BLOCK_LITERAL:return s||o?Ut(r.value,e):Yi(r,e,i,n);case D.QUOTE_DOUBLE:return ri(r.value,e);case D.QUOTE_SINGLE:return Gn(r.value,e);case D.PLAIN:return Ir(r,e,i,n);default:return null}},c=l(a);if(c===null){let{defaultKeyType:u,defaultStringType:f}=e.options,h=s&&u||f;if(c=l(h),c===null)throw new Error(`Unsupported default string type ${h}`)}return c}function Vi(t,e){let i=Object.assign({blockQuote:!0,commentString:qs,defaultKeyType:null,defaultStringType:"PLAIN",directives:null,doubleQuotedAsJSON:!1,doubleQuotedMinMultiLineLength:40,falseStr:"false",flowCollectionPadding:!0,indentSeq:!0,lineWidth:80,minContentWidth:20,nullStr:"null",simpleKeys:!1,singleQuote:null,trailingComma:!1,trueStr:"true",verifyAliasOrder:!0},t.schema.toStringOptions,e),n;switch(i.collectionStyle){case"block":n=!1;break;case"flow":n=!0;break;default:n=null}return{anchors:new Set,doc:t,flowCollectionPadding:i.flowCollectionPadding?" ":"",indent:"",indentStep:typeof i.indent=="number"?" ".repeat(i.indent):"  ",inFlow:n,options:i}}function Mr(t,e){if(e.tag){let s=t.filter(o=>o.tag===e.tag);if(s.length>0)return s.find(o=>o.format===e.format)??s[0]}let i,n;if(V(e)){n=e.value;let s=t.filter(o=>o.identify?.(n));if(s.length>1){let o=s.filter(r=>r.test);o.length>0&&(s=o)}i=s.find(o=>o.format===e.format)??s.find(o=>!o.format)}else n=e,i=t.find(s=>s.nodeClass&&n instanceof s.nodeClass);if(!i){let s=n?.constructor?.name??(n===null?"null":typeof n);throw new Error(`Tag not resolved for ${s} value`)}return i}function Br(t,e,{anchors:i,doc:n}){if(!n.directives)return"";let s=[],o=(V(t)||ee(t))&&t.anchor;o&&Fi(o)&&(i.add(o),s.push(`&${o}`));let r=t.tag??(e.default?null:e.tag);return r&&s.push(n.directives.tagString(r)),s.join(" ")}function bt(t,e,i,n){if(K(t))return t.toString(e,i,n);if(Ke(t)){if(e.doc.directives)return t.toString(e);if(e.resolvedAliases?.has(t))throw new TypeError("Cannot stringify circular structure without alias nodes");e.resolvedAliases?e.resolvedAliases.add(t):e.resolvedAliases=new Set([t]),t=t.resolve(e.doc)}let s,o=q(t)?t:e.doc.createNode(t,{onTagObj:l=>s=l});s??(s=Mr(e.doc.schema.tags,o));let r=Br(o,s,e);r.length>0&&(e.indentAtStart=(e.indentAtStart??0)+r.length+1);let a=typeof s.stringify=="function"?s.stringify(o,e,i,n):V(o)?It(o,e,i,n):o.toString(e,i,n);return r?V(o)||a[0]==="{"||a[0]==="["?`${r} ${a}`:`${r}
${e.indent}${a}`:a}function Js({key:t,value:e},i,n,s){let{allNullValues:o,doc:r,indent:a,indentStep:l,options:{commentString:c,indentSeq:u,simpleKeys:f}}=i,h=q(t)&&t.comment||null;if(f){if(h)throw new Error("With simple keys, key nodes cannot have comments");if(ee(t)||!q(t)&&typeof t=="object"){let S="With simple keys, collection cannot be used as a key value";throw new Error(S)}}let p=!f&&(!t||h&&e==null&&!i.inFlow||ee(t)||(V(t)?t.type===D.BLOCK_FOLDED||t.type===D.BLOCK_LITERAL:typeof t=="object"));i=Object.assign({},i,{allNullValues:!1,implicitKey:!p&&(f||!o),indent:a+l});let b=!1,d=!1,y=bt(t,i,()=>b=!0,()=>d=!0);if(!p&&!i.inFlow&&y.length>1024){if(f)throw new Error("With simple keys, single line scalar must not span more than 1024 characters");p=!0}if(i.inFlow){if(o||e==null)return b&&n&&n(),y===""?"?":p?`? ${y}`:y}else if(o&&!f||e==null&&p)return y=`? ${y}`,h&&!b?y+=at(y,i.indent,c(h)):d&&s&&s(),y;b&&(h=null),p?(h&&(y+=at(y,i.indent,c(h))),y=`? ${y}
${a}:`):(y=`${y}:`,h&&(y+=at(y,i.indent,c(h))));let T,g,x;q(e)?(T=!!e.spaceBefore,g=e.commentBefore,x=e.comment):(T=!1,g=null,x=null,e&&typeof e=="object"&&(e=r.createNode(e))),i.implicitKey=!1,!p&&!h&&V(e)&&(i.indentAtStart=y.length+1),d=!1,!u&&l.length>=2&&!i.inFlow&&!p&&Je(e)&&!e.flow&&!e.tag&&!e.anchor&&(i.indent=i.indent.substring(2));let m=!1,v=bt(e,i,()=>m=!0,()=>d=!0),w=" ";if(h||T||g){if(w=T?`
`:"",g){let S=c(g);w+=`
${Ue(S,i.indent)}`}v===""&&!i.inFlow?w===`
`&&x&&(w=`

`):w+=`
${i.indent}`}else if(!p&&ee(e)){let S=v[0],k=v.indexOf(`
`),$=k!==-1,E=i.inFlow??e.flow??e.items.length===0;if($||!E){let B=!1;if($&&(S==="&"||S==="!")){let C=v.indexOf(" ");S==="&"&&C!==-1&&C<k&&v[C+1]==="!"&&(C=v.indexOf(" ",C+1)),(C===-1||k<C)&&(B=!0)}B||(w=`
${i.indent}`)}}else(v===""||v[0]===`
`)&&(w="");return y+=w+v,i.inFlow?m&&n&&n():x&&!m?y+=at(y,i.indent,c(x)):d&&s&&s(),y}function Ki(t,e){(t==="debug"||t==="warn")&&console.warn(e)}var qi="<<",Qe={identify:t=>t===qi||typeof t=="symbol"&&t.description===qi,default:"key",tag:"tag:yaml.org,2002:merge",test:/^<<$/,resolve:()=>Object.assign(new D(Symbol(qi)),{addToJSMap:Un}),stringify:()=>qi},Qs=(t,e)=>(Qe.identify(e)||V(e)&&(!e.type||e.type===D.PLAIN)&&Qe.identify(e.value))&&t?.doc.schema.tags.some(i=>i.tag===Qe.tag&&i.default);function Un(t,e,i){let n=Zs(t,i);if(Je(n))for(let s of n.items)Yn(t,e,s);else if(Array.isArray(n))for(let s of n)Yn(t,e,s);else Yn(t,e,n)}function Yn(t,e,i){let n=Zs(t,i);if(!Xe(n))throw new Error("Merge sources must be maps or map aliases");let s=n.toJSON(null,t,Map);for(let[o,r]of s)e instanceof Map?e.has(o)||e.set(o,r):e instanceof Set?e.add(o):Object.prototype.hasOwnProperty.call(e,o)||Object.defineProperty(e,o,{value:r,writable:!0,enumerable:!0,configurable:!0});return e}function Zs(t,e){return t&&Ke(e)?e.resolve(t.doc,t):e}function Xi(t,e,{key:i,value:n}){if(q(i)&&i.addToJSMap)i.addToJSMap(t,e,n);else if(Qs(t,i))Un(t,e,n);else{let s=Ee(i,"",t);if(e instanceof Map)e.set(s,Ee(n,s,t));else if(e instanceof Set)e.add(s);else{let o=Rr(i,s,t),r=Ee(n,o,t);o in e?Object.defineProperty(e,o,{value:r,writable:!0,enumerable:!0,configurable:!0}):e[o]=r}}return e}function Rr(t,e,i){if(e===null)return"";if(typeof e!="object")return String(e);if(q(t)&&i?.doc){let n=Vi(i.doc,{});n.anchors=new Set;for(let o of i.anchors.keys())n.anchors.add(o.anchor);n.inFlow=!0,n.inStringifyKey=!0;let s=t.toString(n);if(!i.mapKeyWarned){let o=JSON.stringify(s);o.length>40&&(o=o.substring(0,36)+'..."'),Ki(i.doc.options.logLevel,`Keys with collection values will be stringified due to JS Object restrictions: ${o}. Set mapAsMap: true to use object keys.`),i.mapKeyWarned=!0}return s}return JSON.stringify(e)}function jt(t,e,i){let n=gt(t,void 0,i),s=gt(e,void 0,i);return new pe(n,s)}var pe=class t{constructor(e,i=null){Object.defineProperty(this,De,{value:_n}),this.key=e,this.value=i}clone(e){let{key:i,value:n}=this;return q(i)&&(i=i.clone(e)),q(n)&&(n=n.clone(e)),new t(i,n)}toJSON(e,i){let n=i?.mapAsMap?new Map:{};return Xi(i,n,this)}toString(e,i,n){return e?.doc?Js(this,e,i,n):JSON.stringify(this)}};function Qi(t,e,i){return(e.inFlow??t.flow?Nr:Or)(t,e,i)}function Or({comment:t,items:e},i,{blockItemPrefix:n,flowChars:s,itemIndent:o,onChompKeep:r,onComment:a}){let{indent:l,options:{commentString:c}}=i,u=Object.assign({},i,{indent:o,type:null}),f=!1,h=[];for(let b=0;b<e.length;++b){let d=e[b],y=null;if(q(d))!f&&d.spaceBefore&&h.push(""),Ji(i,h,d.commentBefore,f),d.comment&&(y=d.comment);else if(K(d)){let g=q(d.key)?d.key:null;g&&(!f&&g.spaceBefore&&h.push(""),Ji(i,h,g.commentBefore,f))}f=!1;let T=bt(d,u,()=>y=null,()=>f=!0);y&&(T+=at(T,o,c(y))),f&&y&&(f=!1),h.push(n+T)}let p;if(h.length===0)p=s.start+s.end;else{p=h[0];for(let b=1;b<h.length;++b){let d=h[b];p+=d?`
${l}${d}`:`
`}}return t?(p+=`
`+Ue(c(t),l),a&&a()):f&&r&&r(),p}function Nr({items:t},e,{flowChars:i,itemIndent:n}){let{indent:s,indentStep:o,flowCollectionPadding:r,options:{commentString:a}}=e;n+=o;let l=Object.assign({},e,{indent:n,inFlow:!0,type:null}),c=!1,u=0,f=[];for(let b=0;b<t.length;++b){let d=t[b],y=null;if(q(d))d.spaceBefore&&f.push(""),Ji(e,f,d.commentBefore,!1),d.comment&&(y=d.comment);else if(K(d)){let g=q(d.key)?d.key:null;g&&(g.spaceBefore&&f.push(""),Ji(e,f,g.commentBefore,!1),g.comment&&(c=!0));let x=q(d.value)?d.value:null;x?(x.comment&&(y=x.comment),x.commentBefore&&(c=!0)):d.value==null&&g?.comment&&(y=g.comment)}y&&(c=!0);let T=bt(d,l,()=>y=null);c||(c=f.length>u||T.includes(`
`)),b<t.length-1?T+=",":e.options.trailingComma&&(e.options.lineWidth>0&&(c||(c=f.reduce((g,x)=>g+x.length+2,2)+(T.length+2)>e.options.lineWidth)),c&&(T+=",")),y&&(T+=at(T,n,a(y))),f.push(T),u=f.length}let{start:h,end:p}=i;if(f.length===0)return h+p;if(!c){let b=f.reduce((d,y)=>d+y.length+2,2);c=e.options.lineWidth>0&&b>e.options.lineWidth}if(c){let b=h;for(let d of f)b+=d?`
${o}${s}${d}`:`
`;return`${b}
${s}${p}`}else return`${h}${r}${f.join(" ")}${r}${p}`}function Ji({indent:t,options:{commentString:e}},i,n,s){if(n&&s&&(n=n.replace(/^\n+/,"")),n){let o=Ue(e(n),t);i.push(o.trimStart())}}function kt(t,e){let i=V(e)?e.value:e;for(let n of t)if(K(n)&&(n.key===e||n.key===i||V(n.key)&&n.key.value===i))return n}var xe=class extends Wt{static get tagName(){return"tag:yaml.org,2002:map"}constructor(e){super(Ve,e),this.items=[]}static from(e,i,n){let{keepUndefined:s,replacer:o}=n,r=new this(e),a=(l,c)=>{if(typeof o=="function")c=o.call(i,l,c);else if(Array.isArray(o)&&!o.includes(l))return;(c!==void 0||s)&&r.items.push(jt(l,c,n))};if(i instanceof Map)for(let[l,c]of i)a(l,c);else if(i&&typeof i=="object")for(let l of Object.keys(i))a(l,i[l]);return typeof e.sortMapEntries=="function"&&r.items.sort(e.sortMapEntries),r}add(e,i){let n;K(e)?n=e:!e||typeof e!="object"||!("key"in e)?n=new pe(e,e?.value):n=new pe(e.key,e.value);let s=kt(this.items,n.key),o=this.schema?.sortMapEntries;if(s){if(!i)throw new Error(`Key ${n.key} already set`);V(s.value)&&Gi(n.value)?s.value.value=n.value:s.value=n.value}else if(o){let r=this.items.findIndex(a=>o(n,a)<0);r===-1?this.items.push(n):this.items.splice(r,0,n)}else this.items.push(n)}delete(e){let i=kt(this.items,e);return i?this.items.splice(this.items.indexOf(i),1).length>0:!1}get(e,i){let s=kt(this.items,e)?.value;return(!i&&V(s)?s.value:s)??void 0}has(e){return!!kt(this.items,e)}set(e,i){this.add(new pe(e,i),!0)}toJSON(e,i,n){let s=n?new n:i?.mapAsMap?new Map:{};i?.onCreate&&i.onCreate(s);for(let o of this.items)Xi(i,s,o);return s}toString(e,i,n){if(!e)return JSON.stringify(this);for(let s of this.items)if(!K(s))throw new Error(`Map items must all be pairs; found ${JSON.stringify(s)} instead`);return!e.allNullValues&&this.hasAllNullValues(!1)&&(e=Object.assign({},e,{allNullValues:!0})),Qi(this,e,{blockItemPrefix:"",flowChars:{start:"{",end:"}"},itemIndent:e.indent||"",onChompKeep:n,onComment:i})}};var Ze={collection:"map",default:!0,nodeClass:xe,tag:"tag:yaml.org,2002:map",resolve(t,e){return Xe(t)||e("Expected a mapping for this tag"),t},createNode:(t,e,i)=>xe.from(t,e,i)};var Ne=class extends Wt{static get tagName(){return"tag:yaml.org,2002:seq"}constructor(e){super(ht,e),this.items=[]}add(e){this.items.push(e)}delete(e){let i=Zi(e);return typeof i!="number"?!1:this.items.splice(i,1).length>0}get(e,i){let n=Zi(e);if(typeof n!="number")return;let s=this.items[n];return!i&&V(s)?s.value:s}has(e){let i=Zi(e);return typeof i=="number"&&i<this.items.length}set(e,i){let n=Zi(e);if(typeof n!="number")throw new Error(`Expected a valid index, not ${e}.`);let s=this.items[n];V(s)&&Gi(i)?s.value=i:this.items[n]=i}toJSON(e,i){let n=[];i?.onCreate&&i.onCreate(n);let s=0;for(let o of this.items)n.push(Ee(o,String(s++),i));return n}toString(e,i,n){return e?Qi(this,e,{blockItemPrefix:"- ",flowChars:{start:"[",end:"]"},itemIndent:(e.indent||"")+"  ",onChompKeep:n,onComment:i}):JSON.stringify(this)}static from(e,i,n){let{replacer:s}=n,o=new this(e);if(i&&Symbol.iterator in Object(i)){let r=0;for(let a of i){if(typeof s=="function"){let l=i instanceof Set?a:String(r++);a=s.call(i,l,a)}o.items.push(gt(a,void 0,n))}}return o}};function Zi(t){let e=V(t)?t.value:t;return e&&typeof e=="string"&&(e=Number(e)),typeof e=="number"&&Number.isInteger(e)&&e>=0?e:null}var et={collection:"seq",default:!0,nodeClass:Ne,tag:"tag:yaml.org,2002:seq",resolve(t,e){return Je(t)||e("Expected a sequence for this tag"),t},createNode:(t,e,i)=>Ne.from(t,e,i)};var Tt={identify:t=>typeof t=="string",default:!0,tag:"tag:yaml.org,2002:str",resolve:t=>t,stringify(t,e,i,n){return e=Object.assign({actualString:!0},e),It(t,e,i,n)}};var Mt={identify:t=>t==null,createNode:()=>new D(null),default:!0,tag:"tag:yaml.org,2002:null",test:/^(?:~|[Nn]ull|NULL)?$/,resolve:()=>new D(null),stringify:({source:t},e)=>typeof t=="string"&&Mt.test.test(t)?t:e.options.nullStr};var li={identify:t=>typeof t=="boolean",default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,resolve:t=>new D(t[0]==="t"||t[0]==="T"),stringify({source:t,value:e},i){if(t&&li.test.test(t)){let n=t[0]==="t"||t[0]==="T";if(e===n)return t}return e?i.options.trueStr:i.options.falseStr}};function Pe({format:t,minFractionDigits:e,tag:i,value:n}){if(typeof n=="bigint")return String(n);let s=typeof n=="number"?n:Number(n);if(!isFinite(s))return isNaN(s)?".nan":s<0?"-.inf":".inf";let o=Object.is(n,-0)?"-0":JSON.stringify(n);if(!t&&e&&(!i||i==="tag:yaml.org,2002:float")&&/^-?\d/.test(o)&&!o.includes("e")){let r=o.indexOf(".");r<0&&(r=o.length,o+=".");let a=e-(o.length-r-1);for(;a-- >0;)o+="0"}return o}var en={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,resolve:t=>t.slice(-3).toLowerCase()==="nan"?NaN:t[0]==="-"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,stringify:Pe},tn={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"EXP",test:/^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,resolve:t=>parseFloat(t),stringify(t){let e=Number(t.value);return isFinite(e)?e.toExponential():Pe(t)}},nn={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,resolve(t){let e=new D(parseFloat(t)),i=t.indexOf(".");return i!==-1&&t[t.length-1]==="0"&&(e.minFractionDigits=t.length-i-1),e},stringify:Pe};var sn=t=>typeof t=="bigint"||Number.isInteger(t),jn=(t,e,i,{intAsBigInt:n})=>n?BigInt(t):parseInt(t.substring(e),i);function eo(t,e,i){let{value:n}=t;return sn(n)&&n>=0?i+n.toString(e):Pe(t)}var on={identify:t=>sn(t)&&t>=0,default:!0,tag:"tag:yaml.org,2002:int",format:"OCT",test:/^0o[0-7]+$/,resolve:(t,e,i)=>jn(t,2,8,i),stringify:t=>eo(t,8,"0o")},rn={identify:sn,default:!0,tag:"tag:yaml.org,2002:int",test:/^[-+]?[0-9]+$/,resolve:(t,e,i)=>jn(t,0,10,i),stringify:Pe},ln={identify:t=>sn(t)&&t>=0,default:!0,tag:"tag:yaml.org,2002:int",format:"HEX",test:/^0x[0-9a-fA-F]+$/,resolve:(t,e,i)=>jn(t,2,16,i),stringify:t=>eo(t,16,"0x")};var to=[Ze,et,Tt,Mt,li,on,rn,ln,en,tn,nn];function io(t){return typeof t=="bigint"||Number.isInteger(t)}var an=({value:t})=>JSON.stringify(t),Pr=[{identify:t=>typeof t=="string",default:!0,tag:"tag:yaml.org,2002:str",resolve:t=>t,stringify:an},{identify:t=>t==null,createNode:()=>new D(null),default:!0,tag:"tag:yaml.org,2002:null",test:/^null$/,resolve:()=>null,stringify:an},{identify:t=>typeof t=="boolean",default:!0,tag:"tag:yaml.org,2002:bool",test:/^true$|^false$/,resolve:t=>t==="true",stringify:an},{identify:io,default:!0,tag:"tag:yaml.org,2002:int",test:/^-?(?:0|[1-9][0-9]*)$/,resolve:(t,e,{intAsBigInt:i})=>i?BigInt(t):parseInt(t,10),stringify:({value:t})=>io(t)?t.toString():JSON.stringify(t)},{identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,resolve:t=>parseFloat(t),stringify:an}],Dr={default:!0,tag:"",test:/^/,resolve(t,e){return e(`Unresolved plain scalar ${JSON.stringify(t)}`),t}},no=[Ze,et].concat(Pr,Dr);var ai={identify:t=>t instanceof Uint8Array,default:!1,tag:"tag:yaml.org,2002:binary",resolve(t,e){if(typeof atob=="function"){let i=atob(t.replace(/[\n\r]/g,"")),n=new Uint8Array(i.length);for(let s=0;s<i.length;++s)n[s]=i.charCodeAt(s);return n}else return e("This environment does not support reading binary tags; either Buffer or atob is required"),t},stringify({comment:t,type:e,value:i},n,s,o){if(!i)return"";let r=i,a;if(typeof btoa=="function"){let l="";for(let c=0;c<r.length;++c)l+=String.fromCharCode(r[c]);a=btoa(l)}else throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");if(e??(e=D.BLOCK_LITERAL),e!==D.QUOTE_DOUBLE){let l=Math.max(n.options.lineWidth-n.indent.length,n.options.minContentWidth),c=Math.ceil(a.length/l),u=new Array(c);for(let f=0,h=0;f<c;++f,h+=l)u[f]=a.substr(h,l);a=u.join(e===D.BLOCK_LITERAL?`
`:" ")}return It({comment:t,type:e,value:a},n,s,o)}};function Vn(t,e){if(Je(t))for(let i=0;i<t.items.length;++i){let n=t.items[i];if(!K(n)){if(Xe(n)){n.items.length>1&&e("Each pair must have its own sequence indicator");let s=n.items[0]||new pe(new D(null));if(n.commentBefore&&(s.key.commentBefore=s.key.commentBefore?`${n.commentBefore}
${s.key.commentBefore}`:n.commentBefore),n.comment){let o=s.value??s.key;o.comment=o.comment?`${n.comment}
${o.comment}`:n.comment}n=s}t.items[i]=K(n)?n:new pe(n)}}else e("Expected a sequence for this tag");return t}function Kn(t,e,i){let{replacer:n}=i,s=new Ne(t);s.tag="tag:yaml.org,2002:pairs";let o=0;if(e&&Symbol.iterator in Object(e))for(let r of e){typeof n=="function"&&(r=n.call(e,String(o++),r));let a,l;if(Array.isArray(r))if(r.length===2)a=r[0],l=r[1];else throw new TypeError(`Expected [key, value] tuple: ${r}`);else if(r&&r instanceof Object){let c=Object.keys(r);if(c.length===1)a=c[0],l=r[a];else throw new TypeError(`Expected tuple with one key, not ${c.length} keys`)}else a=r;s.items.push(jt(a,l,i))}return s}var ci={collection:"seq",default:!1,tag:"tag:yaml.org,2002:pairs",resolve:Vn,createNode:Kn};var Vt=class t extends Ne{constructor(){super(),this.add=xe.prototype.add.bind(this),this.delete=xe.prototype.delete.bind(this),this.get=xe.prototype.get.bind(this),this.has=xe.prototype.has.bind(this),this.set=xe.prototype.set.bind(this),this.tag=t.tag}toJSON(e,i){if(!i)return super.toJSON(e);let n=new Map;i?.onCreate&&i.onCreate(n);for(let s of this.items){let o,r;if(K(s)?(o=Ee(s.key,"",i),r=Ee(s.value,o,i)):o=Ee(s,"",i),n.has(o))throw new Error("Ordered maps must not include duplicate keys");n.set(o,r)}return n}static from(e,i,n){let s=Kn(e,i,n),o=new this;return o.items=s.items,o}};Vt.tag="tag:yaml.org,2002:omap";var ui={collection:"seq",identify:t=>t instanceof Map,nodeClass:Vt,default:!1,tag:"tag:yaml.org,2002:omap",resolve(t,e){let i=Vn(t,e),n=[];for(let{key:s}of i.items)V(s)&&(n.includes(s.value)?e(`Ordered maps must not include duplicate keys: ${s.value}`):n.push(s.value));return Object.assign(new Vt,i)},createNode:(t,e,i)=>Vt.from(t,e,i)};function so({value:t,source:e},i){return e&&(t?qn:Xn).test.test(e)?e:t?i.options.trueStr:i.options.falseStr}var qn={identify:t=>t===!0,default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,resolve:()=>new D(!0),stringify:so},Xn={identify:t=>t===!1,default:!0,tag:"tag:yaml.org,2002:bool",test:/^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,resolve:()=>new D(!1),stringify:so};var oo={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,resolve:t=>t.slice(-3).toLowerCase()==="nan"?NaN:t[0]==="-"?Number.NEGATIVE_INFINITY:Number.POSITIVE_INFINITY,stringify:Pe},ro={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"EXP",test:/^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,resolve:t=>parseFloat(t.replace(/_/g,"")),stringify(t){let e=Number(t.value);return isFinite(e)?e.toExponential():Pe(t)}},lo={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",test:/^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,resolve(t){let e=new D(parseFloat(t.replace(/_/g,""))),i=t.indexOf(".");if(i!==-1){let n=t.substring(i+1).replace(/_/g,"");n[n.length-1]==="0"&&(e.minFractionDigits=n.length)}return e},stringify:Pe};var fi=t=>typeof t=="bigint"||Number.isInteger(t);function cn(t,e,i,{intAsBigInt:n}){let s=t[0];if((s==="-"||s==="+")&&(e+=1),t=t.substring(e).replace(/_/g,""),n){switch(i){case 2:t=`0b${t}`;break;case 8:t=`0o${t}`;break;case 16:t=`0x${t}`;break}let r=BigInt(t);return s==="-"?BigInt(-1)*r:r}let o=parseInt(t,i);return s==="-"?-1*o:o}function Jn(t,e,i){let{value:n}=t;if(fi(n)){let s=n.toString(e);return n<0?"-"+i+s.substr(1):i+s}return Pe(t)}var ao={identify:fi,default:!0,tag:"tag:yaml.org,2002:int",format:"BIN",test:/^[-+]?0b[0-1_]+$/,resolve:(t,e,i)=>cn(t,2,2,i),stringify:t=>Jn(t,2,"0b")},co={identify:fi,default:!0,tag:"tag:yaml.org,2002:int",format:"OCT",test:/^[-+]?0[0-7_]+$/,resolve:(t,e,i)=>cn(t,1,8,i),stringify:t=>Jn(t,8,"0")},uo={identify:fi,default:!0,tag:"tag:yaml.org,2002:int",test:/^[-+]?[0-9][0-9_]*$/,resolve:(t,e,i)=>cn(t,0,10,i),stringify:Pe},fo={identify:fi,default:!0,tag:"tag:yaml.org,2002:int",format:"HEX",test:/^[-+]?0x[0-9a-fA-F_]+$/,resolve:(t,e,i)=>cn(t,2,16,i),stringify:t=>Jn(t,16,"0x")};var Kt=class t extends xe{constructor(e){super(e),this.tag=t.tag}add(e){let i;K(e)?i=e:e&&typeof e=="object"&&"key"in e&&"value"in e&&e.value===null?i=new pe(e.key,null):i=new pe(e,null),kt(this.items,i.key)||this.items.push(i)}get(e,i){let n=kt(this.items,e);return!i&&K(n)?V(n.key)?n.key.value:n.key:n}set(e,i){if(typeof i!="boolean")throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof i}`);let n=kt(this.items,e);n&&!i?this.items.splice(this.items.indexOf(n),1):!n&&i&&this.items.push(new pe(e))}toJSON(e,i){return super.toJSON(e,i,Set)}toString(e,i,n){if(!e)return JSON.stringify(this);if(this.hasAllNullValues(!0))return super.toString(Object.assign({},e,{allNullValues:!0}),i,n);throw new Error("Set items must all have null values")}static from(e,i,n){let{replacer:s}=n,o=new this(e);if(i&&Symbol.iterator in Object(i))for(let r of i)typeof s=="function"&&(r=s.call(i,r,r)),o.items.push(jt(r,null,n));return o}};Kt.tag="tag:yaml.org,2002:set";var di={collection:"map",identify:t=>t instanceof Set,nodeClass:Kt,default:!1,tag:"tag:yaml.org,2002:set",createNode:(t,e,i)=>Kt.from(t,e,i),resolve(t,e){if(Xe(t)){if(t.hasAllNullValues(!0))return Object.assign(new Kt,t);e("Set items must all have null values")}else e("Expected a mapping for this tag");return t}};function Qn(t,e){let i=t[0],n=i==="-"||i==="+"?t.substring(1):t,s=r=>e?BigInt(r):Number(r),o=n.replace(/_/g,"").split(":").reduce((r,a)=>r*s(60)+s(a),s(0));return i==="-"?s(-1)*o:o}function mo(t){let{value:e}=t,i=r=>r;if(typeof e=="bigint")i=r=>BigInt(r);else if(isNaN(e)||!isFinite(e))return Pe(t);let n="";e<0&&(n="-",e*=i(-1));let s=i(60),o=[e%s];return e<60?o.unshift(0):(e=(e-o[0])/s,o.unshift(e%s),e>=60&&(e=(e-o[0])/s,o.unshift(e))),n+o.map(r=>String(r).padStart(2,"0")).join(":").replace(/000000\d*$/,"")}var un={identify:t=>typeof t=="bigint"||Number.isInteger(t),default:!0,tag:"tag:yaml.org,2002:int",format:"TIME",test:/^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,resolve:(t,e,{intAsBigInt:i})=>Qn(t,i),stringify:mo},fn={identify:t=>typeof t=="number",default:!0,tag:"tag:yaml.org,2002:float",format:"TIME",test:/^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,resolve:t=>Qn(t,!1),stringify:mo},qt={identify:t=>t instanceof Date,default:!0,tag:"tag:yaml.org,2002:timestamp",test:RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),resolve(t){let e=t.match(qt.test);if(!e)throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");let[,i,n,s,o,r,a]=e.map(Number),l=e[7]?Number((e[7]+"00").substr(1,3)):0,c=Date.UTC(i,n-1,s,o||0,r||0,a||0,l),u=e[8];if(u&&u!=="Z"){let f=Qn(u,!1);Math.abs(f)<30&&(f*=60),c-=6e4*f}return new Date(c)},stringify:({value:t})=>t?.toISOString().replace(/(T00:00:00)?\.000Z$/,"")??""};var Zn=[Ze,et,Tt,Mt,qn,Xn,ao,co,uo,fo,oo,ro,lo,ai,Qe,ui,ci,di,un,fn,qt];var ho=new Map([["core",to],["failsafe",[Ze,et,Tt]],["json",no],["yaml11",Zn],["yaml-1.1",Zn]]),po={binary:ai,bool:li,float:nn,floatExp:tn,floatNaN:en,floatTime:fn,int:rn,intHex:ln,intOct:on,intTime:un,map:Ze,merge:Qe,null:Mt,omap:ui,pairs:ci,seq:et,set:di,timestamp:qt},go={"tag:yaml.org,2002:binary":ai,"tag:yaml.org,2002:merge":Qe,"tag:yaml.org,2002:omap":ui,"tag:yaml.org,2002:pairs":ci,"tag:yaml.org,2002:set":di,"tag:yaml.org,2002:timestamp":qt};function dn(t,e,i){let n=ho.get(e);if(n&&!t)return i&&!n.includes(Qe)?n.concat(Qe):n.slice();let s=n;if(!s)if(Array.isArray(t))s=[];else{let o=Array.from(ho.keys()).filter(r=>r!=="yaml11").map(r=>JSON.stringify(r)).join(", ");throw new Error(`Unknown schema "${e}"; use one of ${o} or define customTags array`)}if(Array.isArray(t))for(let o of t)s=s.concat(o);else typeof t=="function"&&(s=t(s.slice()));return i&&(s=s.concat(Qe)),s.reduce((o,r)=>{let a=typeof r=="string"?po[r]:r;if(!a){let l=JSON.stringify(r),c=Object.keys(po).map(u=>JSON.stringify(u)).join(", ");throw new Error(`Unknown custom tag ${l}; use one of ${c}`)}return o.includes(a)||o.push(a),o},[])}var _r=(t,e)=>t.key<e.key?-1:t.key>e.key?1:0,mi=class t{constructor({compat:e,customTags:i,merge:n,resolveKnownTags:s,schema:o,sortMapEntries:r,toStringDefaults:a}){this.compat=Array.isArray(e)?dn(e,"compat"):e?dn(null,e):null,this.name=typeof o=="string"&&o||"core",this.knownTags=s?go:{},this.tags=dn(i,this.name,n),this.toStringOptions=a??null,Object.defineProperty(this,Ve,{value:Ze}),Object.defineProperty(this,We,{value:Tt}),Object.defineProperty(this,ht,{value:et}),this.sortMapEntries=typeof r=="function"?r:r===!0?_r:null}clone(){let e=Object.create(t.prototype,Object.getOwnPropertyDescriptors(this));return e.tags=this.tags.slice(),e}};function bo(t,e){let i=[],n=e.directives===!0;if(e.directives!==!1&&t.directives){let l=t.directives.toString(t);l?(i.push(l),n=!0):t.directives.docStart&&(n=!0)}n&&i.push("---");let s=Vi(t,e),{commentString:o}=s.options;if(t.commentBefore){i.length!==1&&i.unshift("");let l=o(t.commentBefore);i.unshift(Ue(l,""))}let r=!1,a=null;if(t.contents){if(q(t.contents)){if(t.contents.spaceBefore&&n&&i.push(""),t.contents.commentBefore){let u=o(t.contents.commentBefore);i.push(Ue(u,""))}s.forceBlockIndent=!!t.comment,a=t.contents.comment}let l=a?void 0:()=>r=!0,c=bt(t.contents,s,()=>a=null,l);a&&(c+=at(c,"",o(a))),(c[0]==="|"||c[0]===">")&&i[i.length-1]==="---"?i[i.length-1]=`--- ${c}`:i.push(c)}else i.push(bt(t.contents,s));if(t.directives?.docEnd)if(t.comment){let l=o(t.comment);l.includes(`
`)?(i.push("..."),i.push(Ue(l,""))):i.push(`... ${l}`)}else i.push("...");else{let l=t.comment;l&&r&&(l=l.replace(/^\n+/,"")),l&&((!r||a)&&i[i.length-1]!==""&&i.push(""),i.push(Ue(o(l),"")))}return i.join(`
`)+`
`}var yt=class t{constructor(e,i,n){this.commentBefore=null,this.comment=null,this.errors=[],this.warnings=[],Object.defineProperty(this,De,{value:Di});let s=null;typeof i=="function"||Array.isArray(i)?s=i:n===void 0&&i&&(n=i,i=void 0);let o=Object.assign({intAsBigInt:!1,keepSourceTokens:!1,logLevel:"warn",prettyErrors:!0,strict:!0,stringKeys:!1,uniqueKeys:!0,version:"1.2"},n);this.options=o;let{version:r}=o;n?._directives?(this.directives=n._directives.atDocument(),this.directives.yaml.explicit&&(r=this.directives.yaml.version)):this.directives=new lt({version:r}),this.setSchema(r,n),this.contents=e===void 0?null:this.createNode(e,s,n)}clone(){let e=Object.create(t.prototype,{[De]:{value:Di}});return e.commentBefore=this.commentBefore,e.comment=this.comment,e.errors=this.errors.slice(),e.warnings=this.warnings.slice(),e.options=Object.assign({},this.options),this.directives&&(e.directives=this.directives.clone()),e.schema=this.schema.clone(),e.contents=q(this.contents)?this.contents.clone(e.schema):this.contents,this.range&&(e.range=this.range.slice()),e}add(e){Xt(this.contents)&&this.contents.add(e)}addIn(e,i){Xt(this.contents)&&this.contents.addIn(e,i)}createAlias(e,i){if(!e.anchor){let n=Hn(this);e.anchor=!i||n.has(i)?Fn(i||"a",n):i}return new pt(e.anchor)}createNode(e,i,n){let s;if(typeof i=="function")e=i.call({"":e},"",e),s=i;else if(Array.isArray(i)){let y=g=>typeof g=="number"||g instanceof String||g instanceof Number,T=i.filter(y).map(String);T.length>0&&(i=i.concat(T)),s=i}else n===void 0&&i&&(n=i,i=void 0);let{aliasDuplicateObjects:o,anchorPrefix:r,flow:a,keepUndefined:l,onTagObj:c,tag:u}=n??{},{onAnchor:f,setAnchors:h,sourceObjects:p}=Ks(this,r||"a"),b={aliasDuplicateObjects:o??!0,keepUndefined:l??!1,onAnchor:f,onTagObj:c,replacer:s,schema:this.schema,sourceObjects:p},d=gt(e,u,b);return a&&ee(d)&&(d.flow=!0),h(),d}createPair(e,i,n={}){let s=this.createNode(e,null,n),o=this.createNode(i,null,n);return new pe(s,o)}delete(e){return Xt(this.contents)?this.contents.delete(e):!1}deleteIn(e){return Yt(e)?this.contents==null?!1:(this.contents=null,!0):Xt(this.contents)?this.contents.deleteIn(e):!1}get(e,i){return ee(this.contents)?this.contents.get(e,i):void 0}getIn(e,i){return Yt(e)?!i&&V(this.contents)?this.contents.value:this.contents:ee(this.contents)?this.contents.getIn(e,i):void 0}has(e){return ee(this.contents)?this.contents.has(e):!1}hasIn(e){return Yt(e)?this.contents!==void 0:ee(this.contents)?this.contents.hasIn(e):!1}set(e,i){this.contents==null?this.contents=ni(this.schema,[e],i):Xt(this.contents)&&this.contents.set(e,i)}setIn(e,i){Yt(e)?this.contents=i:this.contents==null?this.contents=ni(this.schema,Array.from(e),i):Xt(this.contents)&&this.contents.setIn(e,i)}setSchema(e,i={}){typeof e=="number"&&(e=String(e));let n;switch(e){case"1.1":this.directives?this.directives.yaml.version="1.1":this.directives=new lt({version:"1.1"}),n={resolveKnownTags:!1,schema:"yaml-1.1"};break;case"1.2":case"next":this.directives?this.directives.yaml.version=e:this.directives=new lt({version:e}),n={resolveKnownTags:!0,schema:"core"};break;case null:this.directives&&delete this.directives,n=null;break;default:{let s=JSON.stringify(e);throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${s}`)}}if(i.schema instanceof Object)this.schema=i.schema;else if(n)this.schema=new mi(Object.assign(n,i));else throw new Error("With a null YAML version, the { schema: Schema } option is required")}toJS({json:e,jsonArg:i,mapAsMap:n,maxAliasCount:s,onAnchor:o,reviver:r}={}){let a={anchors:new Map,doc:this,keep:!e,mapAsMap:n===!0,mapKeyWarned:!1,maxAliasCount:typeof s=="number"?s:100},l=Ee(this.contents,i??"",a);if(typeof o=="function")for(let{count:c,res:u}of a.anchors.values())o(u,c);return typeof r=="function"?wt(r,{"":l},"",l):l}toJSON(e,i){return this.toJS({json:!0,jsonArg:e,mapAsMap:!1,onAnchor:i})}toString(e={}){if(this.errors.length>0)throw new Error("Document with errors cannot be stringified");if("indent"in e&&(!Number.isInteger(e.indent)||Number(e.indent)<=0)){let i=JSON.stringify(e.indent);throw new Error(`"indent" option must be a positive integer, not ${i}`)}return bo(this,e)}};function Xt(t){if(ee(t))return!0;throw new Error("Expected a YAML collection as document contents")}var hi=class extends Error{constructor(e,i,n,s){super(),this.name=e,this.code=n,this.message=s,this.pos=i}},tt=class extends hi{constructor(e,i,n){super("YAMLParseError",e,i,n)}},pi=class extends hi{constructor(e,i,n){super("YAMLWarning",e,i,n)}},es=(t,e)=>i=>{if(i.pos[0]===-1)return;i.linePos=i.pos.map(a=>e.linePos(a));let{line:n,col:s}=i.linePos[0];i.message+=` at line ${n}, column ${s}`;let o=s-1,r=t.substring(e.lineStarts[n-1],e.lineStarts[n]).replace(/[\n\r]+$/,"");if(o>=60&&r.length>80){let a=Math.min(o-39,r.length-79);r="\u2026"+r.substring(a),o-=a-1}if(r.length>80&&(r=r.substring(0,79)+"\u2026"),n>1&&/^ *$/.test(r.substring(0,o))){let a=t.substring(e.lineStarts[n-2],e.lineStarts[n-1]);a.length>80&&(a=a.substring(0,79)+`\u2026
`),r=a+r}if(/[^ ]/.test(r)){let a=1,l=i.linePos[1];l?.line===n&&l.col>s&&(a=Math.max(1,Math.min(l.col-s,80-o)));let c=" ".repeat(o)+"^".repeat(a);i.message+=`:

${r}
${c}
`}};function ct(t,{flow:e,indicator:i,next:n,offset:s,onError:o,parentIndent:r,startOnNewline:a}){let l=!1,c=a,u=a,f="",h="",p=!1,b=!1,d=null,y=null,T=null,g=null,x=null,m=null,v=null;for(let k of t)switch(b&&(k.type!=="space"&&k.type!=="newline"&&k.type!=="comma"&&o(k.offset,"MISSING_CHAR","Tags and anchors must be separated from the next token by white space"),b=!1),d&&(c&&k.type!=="comment"&&k.type!=="newline"&&o(d,"TAB_AS_INDENT","Tabs are not allowed as indentation"),d=null),k.type){case"space":!e&&(i!=="doc-start"||n?.type!=="flow-collection")&&k.source.includes("	")&&(d=k),u=!0;break;case"comment":{u||o(k,"MISSING_CHAR","Comments must be separated from other tokens by white space characters");let $=k.source.substring(1)||" ";f?f+=h+$:f=$,h="",c=!1;break}case"newline":c?f?f+=k.source:(!m||i!=="seq-item-ind")&&(l=!0):h+=k.source,c=!0,p=!0,(y||T)&&(g=k),u=!0;break;case"anchor":y&&o(k,"MULTIPLE_ANCHORS","A node can have at most one anchor"),k.source.endsWith(":")&&o(k.offset+k.source.length-1,"BAD_ALIAS","Anchor ending in : is ambiguous",!0),y=k,v??(v=k.offset),c=!1,u=!1,b=!0;break;case"tag":{T&&o(k,"MULTIPLE_TAGS","A node can have at most one tag"),T=k,v??(v=k.offset),c=!1,u=!1,b=!0;break}case i:(y||T)&&o(k,"BAD_PROP_ORDER",`Anchors and tags must be after the ${k.source} indicator`),m&&o(k,"UNEXPECTED_TOKEN",`Unexpected ${k.source} in ${e??"collection"}`),m=k,c=i==="seq-item-ind"||i==="explicit-key-ind",u=!1;break;case"comma":if(e){x&&o(k,"UNEXPECTED_TOKEN",`Unexpected , in ${e}`),x=k,c=!1,u=!1;break}default:o(k,"UNEXPECTED_TOKEN",`Unexpected ${k.type} token`),c=!1,u=!1}let w=t[t.length-1],S=w?w.offset+w.source.length:s;return b&&n&&n.type!=="space"&&n.type!=="newline"&&n.type!=="comma"&&(n.type!=="scalar"||n.source!=="")&&o(n.offset,"MISSING_CHAR","Tags and anchors must be separated from the next token by white space"),d&&(c&&d.indent<=r||n?.type==="block-map"||n?.type==="block-seq")&&o(d,"TAB_AS_INDENT","Tabs are not allowed as indentation"),{comma:x,found:m,spaceBefore:l,comment:f,hasNewline:p,anchor:y,tag:T,newlineAfterProp:g,end:S,start:v??S}}function Lt(t){if(!t)return null;switch(t.type){case"alias":case"scalar":case"double-quoted-scalar":case"single-quoted-scalar":if(t.source.includes(`
`))return!0;if(t.end){for(let e of t.end)if(e.type==="newline")return!0}return!1;case"flow-collection":for(let e of t.items){for(let i of e.start)if(i.type==="newline")return!0;if(e.sep){for(let i of e.sep)if(i.type==="newline")return!0}if(Lt(e.key)||Lt(e.value))return!0}return!1;default:return!0}}function gi(t,e,i){if(e?.type==="flow-collection"){let n=e.end[0];n.indent===t&&(n.source==="]"||n.source==="}")&&Lt(e)&&i(n,"BAD_INDENT","Flow end indicator should be more indented than parent",!0)}}function mn(t,e,i){let{uniqueKeys:n}=t.options;if(n===!1)return!1;let s=typeof n=="function"?n:(o,r)=>o===r||V(o)&&V(r)&&o.value===r.value;return e.some(o=>s(o.key,i))}var yo="All mapping items must start at the same column";function xo({composeNode:t,composeEmptyNode:e},i,n,s,o){let r=o?.nodeClass??xe,a=new r(i.schema);i.atRoot&&(i.atRoot=!1);let l=n.offset,c=null;for(let u of n.items){let{start:f,key:h,sep:p,value:b}=u,d=ct(f,{indicator:"explicit-key-ind",next:h??p?.[0],offset:l,onError:s,parentIndent:n.indent,startOnNewline:!0}),y=!d.found;if(y){if(h&&(h.type==="block-seq"?s(l,"BLOCK_AS_IMPLICIT_KEY","A block sequence may not be used as an implicit map key"):"indent"in h&&h.indent!==n.indent&&s(l,"BAD_INDENT",yo)),!d.anchor&&!d.tag&&!p){c=d.end,d.comment&&(a.comment?a.comment+=`
`+d.comment:a.comment=d.comment);continue}(d.newlineAfterProp||Lt(h))&&s(h??f[f.length-1],"MULTILINE_IMPLICIT_KEY","Implicit keys need to be on a single line")}else d.found?.indent!==n.indent&&s(l,"BAD_INDENT",yo);i.atKey=!0;let T=d.end,g=h?t(i,h,d,s):e(i,T,f,null,d,s);i.schema.compat&&gi(n.indent,h,s),i.atKey=!1,mn(i,a.items,g)&&s(T,"DUPLICATE_KEY","Map keys must be unique");let x=ct(p??[],{indicator:"map-value-ind",next:b,offset:g.range[2],onError:s,parentIndent:n.indent,startOnNewline:!h||h.type==="block-scalar"});if(l=x.end,x.found){y&&(b?.type==="block-map"&&!x.hasNewline&&s(l,"BLOCK_AS_IMPLICIT_KEY","Nested mappings are not allowed in compact mappings"),i.options.strict&&d.start<x.found.offset-1024&&s(g.range,"KEY_OVER_1024_CHARS","The : indicator must be at most 1024 chars after the start of an implicit block mapping key"));let m=b?t(i,b,x,s):e(i,l,p,null,x,s);i.schema.compat&&gi(n.indent,b,s),l=m.range[2];let v=new pe(g,m);i.options.keepSourceTokens&&(v.srcToken=u),a.items.push(v)}else{y&&s(g.range,"MISSING_CHAR","Implicit map keys need to be followed by map values"),x.comment&&(g.comment?g.comment+=`
`+x.comment:g.comment=x.comment);let m=new pe(g);i.options.keepSourceTokens&&(m.srcToken=u),a.items.push(m)}}return c&&c<l&&s(c,"IMPOSSIBLE","Map comment with trailing content"),a.range=[n.offset,l,c??l],a}function So({composeNode:t,composeEmptyNode:e},i,n,s,o){let r=o?.nodeClass??Ne,a=new r(i.schema);i.atRoot&&(i.atRoot=!1),i.atKey&&(i.atKey=!1);let l=n.offset,c=null;for(let{start:u,value:f}of n.items){let h=ct(u,{indicator:"seq-item-ind",next:f,offset:l,onError:s,parentIndent:n.indent,startOnNewline:!0});if(!h.found)if(h.anchor||h.tag||f)f?.type==="block-seq"?s(h.end,"BAD_INDENT","All sequence items must start at the same column"):s(l,"MISSING_CHAR","Sequence item without - indicator");else{c=h.end,h.comment&&(a.comment=h.comment);continue}let p=f?t(i,f,h,s):e(i,h.end,u,null,h,s);i.schema.compat&&gi(n.indent,f,s),l=p.range[2],a.items.push(p)}return a.range=[n.offset,l,c??l],a}function ut(t,e,i,n){let s="";if(t){let o=!1,r="";for(let a of t){let{source:l,type:c}=a;switch(c){case"space":o=!0;break;case"comment":{i&&!o&&n(a,"MISSING_CHAR","Comments must be separated from other tokens by white space characters");let u=l.substring(1)||" ";s?s+=r+u:s=u,r="";break}case"newline":s&&(r+=l),o=!0;break;default:n(a,"UNEXPECTED_TOKEN",`Unexpected ${c} at node end`)}e+=l.length}}return{comment:s,offset:e}}var ts="Block collections are not allowed within flow collections",is=t=>t&&(t.type==="block-map"||t.type==="block-seq");function wo({composeNode:t,composeEmptyNode:e},i,n,s,o){let r=n.start.source==="{",a=r?"flow map":"flow sequence",l=o?.nodeClass??(r?xe:Ne),c=new l(i.schema);c.flow=!0;let u=i.atRoot;u&&(i.atRoot=!1),i.atKey&&(i.atKey=!1);let f=n.offset+n.start.source.length;for(let y=0;y<n.items.length;++y){let T=n.items[y],{start:g,key:x,sep:m,value:v}=T,w=ct(g,{flow:a,indicator:"explicit-key-ind",next:x??m?.[0],offset:f,onError:s,parentIndent:n.indent,startOnNewline:!1});if(!w.found){if(!w.anchor&&!w.tag&&!m&&!v){y===0&&w.comma?s(w.comma,"UNEXPECTED_TOKEN",`Unexpected , in ${a}`):y<n.items.length-1&&s(w.start,"UNEXPECTED_TOKEN",`Unexpected empty item in ${a}`),w.comment&&(c.comment?c.comment+=`
`+w.comment:c.comment=w.comment),f=w.end;continue}!r&&i.options.strict&&Lt(x)&&s(x,"MULTILINE_IMPLICIT_KEY","Implicit keys of flow sequence pairs need to be on a single line")}if(y===0)w.comma&&s(w.comma,"UNEXPECTED_TOKEN",`Unexpected , in ${a}`);else if(w.comma||s(w.start,"MISSING_CHAR",`Missing , between ${a} items`),w.comment){let S="";e:for(let k of g)switch(k.type){case"comma":case"space":break;case"comment":S=k.source.substring(1);break e;default:break e}if(S){let k=c.items[c.items.length-1];K(k)&&(k=k.value??k.key),k.comment?k.comment+=`
`+S:k.comment=S,w.comment=w.comment.substring(S.length+1)}}if(!r&&!m&&!w.found){let S=v?t(i,v,w,s):e(i,w.end,m,null,w,s);c.items.push(S),f=S.range[2],is(v)&&s(S.range,"BLOCK_IN_FLOW",ts)}else{i.atKey=!0;let S=w.end,k=x?t(i,x,w,s):e(i,S,g,null,w,s);is(x)&&s(k.range,"BLOCK_IN_FLOW",ts),i.atKey=!1;let $=ct(m??[],{flow:a,indicator:"map-value-ind",next:v,offset:k.range[2],onError:s,parentIndent:n.indent,startOnNewline:!1});if($.found){if(!r&&!w.found&&i.options.strict){if(m)for(let C of m){if(C===$.found)break;if(C.type==="newline"){s(C,"MULTILINE_IMPLICIT_KEY","Implicit keys of flow sequence pairs need to be on a single line");break}}w.start<$.found.offset-1024&&s($.found,"KEY_OVER_1024_CHARS","The : indicator must be at most 1024 chars after the start of an implicit flow sequence key")}}else v&&("source"in v&&v.source?.[0]===":"?s(v,"MISSING_CHAR",`Missing space after : in ${a}`):s($.start,"MISSING_CHAR",`Missing , or : between ${a} items`));let E=v?t(i,v,$,s):$.found?e(i,$.end,m,null,$,s):null;E?is(v)&&s(E.range,"BLOCK_IN_FLOW",ts):$.comment&&(k.comment?k.comment+=`
`+$.comment:k.comment=$.comment);let B=new pe(k,E);if(i.options.keepSourceTokens&&(B.srcToken=T),r){let C=c;mn(i,C.items,k)&&s(S,"DUPLICATE_KEY","Map keys must be unique"),C.items.push(B)}else{let C=new xe(i.schema);C.flow=!0,C.items.push(B);let _=(E??k).range;C.range=[k.range[0],_[1],_[2]],c.items.push(C)}f=E?E.range[2]:$.end}}let h=r?"}":"]",[p,...b]=n.end,d=f;if(p?.source===h)d=p.offset+p.source.length;else{let y=a[0].toUpperCase()+a.substring(1),T=u?`${y} must end with a ${h}`:`${y} in block collection must be sufficiently indented and end with a ${h}`;s(f,u?"MISSING_CHAR":"BAD_INDENT",T),p&&p.source.length!==1&&b.unshift(p)}if(b.length>0){let y=ut(b,d,i.options.strict,s);y.comment&&(c.comment?c.comment+=`
`+y.comment:c.comment=y.comment),c.range=[n.offset,d,y.offset]}else c.range=[n.offset,d,d];return c}function ns(t,e,i,n,s,o){let r=i.type==="block-map"?xo(t,e,i,n,o):i.type==="block-seq"?So(t,e,i,n,o):wo(t,e,i,n,o),a=r.constructor;return s==="!"||s===a.tagName?(r.tag=a.tagName,r):(s&&(r.tag=s),r)}function vo(t,e,i,n,s){let o=n.tag,r=o?e.directives.tagName(o.source,h=>s(o,"TAG_RESOLVE_FAILED",h)):null;if(i.type==="block-seq"){let{anchor:h,newlineAfterProp:p}=n,b=h&&o?h.offset>o.offset?h:o:h??o;b&&(!p||p.offset<b.offset)&&s(b,"MISSING_CHAR","Missing newline after block sequence props")}let a=i.type==="block-map"?"map":i.type==="block-seq"?"seq":i.start.source==="{"?"map":"seq";if(!o||!r||r==="!"||r===xe.tagName&&a==="map"||r===Ne.tagName&&a==="seq")return ns(t,e,i,s,r);let l=e.schema.tags.find(h=>h.tag===r&&h.collection===a);if(!l){let h=e.schema.knownTags[r];if(h?.collection===a)e.schema.tags.push(Object.assign({},h,{default:!1})),l=h;else return h?s(o,"BAD_COLLECTION_TYPE",`${h.tag} used for ${a} collection, but expects ${h.collection??"scalar"}`,!0):s(o,"TAG_RESOLVE_FAILED",`Unresolved tag: ${r}`,!0),ns(t,e,i,s,r)}let c=ns(t,e,i,s,r,l),u=l.resolve?.(c,h=>s(o,"TAG_RESOLVE_FAILED",h),e.options)??c,f=q(u)?u:new D(u);return f.range=c.range,f.tag=r,l?.format&&(f.format=l.format),f}function ss(t,e,i){let n=e.offset,s=Hr(e,t.options.strict,i);if(!s)return{value:"",type:null,comment:"",range:[n,n,n]};let o=s.mode===">"?D.BLOCK_FOLDED:D.BLOCK_LITERAL,r=e.source?Fr(e.source):[],a=r.length;for(let d=r.length-1;d>=0;--d){let y=r[d][1];if(y===""||y==="\r")a=d;else break}if(a===0){let d=s.chomp==="+"&&r.length>0?`
`.repeat(Math.max(1,r.length-1)):"",y=n+s.length;return e.source&&(y+=e.source.length),{value:d,type:o,comment:s.comment,range:[n,y,y]}}let l=e.indent+s.indent,c=e.offset+s.length,u=0;for(let d=0;d<a;++d){let[y,T]=r[d];if(T===""||T==="\r")s.indent===0&&y.length>l&&(l=y.length);else{y.length<l&&i(c+y.length,"MISSING_CHAR","Block scalars with more-indented leading empty lines must use an explicit indentation indicator"),s.indent===0&&(l=y.length),u=d,l===0&&!t.atRoot&&i(c,"BAD_INDENT","Block scalar values in collections must be indented");break}c+=y.length+T.length+1}for(let d=r.length-1;d>=a;--d)r[d][0].length>l&&(a=d+1);let f="",h="",p=!1;for(let d=0;d<u;++d)f+=r[d][0].slice(l)+`
`;for(let d=u;d<a;++d){let[y,T]=r[d];c+=y.length+T.length+1;let g=T[T.length-1]==="\r";if(g&&(T=T.slice(0,-1)),T&&y.length<l){let m=`Block scalar lines must not be less indented than their ${s.indent?"explicit indentation indicator":"first line"}`;i(c-T.length-(g?2:1),"BAD_INDENT",m),y=""}o===D.BLOCK_LITERAL?(f+=h+y.slice(l)+T,h=`
`):y.length>l||T[0]==="	"?(h===" "?h=`
`:!p&&h===`
`&&(h=`

`),f+=h+y.slice(l)+T,h=`
`,p=!0):T===""?h===`
`?f+=`
`:h=`
`:(f+=h+T,h=" ",p=!1)}switch(s.chomp){case"-":break;case"+":for(let d=a;d<r.length;++d)f+=`
`+r[d][0].slice(l);f[f.length-1]!==`
`&&(f+=`
`);break;default:f+=`
`}let b=n+s.length+e.source.length;return{value:f,type:o,comment:s.comment,range:[n,b,b]}}function Hr({offset:t,props:e},i,n){if(e[0].type!=="block-scalar-header")return n(e[0],"IMPOSSIBLE","Block scalar header not found"),null;let{source:s}=e[0],o=s[0],r=0,a="",l=-1;for(let h=1;h<s.length;++h){let p=s[h];if(!a&&(p==="-"||p==="+"))a=p;else{let b=Number(p);!r&&b?r=b:l===-1&&(l=t+h)}}l!==-1&&n(l,"UNEXPECTED_TOKEN",`Block scalar header includes extra characters: ${s}`);let c=!1,u="",f=s.length;for(let h=1;h<e.length;++h){let p=e[h];switch(p.type){case"space":c=!0;case"newline":f+=p.source.length;break;case"comment":i&&!c&&n(p,"MISSING_CHAR","Comments must be separated from other tokens by white space characters"),f+=p.source.length,u=p.source.substring(1);break;case"error":n(p,"UNEXPECTED_TOKEN",p.message),f+=p.source.length;break;default:{let b=`Unexpected token in block scalar header: ${p.type}`;n(p,"UNEXPECTED_TOKEN",b);let d=p.source;d&&typeof d=="string"&&(f+=d.length)}}}return{mode:o,indent:r,chomp:a,comment:u,length:f}}function Fr(t){let e=t.split(/\n( *)/),i=e[0],n=i.match(/^( *)/),o=[n?.[1]?[n[1],i.slice(n[1].length)]:["",i]];for(let r=1;r<e.length;r+=2)o.push([e[r],e[r+1]]);return o}function os(t,e,i){let{offset:n,type:s,source:o,end:r}=t,a,l,c=(h,p,b)=>i(n+h,p,b);switch(s){case"scalar":a=D.PLAIN,l=zr(o,c);break;case"single-quoted-scalar":a=D.QUOTE_SINGLE,l=Gr(o,c);break;case"double-quoted-scalar":a=D.QUOTE_DOUBLE,l=Wr(o,c);break;default:return i(t,"UNEXPECTED_TOKEN",`Expected a flow scalar value, but found: ${s}`),{value:"",type:null,comment:"",range:[n,n+o.length,n+o.length]}}let u=n+o.length,f=ut(r,u,e,i);return{value:l,type:a,comment:f.comment,range:[n,u,f.offset]}}function zr(t,e){let i="";switch(t[0]){case"	":i="a tab character";break;case",":i="flow indicator character ,";break;case"%":i="directive indicator character %";break;case"|":case">":{i=`block scalar indicator ${t[0]}`;break}case"@":case"`":{i=`reserved character ${t[0]}`;break}}return i&&e(0,"BAD_SCALAR_START",`Plain value cannot start with ${i}`),ko(t)}function Gr(t,e){return(t[t.length-1]!=="'"||t.length===1)&&e(t.length,"MISSING_CHAR","Missing closing 'quote"),ko(t.slice(1,-1)).replace(/''/g,"'")}function ko(t){let e=/(.*?)\r?\n/sy,i=e.exec(t);if(!i)return t;let n,s;try{n=new RegExp("(?<![ 	])[ 	]+$"),s=new RegExp("^[ 	]+|(?<![ 	])[ 	]+$","g")}catch{n=/[ \t]+$/,s=/^[ \t]+|[ \t]+$/g}let o=i[1].replace(n,""),r=" ",a=e.lastIndex;for(;i=e.exec(t);){let c=i[1].replace(s,"");c===""?r===`
`?o+=r:r=`
`:(o+=r+c,r=" "),a=e.lastIndex}let l=/[ \t]*(.*)/sy;return l.lastIndex=a,i=l.exec(t),o+r+(i?.[1]??"")}function Wr(t,e){let i="";for(let n=1;n<t.length-1;++n){let s=t[n];if(!(s==="\r"&&t[n+1]===`
`))if(s===`
`){let{fold:o,offset:r}=Yr(t,n);i+=o,n=r}else if(s==="\\"){let o=t[++n],r=Ur[o];if(r)i+=r;else if(o===`
`)for(o=t[n+1];o===" "||o==="	";)o=t[++n+1];else if(o==="\r"&&t[n+1]===`
`)for(o=t[++n+1];o===" "||o==="	";)o=t[++n+1];else if(o==="x"||o==="u"||o==="U"){let a=o==="x"?2:o==="u"?4:8;i+=jr(t,n+1,a,e),n+=a}else{let a=t.substr(n-1,2);e(n-1,"BAD_DQ_ESCAPE",`Invalid escape sequence ${a}`),i+=a}}else if(s===" "||s==="	"){let o=n,r=t[n+1];for(;r===" "||r==="	";)r=t[++n+1];r!==`
`&&!(r==="\r"&&t[n+2]===`
`)&&(i+=n>o?t.slice(o,n+1):s)}else i+=s}return(t[t.length-1]!=='"'||t.length===1)&&e(t.length,"MISSING_CHAR",'Missing closing "quote'),i}function Yr(t,e){let i="",n=t[e+1];for(;(n===" "||n==="	"||n===`
`||n==="\r")&&!(n==="\r"&&t[e+2]!==`
`);)n===`
`&&(i+=`
`),e+=1,n=t[e+1];return i||(i=" "),{fold:i,offset:e}}var Ur={0:"\0",a:"\x07",b:"\b",e:"\x1B",f:"\f",n:`
`,r:"\r",t:"	",v:"\v",N:"\x85",_:"\xA0",L:"\u2028",P:"\u2029"," ":" ",'"':'"',"/":"/","\\":"\\","	":"	"};function jr(t,e,i,n){let s=t.substr(e,i),r=s.length===i&&/^[0-9a-fA-F]+$/.test(s)?parseInt(s,16):NaN;try{return String.fromCodePoint(r)}catch{let a=t.substr(e-2,i+2);return n(e-2,"BAD_DQ_ESCAPE",`Invalid escape sequence ${a}`),a}}function rs(t,e,i,n){let{value:s,type:o,comment:r,range:a}=e.type==="block-scalar"?ss(t,e,n):os(e,t.options.strict,n),l=i?t.directives.tagName(i.source,f=>n(i,"TAG_RESOLVE_FAILED",f)):null,c;t.options.stringKeys&&t.atKey?c=t.schema[We]:l?c=Vr(t.schema,s,l,i,n):e.type==="scalar"?c=Kr(t,s,e,n):c=t.schema[We];let u;try{let f=c.resolve(s,h=>n(i??e,"TAG_RESOLVE_FAILED",h),t.options);u=V(f)?f:new D(f)}catch(f){let h=f instanceof Error?f.message:String(f);n(i??e,"TAG_RESOLVE_FAILED",h),u=new D(s)}return u.range=a,u.source=s,o&&(u.type=o),l&&(u.tag=l),c.format&&(u.format=c.format),r&&(u.comment=r),u}function Vr(t,e,i,n,s){if(i==="!")return t[We];let o=[];for(let a of t.tags)if(!a.collection&&a.tag===i)if(a.default&&a.test)o.push(a);else return a;for(let a of o)if(a.test?.test(e))return a;let r=t.knownTags[i];return r&&!r.collection?(t.tags.push(Object.assign({},r,{default:!1,test:void 0})),r):(s(n,"TAG_RESOLVE_FAILED",`Unresolved tag: ${i}`,i!=="tag:yaml.org,2002:str"),t[We])}function Kr({atKey:t,directives:e,schema:i},n,s,o){let r=i.tags.find(a=>(a.default===!0||t&&a.default==="key")&&a.test?.test(n))||i[We];if(i.compat){let a=i.compat.find(l=>l.default&&l.test?.test(n))??i[We];if(r.tag!==a.tag){let l=e.tagString(r.tag),c=e.tagString(a.tag),u=`Value may be parsed as either ${l} or ${c}`;o(s,"TAG_RESOLVE_FAILED",u,!0)}}return r}function To(t,e,i){if(e){i??(i=e.length);for(let n=i-1;n>=0;--n){let s=e[n];switch(s.type){case"space":case"comment":case"newline":t-=s.source.length;continue}for(s=e[++n];s?.type==="space";)t+=s.source.length,s=e[++n];break}}return t}var qr={composeNode:ls,composeEmptyNode:hn};function ls(t,e,i,n){let s=t.atKey,{spaceBefore:o,comment:r,anchor:a,tag:l}=i,c,u=!0;switch(e.type){case"alias":c=Xr(t,e,n),(a||l)&&n(e,"ALIAS_PROPS","An alias node must not specify any properties");break;case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":case"block-scalar":c=rs(t,e,l,n),a&&(c.anchor=a.source.substring(1));break;case"block-map":case"block-seq":case"flow-collection":try{c=vo(qr,t,e,i,n),a&&(c.anchor=a.source.substring(1))}catch(f){let h=f instanceof Error?f.message:String(f);n(e,"RESOURCE_EXHAUSTION",h)}break;default:{let f=e.type==="error"?e.message:`Unsupported token (type: ${e.type})`;n(e,"UNEXPECTED_TOKEN",f),u=!1}}return c??(c=hn(t,e.offset,void 0,null,i,n)),a&&c.anchor===""&&n(a,"BAD_ALIAS","Anchor cannot be an empty string"),s&&t.options.stringKeys&&(!V(c)||typeof c.value!="string"||c.tag&&c.tag!=="tag:yaml.org,2002:str")&&n(l??e,"NON_STRING_KEY","With stringKeys, all keys must be strings"),o&&(c.spaceBefore=!0),r&&(e.type==="scalar"&&e.source===""?c.comment=r:c.commentBefore=r),t.options.keepSourceTokens&&u&&(c.srcToken=e),c}function hn(t,e,i,n,{spaceBefore:s,comment:o,anchor:r,tag:a,end:l},c){let u={type:"scalar",offset:To(e,i,n),indent:-1,source:""},f=rs(t,u,a,c);return r&&(f.anchor=r.source.substring(1),f.anchor===""&&c(r,"BAD_ALIAS","Anchor cannot be an empty string")),s&&(f.spaceBefore=!0),o&&(f.comment=o,f.range[2]=l),f}function Xr({options:t},{offset:e,source:i,end:n},s){let o=new pt(i.substring(1));o.source===""&&s(e,"BAD_ALIAS","Alias cannot be an empty string"),o.source.endsWith(":")&&s(e+i.length-1,"BAD_ALIAS","Alias ending in : is ambiguous",!0);let r=e+i.length,a=ut(n,r,t.strict,s);return o.range=[e,r,a.offset],a.comment&&(o.comment=a.comment),o}function Lo(t,e,{offset:i,start:n,value:s,end:o},r){let a=Object.assign({_directives:e},t),l=new yt(void 0,a),c={atKey:!1,atRoot:!0,directives:l.directives,options:l.options,schema:l.schema},u=ct(n,{indicator:"doc-start",next:s??o?.[0],offset:i,onError:r,parentIndent:0,startOnNewline:!0});u.found&&(l.directives.docStart=!0,s&&(s.type==="block-map"||s.type==="block-seq")&&!u.hasNewline&&r(u.end,"MISSING_CHAR","Block collection cannot start on same line with directives-end marker")),l.contents=s?ls(c,s,u,r):hn(c,u.end,n,null,u,r);let f=l.contents.range[2],h=ut(o,f,!1,r);return h.comment&&(l.comment=h.comment),l.range=[i,f,h.offset],l}function bi(t){if(typeof t=="number")return[t,t+1];if(Array.isArray(t))return t.length===2?t:[t[0],t[1]];let{offset:e,source:i}=t;return[e,e+(typeof i=="string"?i.length:1)]}function $o(t){let e="",i=!1,n=!1;for(let s=0;s<t.length;++s){let o=t[s];switch(o[0]){case"#":e+=(e===""?"":n?`

`:`
`)+(o.substring(1)||" "),i=!0,n=!1;break;case"%":t[s+1]?.[0]!=="#"&&(s+=1),i=!1;break;default:i||(n=!0),i=!1}}return{comment:e,afterEmptyLine:n}}var yi=class{constructor(e={}){this.doc=null,this.atDirectives=!1,this.prelude=[],this.errors=[],this.warnings=[],this.onError=(i,n,s,o)=>{let r=bi(i);o?this.warnings.push(new pi(r,n,s)):this.errors.push(new tt(r,n,s))},this.directives=new lt({version:e.version||"1.2"}),this.options=e}decorate(e,i){let{comment:n,afterEmptyLine:s}=$o(this.prelude);if(n){let o=e.contents;if(i)e.comment=e.comment?`${e.comment}
${n}`:n;else if(s||e.directives.docStart||!o)e.commentBefore=n;else if(ee(o)&&!o.flow&&o.items.length>0){let r=o.items[0];K(r)&&(r=r.key);let a=r.commentBefore;r.commentBefore=a?`${n}
${a}`:n}else{let r=o.commentBefore;o.commentBefore=r?`${n}
${r}`:n}}if(i){for(let o=0;o<this.errors.length;++o)e.errors.push(this.errors[o]);for(let o=0;o<this.warnings.length;++o)e.warnings.push(this.warnings[o])}else e.errors=this.errors,e.warnings=this.warnings;this.prelude=[],this.errors=[],this.warnings=[]}streamInfo(){return{comment:$o(this.prelude).comment,directives:this.directives,errors:this.errors,warnings:this.warnings}}*compose(e,i=!1,n=-1){for(let s of e)yield*this.next(s);yield*this.end(i,n)}*next(e){switch(e.type){case"directive":this.directives.add(e.source,(i,n,s)=>{let o=bi(e);o[0]+=i,this.onError(o,"BAD_DIRECTIVE",n,s)}),this.prelude.push(e.source),this.atDirectives=!0;break;case"document":{let i=Lo(this.options,this.directives,e,this.onError);this.atDirectives&&!i.directives.docStart&&this.onError(e,"MISSING_CHAR","Missing directives-end/doc-start indicator line"),this.decorate(i,!1),this.doc&&(yield this.doc),this.doc=i,this.atDirectives=!1;break}case"byte-order-mark":case"space":break;case"comment":case"newline":this.prelude.push(e.source);break;case"error":{let i=e.source?`${e.message}: ${JSON.stringify(e.source)}`:e.message,n=new tt(bi(e),"UNEXPECTED_TOKEN",i);this.atDirectives||!this.doc?this.errors.push(n):this.doc.errors.push(n);break}case"doc-end":{if(!this.doc){let n="Unexpected doc-end without preceding document";this.errors.push(new tt(bi(e),"UNEXPECTED_TOKEN",n));break}this.doc.directives.docEnd=!0;let i=ut(e.end,e.offset+e.source.length,this.doc.options.strict,this.onError);if(this.decorate(this.doc,!0),i.comment){let n=this.doc.comment;this.doc.comment=n?`${n}
${i.comment}`:i.comment}this.doc.range[2]=i.offset;break}default:this.errors.push(new tt(bi(e),"UNEXPECTED_TOKEN",`Unsupported token ${e.type}`))}}*end(e=!1,i=-1){if(this.doc)this.decorate(this.doc,!0),yield this.doc,this.doc=null;else if(e){let n=Object.assign({_directives:this.directives},this.options),s=new yt(void 0,n);this.atDirectives&&this.onError(i,"MISSING_CHAR","Missing directives-end indicator line"),s.range=[0,i,i],this.decorate(s,!1),yield s}}};var as=Symbol("break visit"),Jr=Symbol("skip children"),Ao=Symbol("remove item");function Bt(t,e){"type"in t&&t.type==="document"&&(t={start:t.start,value:t.value}),Eo(Object.freeze([]),t,e)}Bt.BREAK=as;Bt.SKIP=Jr;Bt.REMOVE=Ao;Bt.itemAtPath=(t,e)=>{let i=t;for(let[n,s]of e){let o=i?.[n];if(o&&"items"in o)i=o.items[s];else return}return i};Bt.parentCollection=(t,e)=>{let i=Bt.itemAtPath(t,e.slice(0,-1)),n=e[e.length-1][0],s=i?.[n];if(s&&"items"in s)return s;throw new Error("Parent collection not found")};function Eo(t,e,i){let n=i(e,t);if(typeof n=="symbol")return n;for(let s of["key","value"]){let o=e[s];if(o&&"items"in o){for(let r=0;r<o.items.length;++r){let a=Eo(Object.freeze(t.concat([[s,r]])),o.items[r],i);if(typeof a=="number")r=a-1;else{if(a===as)return as;a===Ao&&(o.items.splice(r,1),r-=1)}}typeof n=="function"&&s==="key"&&(n=n(e,t))}}return typeof n=="function"?n(e,t):n}var cs="\uFEFF",us="",fs="",pn="";function Co(t){switch(t){case cs:return"byte-order-mark";case us:return"doc-mode";case fs:return"flow-error-end";case pn:return"scalar";case"---":return"doc-start";case"...":return"doc-end";case"":case`
`:case`\r
`:return"newline";case"-":return"seq-item-ind";case"?":return"explicit-key-ind";case":":return"map-value-ind";case"{":return"flow-map-start";case"}":return"flow-map-end";case"[":return"flow-seq-start";case"]":return"flow-seq-end";case",":return"comma"}switch(t[0]){case" ":case"	":return"space";case"#":return"comment";case"%":return"directive-line";case"*":return"alias";case"&":return"anchor";case"!":return"tag";case"'":return"single-quoted-scalar";case'"':return"double-quoted-scalar";case"|":case">":return"block-scalar-header"}return null}function it(t){switch(t){case void 0:case" ":case`
`:case"\r":case"	":return!0;default:return!1}}var Io=new Set("0123456789ABCDEFabcdef"),Zr=new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()"),gn=new Set(",[]{}"),el=new Set(` ,[]{}
\r	`),ds=t=>!t||el.has(t),xi=class{constructor(){this.atEnd=!1,this.blockScalarIndent=-1,this.blockScalarKeep=!1,this.buffer="",this.flowKey=!1,this.flowLevel=0,this.indentNext=0,this.indentValue=0,this.lineEndPos=null,this.next=null,this.pos=0}*lex(e,i=!1){if(e){if(typeof e!="string")throw TypeError("source is not a string");this.buffer=this.buffer?this.buffer+e:e,this.lineEndPos=null}this.atEnd=!i;let n=this.next??"stream";for(;n&&(i||this.hasChars(1));)n=yield*this.parseNext(n)}atLineEnd(){let e=this.pos,i=this.buffer[e];for(;i===" "||i==="	";)i=this.buffer[++e];return!i||i==="#"||i===`
`?!0:i==="\r"?this.buffer[e+1]===`
`:!1}charAt(e){return this.buffer[this.pos+e]}continueScalar(e){let i=this.buffer[e];if(this.indentNext>0){let n=0;for(;i===" ";)i=this.buffer[++n+e];if(i==="\r"){let s=this.buffer[n+e+1];if(s===`
`||!s&&!this.atEnd)return e+n+1}return i===`
`||n>=this.indentNext||!i&&!this.atEnd?e+n:-1}if(i==="-"||i==="."){let n=this.buffer.substr(e,3);if((n==="---"||n==="...")&&it(this.buffer[e+3]))return-1}return e}getLine(){let e=this.lineEndPos;return(typeof e!="number"||e!==-1&&e<this.pos)&&(e=this.buffer.indexOf(`
`,this.pos),this.lineEndPos=e),e===-1?this.atEnd?this.buffer.substring(this.pos):null:(this.buffer[e-1]==="\r"&&(e-=1),this.buffer.substring(this.pos,e))}hasChars(e){return this.pos+e<=this.buffer.length}setNext(e){return this.buffer=this.buffer.substring(this.pos),this.pos=0,this.lineEndPos=null,this.next=e,null}peek(e){return this.buffer.substr(this.pos,e)}*parseNext(e){switch(e){case"stream":return yield*this.parseStream();case"line-start":return yield*this.parseLineStart();case"block-start":return yield*this.parseBlockStart();case"doc":return yield*this.parseDocument();case"flow":return yield*this.parseFlowCollection();case"quoted-scalar":return yield*this.parseQuotedScalar();case"block-scalar":return yield*this.parseBlockScalar();case"plain-scalar":return yield*this.parsePlainScalar()}}*parseStream(){let e=this.getLine();if(e===null)return this.setNext("stream");if(e[0]===cs&&(yield*this.pushCount(1),e=e.substring(1)),e[0]==="%"){let i=e.length,n=e.indexOf("#");for(;n!==-1;){let o=e[n-1];if(o===" "||o==="	"){i=n-1;break}else n=e.indexOf("#",n+1)}for(;;){let o=e[i-1];if(o===" "||o==="	")i-=1;else break}let s=(yield*this.pushCount(i))+(yield*this.pushSpaces(!0));return yield*this.pushCount(e.length-s),this.pushNewline(),"stream"}if(this.atLineEnd()){let i=yield*this.pushSpaces(!0);return yield*this.pushCount(e.length-i),yield*this.pushNewline(),"stream"}return yield us,yield*this.parseLineStart()}*parseLineStart(){let e=this.charAt(0);if(!e&&!this.atEnd)return this.setNext("line-start");if(e==="-"||e==="."){if(!this.atEnd&&!this.hasChars(4))return this.setNext("line-start");let i=this.peek(3);if((i==="---"||i==="...")&&it(this.charAt(3)))return yield*this.pushCount(3),this.indentValue=0,this.indentNext=0,i==="---"?"doc":"stream"}return this.indentValue=yield*this.pushSpaces(!1),this.indentNext>this.indentValue&&!it(this.charAt(1))&&(this.indentNext=this.indentValue),yield*this.parseBlockStart()}*parseBlockStart(){let[e,i]=this.peek(2);if(!i&&!this.atEnd)return this.setNext("block-start");if((e==="-"||e==="?"||e===":")&&it(i)){let n=(yield*this.pushCount(1))+(yield*this.pushSpaces(!0));return this.indentNext=this.indentValue+1,this.indentValue+=n,"block-start"}return"doc"}*parseDocument(){yield*this.pushSpaces(!0);let e=this.getLine();if(e===null)return this.setNext("doc");let i=yield*this.pushIndicators();switch(e[i]){case"#":yield*this.pushCount(e.length-i);case void 0:return yield*this.pushNewline(),yield*this.parseLineStart();case"{":case"[":return yield*this.pushCount(1),this.flowKey=!1,this.flowLevel=1,"flow";case"}":case"]":return yield*this.pushCount(1),"doc";case"*":return yield*this.pushUntil(ds),"doc";case'"':case"'":return yield*this.parseQuotedScalar();case"|":case">":return i+=yield*this.parseBlockScalarHeader(),i+=yield*this.pushSpaces(!0),yield*this.pushCount(e.length-i),yield*this.pushNewline(),yield*this.parseBlockScalar();default:return yield*this.parsePlainScalar()}}*parseFlowCollection(){let e,i,n=-1;do e=yield*this.pushNewline(),e>0?(i=yield*this.pushSpaces(!1),this.indentValue=n=i):i=0,i+=yield*this.pushSpaces(!0);while(e+i>0);let s=this.getLine();if(s===null)return this.setNext("flow");if((n!==-1&&n<this.indentNext&&s[0]!=="#"||n===0&&(s.startsWith("---")||s.startsWith("..."))&&it(s[3]))&&!(n===this.indentNext-1&&this.flowLevel===1&&(s[0]==="]"||s[0]==="}")))return this.flowLevel=0,yield fs,yield*this.parseLineStart();let o=0;for(;s[o]===",";)o+=yield*this.pushCount(1),o+=yield*this.pushSpaces(!0),this.flowKey=!1;switch(o+=yield*this.pushIndicators(),s[o]){case void 0:return"flow";case"#":return yield*this.pushCount(s.length-o),"flow";case"{":case"[":return yield*this.pushCount(1),this.flowKey=!1,this.flowLevel+=1,"flow";case"}":case"]":return yield*this.pushCount(1),this.flowKey=!0,this.flowLevel-=1,this.flowLevel?"flow":"doc";case"*":return yield*this.pushUntil(ds),"flow";case'"':case"'":return this.flowKey=!0,yield*this.parseQuotedScalar();case":":{let r=this.charAt(1);if(this.flowKey||it(r)||r===",")return this.flowKey=!1,yield*this.pushCount(1),yield*this.pushSpaces(!0),"flow"}default:return this.flowKey=!1,yield*this.parsePlainScalar()}}*parseQuotedScalar(){let e=this.charAt(0),i=this.buffer.indexOf(e,this.pos+1);if(e==="'")for(;i!==-1&&this.buffer[i+1]==="'";)i=this.buffer.indexOf("'",i+2);else for(;i!==-1;){let o=0;for(;this.buffer[i-1-o]==="\\";)o+=1;if(o%2===0)break;i=this.buffer.indexOf('"',i+1)}let n=this.buffer.substring(0,i),s=n.indexOf(`
`,this.pos);if(s!==-1){for(;s!==-1;){let o=this.continueScalar(s+1);if(o===-1)break;s=n.indexOf(`
`,o)}s!==-1&&(i=s-(n[s-1]==="\r"?2:1))}if(i===-1){if(!this.atEnd)return this.setNext("quoted-scalar");i=this.buffer.length}return yield*this.pushToIndex(i+1,!1),this.flowLevel?"flow":"doc"}*parseBlockScalarHeader(){this.blockScalarIndent=-1,this.blockScalarKeep=!1;let e=this.pos;for(;;){let i=this.buffer[++e];if(i==="+")this.blockScalarKeep=!0;else if(i>"0"&&i<="9")this.blockScalarIndent=Number(i)-1;else if(i!=="-")break}return yield*this.pushUntil(i=>it(i)||i==="#")}*parseBlockScalar(){let e=this.pos-1,i=0,n;e:for(let o=this.pos;n=this.buffer[o];++o)switch(n){case" ":i+=1;break;case`
`:e=o,i=0;break;case"\r":{let r=this.buffer[o+1];if(!r&&!this.atEnd)return this.setNext("block-scalar");if(r===`
`)break}default:break e}if(!n&&!this.atEnd)return this.setNext("block-scalar");if(i>=this.indentNext){this.blockScalarIndent===-1?this.indentNext=i:this.indentNext=this.blockScalarIndent+(this.indentNext===0?1:this.indentNext);do{let o=this.continueScalar(e+1);if(o===-1)break;e=this.buffer.indexOf(`
`,o)}while(e!==-1);if(e===-1){if(!this.atEnd)return this.setNext("block-scalar");e=this.buffer.length}}let s=e+1;for(n=this.buffer[s];n===" ";)n=this.buffer[++s];if(n==="	"){for(;n==="	"||n===" "||n==="\r"||n===`
`;)n=this.buffer[++s];e=s-1}else if(!this.blockScalarKeep)do{let o=e-1,r=this.buffer[o];r==="\r"&&(r=this.buffer[--o]);let a=o;for(;r===" ";)r=this.buffer[--o];if(r===`
`&&o>=this.pos&&o+1+i>a)e=o;else break}while(!0);return yield pn,yield*this.pushToIndex(e+1,!0),yield*this.parseLineStart()}*parsePlainScalar(){let e=this.flowLevel>0,i=this.pos-1,n=this.pos-1,s;for(;s=this.buffer[++n];)if(s===":"){let o=this.buffer[n+1];if(it(o)||e&&gn.has(o))break;i=n}else if(it(s)){let o=this.buffer[n+1];if(s==="\r"&&(o===`
`?(n+=1,s=`
`,o=this.buffer[n+1]):i=n),o==="#"||e&&gn.has(o))break;if(s===`
`){let r=this.continueScalar(n+1);if(r===-1)break;n=Math.max(n,r-2)}}else{if(e&&gn.has(s))break;i=n}return!s&&!this.atEnd?this.setNext("plain-scalar"):(yield pn,yield*this.pushToIndex(i+1,!0),e?"flow":"doc")}*pushCount(e){return e>0?(yield this.buffer.substr(this.pos,e),this.pos+=e,e):0}*pushToIndex(e,i){let n=this.buffer.slice(this.pos,e);return n?(yield n,this.pos+=n.length,n.length):(i&&(yield""),0)}*pushIndicators(){let e=0;e:for(;;){switch(this.charAt(0)){case"!":e+=yield*this.pushTag(),e+=yield*this.pushSpaces(!0);continue e;case"&":e+=yield*this.pushUntil(ds),e+=yield*this.pushSpaces(!0);continue e;case"-":case"?":case":":{let i=this.flowLevel>0,n=this.charAt(1);if(it(n)||i&&gn.has(n)){i?this.flowKey&&(this.flowKey=!1):this.indentNext=this.indentValue+1,e+=yield*this.pushCount(1),e+=yield*this.pushSpaces(!0);continue e}}}break e}return e}*pushTag(){if(this.charAt(1)==="<"){let e=this.pos+2,i=this.buffer[e];for(;!it(i)&&i!==">";)i=this.buffer[++e];return yield*this.pushToIndex(i===">"?e+1:e,!1)}else{let e=this.pos+1,i=this.buffer[e];for(;i;)if(Zr.has(i))i=this.buffer[++e];else if(i==="%"&&Io.has(this.buffer[e+1])&&Io.has(this.buffer[e+2]))i=this.buffer[e+=3];else break;return yield*this.pushToIndex(e,!1)}}*pushNewline(){let e=this.buffer[this.pos];return e===`
`?yield*this.pushCount(1):e==="\r"&&this.charAt(1)===`
`?yield*this.pushCount(2):0}*pushSpaces(e){let i=this.pos-1,n;do n=this.buffer[++i];while(n===" "||e&&n==="	");let s=i-this.pos;return s>0&&(yield this.buffer.substr(this.pos,s),this.pos=i),s}*pushUntil(e){let i=this.pos,n=this.buffer[i];for(;!e(n);)n=this.buffer[++i];return yield*this.pushToIndex(i,!1)}};var Si=class{constructor(){this.lineStarts=[],this.addNewLine=e=>this.lineStarts.push(e),this.linePos=e=>{let i=0,n=this.lineStarts.length;for(;i<n;){let o=i+n>>1;this.lineStarts[o]<e?i=o+1:n=o}if(this.lineStarts[i]===e)return{line:i+1,col:1};if(i===0)return{line:0,col:e};let s=this.lineStarts[i-1];return{line:i,col:e-s+1}}}};function $t(t,e){for(let i=0;i<t.length;++i)if(t[i].type===e)return!0;return!1}function Mo(t){for(let e=0;e<t.length;++e)switch(t[e].type){case"space":case"comment":case"newline":break;default:return e}return-1}function Ro(t){switch(t?.type){case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":case"flow-collection":return!0;default:return!1}}function bn(t){switch(t.type){case"document":return t.start;case"block-map":{let e=t.items[t.items.length-1];return e.sep??e.start}case"block-seq":return t.items[t.items.length-1].start;default:return[]}}function Jt(t){if(t.length===0)return[];let e=t.length;e:for(;--e>=0;)switch(t[e].type){case"doc-start":case"explicit-key-ind":case"map-value-ind":case"seq-item-ind":case"newline":break e}for(;t[++e]?.type==="space";);return t.splice(e,t.length)}function yn(t,e){if(e.length<1e5)Array.prototype.push.apply(t,e);else for(let i=0;i<e.length;++i)t.push(e[i])}function Bo(t){if(t.start.type==="flow-seq-start")for(let e of t.items)e.sep&&!e.value&&!$t(e.start,"explicit-key-ind")&&!$t(e.sep,"map-value-ind")&&(e.key&&(e.value=e.key),delete e.key,Ro(e.value)?e.value.end?yn(e.value.end,e.sep):e.value.end=e.sep:yn(e.start,e.sep),delete e.sep)}var wi=class{constructor(e){this.atNewLine=!0,this.atScalar=!1,this.indent=0,this.offset=0,this.onKeyLine=!1,this.stack=[],this.source="",this.type="",this.lexer=new xi,this.onNewLine=e}*parse(e,i=!1){this.onNewLine&&this.offset===0&&this.onNewLine(0);for(let n of this.lexer.lex(e,i))yield*this.next(n);i||(yield*this.end())}*next(e){if(this.source=e,this.atScalar){this.atScalar=!1,yield*this.step(),this.offset+=e.length;return}let i=Co(e);if(i)if(i==="scalar")this.atNewLine=!1,this.atScalar=!0,this.type="scalar";else{switch(this.type=i,yield*this.step(),i){case"newline":this.atNewLine=!0,this.indent=0,this.onNewLine&&this.onNewLine(this.offset+e.length);break;case"space":this.atNewLine&&e[0]===" "&&(this.indent+=e.length);break;case"explicit-key-ind":case"map-value-ind":case"seq-item-ind":this.atNewLine&&(this.indent+=e.length);break;case"doc-mode":case"flow-error-end":return;default:this.atNewLine=!1}this.offset+=e.length}else{let n=`Not a YAML token: ${e}`;yield*this.pop({type:"error",offset:this.offset,message:n,source:e}),this.offset+=e.length}}*end(){for(;this.stack.length>0;)yield*this.pop()}get sourceToken(){return{type:this.type,offset:this.offset,indent:this.indent,source:this.source}}*step(){let e=this.peek(1);if(this.type==="doc-end"&&e?.type!=="doc-end"){for(;this.stack.length>0;)yield*this.pop();this.stack.push({type:"doc-end",offset:this.offset,source:this.source});return}if(!e)return yield*this.stream();switch(e.type){case"document":return yield*this.document(e);case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":return yield*this.scalar(e);case"block-scalar":return yield*this.blockScalar(e);case"block-map":return yield*this.blockMap(e);case"block-seq":return yield*this.blockSequence(e);case"flow-collection":return yield*this.flowCollection(e);case"doc-end":return yield*this.documentEnd(e)}yield*this.pop()}peek(e){return this.stack[this.stack.length-e]}*pop(e){let i=e??this.stack.pop();if(!i)yield{type:"error",offset:this.offset,source:"",message:"Tried to pop an empty stack"};else if(this.stack.length===0)yield i;else{let n=this.peek(1);switch(i.type==="block-scalar"?i.indent="indent"in n?n.indent:0:i.type==="flow-collection"&&n.type==="document"&&(i.indent=0),i.type==="flow-collection"&&Bo(i),n.type){case"document":n.value=i;break;case"block-scalar":n.props.push(i);break;case"block-map":{let s=n.items[n.items.length-1];if(s.value){n.items.push({start:[],key:i,sep:[]}),this.onKeyLine=!0;return}else if(s.sep)s.value=i;else{Object.assign(s,{key:i,sep:[]}),this.onKeyLine=!s.explicitKey;return}break}case"block-seq":{let s=n.items[n.items.length-1];s.value?n.items.push({start:[],value:i}):s.value=i;break}case"flow-collection":{let s=n.items[n.items.length-1];!s||s.value?n.items.push({start:[],key:i,sep:[]}):s.sep?s.value=i:Object.assign(s,{key:i,sep:[]});return}default:yield*this.pop(),yield*this.pop(i)}if((n.type==="document"||n.type==="block-map"||n.type==="block-seq")&&(i.type==="block-map"||i.type==="block-seq")){let s=i.items[i.items.length-1];s&&!s.sep&&!s.value&&s.start.length>0&&Mo(s.start)===-1&&(i.indent===0||s.start.every(o=>o.type!=="comment"||o.indent<i.indent))&&(n.type==="document"?n.end=s.start:n.items.push({start:s.start}),i.items.splice(-1,1))}}}*stream(){switch(this.type){case"directive-line":yield{type:"directive",offset:this.offset,source:this.source};return;case"byte-order-mark":case"space":case"comment":case"newline":yield this.sourceToken;return;case"doc-mode":case"doc-start":{let e={type:"document",offset:this.offset,start:[]};this.type==="doc-start"&&e.start.push(this.sourceToken),this.stack.push(e);return}}yield{type:"error",offset:this.offset,message:`Unexpected ${this.type} token in YAML stream`,source:this.source}}*document(e){if(e.value)return yield*this.lineEnd(e);switch(this.type){case"doc-start":{Mo(e.start)!==-1?(yield*this.pop(),yield*this.step()):e.start.push(this.sourceToken);return}case"anchor":case"tag":case"space":case"comment":case"newline":e.start.push(this.sourceToken);return}let i=this.startBlockValue(e);i?this.stack.push(i):yield{type:"error",offset:this.offset,message:`Unexpected ${this.type} token in YAML document`,source:this.source}}*scalar(e){if(this.type==="map-value-ind"){let i=bn(this.peek(2)),n=Jt(i),s;e.end?(s=e.end,s.push(this.sourceToken),delete e.end):s=[this.sourceToken];let o={type:"block-map",offset:e.offset,indent:e.indent,items:[{start:n,key:e,sep:s}]};this.onKeyLine=!0,this.stack[this.stack.length-1]=o}else yield*this.lineEnd(e)}*blockScalar(e){switch(this.type){case"space":case"comment":case"newline":e.props.push(this.sourceToken);return;case"scalar":if(e.source=this.source,this.atNewLine=!0,this.indent=0,this.onNewLine){let i=this.source.indexOf(`
`)+1;for(;i!==0;)this.onNewLine(this.offset+i),i=this.source.indexOf(`
`,i)+1}yield*this.pop();break;default:yield*this.pop(),yield*this.step()}}*blockMap(e){let i=e.items[e.items.length-1];switch(this.type){case"newline":if(this.onKeyLine=!1,i.value){let n="end"in i.value?i.value.end:void 0;(Array.isArray(n)?n[n.length-1]:void 0)?.type==="comment"?n?.push(this.sourceToken):e.items.push({start:[this.sourceToken]})}else i.sep?i.sep.push(this.sourceToken):i.start.push(this.sourceToken);return;case"space":case"comment":if(i.value)e.items.push({start:[this.sourceToken]});else if(i.sep)i.sep.push(this.sourceToken);else{if(this.atIndentedComment(i.start,e.indent)){let s=e.items[e.items.length-2]?.value?.end;if(Array.isArray(s)){yn(s,i.start),s.push(this.sourceToken),e.items.pop();return}}i.start.push(this.sourceToken)}return}if(this.indent>=e.indent){let n=!this.onKeyLine&&this.indent===e.indent,s=n&&(i.sep||i.explicitKey)&&this.type!=="seq-item-ind",o=[];if(s&&i.sep&&!i.value){let r=[];for(let a=0;a<i.sep.length;++a){let l=i.sep[a];switch(l.type){case"newline":r.push(a);break;case"space":break;case"comment":l.indent>e.indent&&(r.length=0);break;default:r.length=0}}r.length>=2&&(o=i.sep.splice(r[1]))}switch(this.type){case"anchor":case"tag":s||i.value?(o.push(this.sourceToken),e.items.push({start:o}),this.onKeyLine=!0):i.sep?i.sep.push(this.sourceToken):i.start.push(this.sourceToken);return;case"explicit-key-ind":!i.sep&&!i.explicitKey?(i.start.push(this.sourceToken),i.explicitKey=!0):s||i.value?(o.push(this.sourceToken),e.items.push({start:o,explicitKey:!0})):this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:[this.sourceToken],explicitKey:!0}]}),this.onKeyLine=!0;return;case"map-value-ind":if(i.explicitKey)if(i.sep)if(i.value)e.items.push({start:[],key:null,sep:[this.sourceToken]});else if($t(i.sep,"map-value-ind"))this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:o,key:null,sep:[this.sourceToken]}]});else if(Ro(i.key)&&!$t(i.sep,"newline")){let r=Jt(i.start),a=i.key,l=i.sep;l.push(this.sourceToken),delete i.key,delete i.sep,this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:r,key:a,sep:l}]})}else o.length>0?i.sep=i.sep.concat(o,this.sourceToken):i.sep.push(this.sourceToken);else if($t(i.start,"newline"))Object.assign(i,{key:null,sep:[this.sourceToken]});else{let r=Jt(i.start);this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:r,key:null,sep:[this.sourceToken]}]})}else i.sep?i.value||s?e.items.push({start:o,key:null,sep:[this.sourceToken]}):$t(i.sep,"map-value-ind")?this.stack.push({type:"block-map",offset:this.offset,indent:this.indent,items:[{start:[],key:null,sep:[this.sourceToken]}]}):i.sep.push(this.sourceToken):Object.assign(i,{key:null,sep:[this.sourceToken]});this.onKeyLine=!0;return;case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":{let r=this.flowScalar(this.type);s||i.value?(e.items.push({start:o,key:r,sep:[]}),this.onKeyLine=!0):i.sep?this.stack.push(r):(Object.assign(i,{key:r,sep:[]}),this.onKeyLine=!0);return}default:{let r=this.startBlockValue(e);if(r){if(r.type==="block-seq"){if(!i.explicitKey&&i.sep&&!$t(i.sep,"newline")){yield*this.pop({type:"error",offset:this.offset,message:"Unexpected block-seq-ind on same line with key",source:this.source});return}}else n&&e.items.push({start:o});this.stack.push(r);return}}}}yield*this.pop(),yield*this.step()}*blockSequence(e){let i=e.items[e.items.length-1];switch(this.type){case"newline":if(i.value){let n="end"in i.value?i.value.end:void 0;(Array.isArray(n)?n[n.length-1]:void 0)?.type==="comment"?n?.push(this.sourceToken):e.items.push({start:[this.sourceToken]})}else i.start.push(this.sourceToken);return;case"space":case"comment":if(i.value)e.items.push({start:[this.sourceToken]});else{if(this.atIndentedComment(i.start,e.indent)){let s=e.items[e.items.length-2]?.value?.end;if(Array.isArray(s)){yn(s,i.start),s.push(this.sourceToken),e.items.pop();return}}i.start.push(this.sourceToken)}return;case"anchor":case"tag":if(i.value||this.indent<=e.indent)break;i.start.push(this.sourceToken);return;case"seq-item-ind":if(this.indent!==e.indent)break;i.value||$t(i.start,"seq-item-ind")?e.items.push({start:[this.sourceToken]}):i.start.push(this.sourceToken);return}if(this.indent>e.indent){let n=this.startBlockValue(e);if(n){this.stack.push(n);return}}yield*this.pop(),yield*this.step()}*flowCollection(e){let i=e.items[e.items.length-1];if(this.type==="flow-error-end"){let n;do yield*this.pop(),n=this.peek(1);while(n?.type==="flow-collection")}else if(e.end.length===0){switch(this.type){case"comma":case"explicit-key-ind":!i||i.sep?e.items.push({start:[this.sourceToken]}):i.start.push(this.sourceToken);return;case"map-value-ind":!i||i.value?e.items.push({start:[],key:null,sep:[this.sourceToken]}):i.sep?i.sep.push(this.sourceToken):Object.assign(i,{key:null,sep:[this.sourceToken]});return;case"space":case"comment":case"newline":case"anchor":case"tag":!i||i.value?e.items.push({start:[this.sourceToken]}):i.sep?i.sep.push(this.sourceToken):i.start.push(this.sourceToken);return;case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":{let s=this.flowScalar(this.type);!i||i.value?e.items.push({start:[],key:s,sep:[]}):i.sep?this.stack.push(s):Object.assign(i,{key:s,sep:[]});return}case"flow-map-end":case"flow-seq-end":e.end.push(this.sourceToken);return}let n=this.startBlockValue(e);n?this.stack.push(n):(yield*this.pop(),yield*this.step())}else{let n=this.peek(2);if(n.type==="block-map"&&(this.type==="map-value-ind"&&n.indent===e.indent||this.type==="newline"&&!n.items[n.items.length-1].sep))yield*this.pop(),yield*this.step();else if(this.type==="map-value-ind"&&n.type!=="flow-collection"){let s=bn(n),o=Jt(s);Bo(e);let r=e.end.splice(1,e.end.length);r.push(this.sourceToken);let a={type:"block-map",offset:e.offset,indent:e.indent,items:[{start:o,key:e,sep:r}]};this.onKeyLine=!0,this.stack[this.stack.length-1]=a}else yield*this.lineEnd(e)}}flowScalar(e){if(this.onNewLine){let i=this.source.indexOf(`
`)+1;for(;i!==0;)this.onNewLine(this.offset+i),i=this.source.indexOf(`
`,i)+1}return{type:e,offset:this.offset,indent:this.indent,source:this.source}}startBlockValue(e){switch(this.type){case"alias":case"scalar":case"single-quoted-scalar":case"double-quoted-scalar":return this.flowScalar(this.type);case"block-scalar-header":return{type:"block-scalar",offset:this.offset,indent:this.indent,props:[this.sourceToken],source:""};case"flow-map-start":case"flow-seq-start":return{type:"flow-collection",offset:this.offset,indent:this.indent,start:this.sourceToken,items:[],end:[]};case"seq-item-ind":return{type:"block-seq",offset:this.offset,indent:this.indent,items:[{start:[this.sourceToken]}]};case"explicit-key-ind":{this.onKeyLine=!0;let i=bn(e),n=Jt(i);return n.push(this.sourceToken),{type:"block-map",offset:this.offset,indent:this.indent,items:[{start:n,explicitKey:!0}]}}case"map-value-ind":{this.onKeyLine=!0;let i=bn(e),n=Jt(i);return{type:"block-map",offset:this.offset,indent:this.indent,items:[{start:n,key:null,sep:[this.sourceToken]}]}}}return null}atIndentedComment(e,i){return this.type!=="comment"||this.indent<=i?!1:e.every(n=>n.type==="newline"||n.type==="space")}*documentEnd(e){this.type!=="doc-mode"&&(e.end?e.end.push(this.sourceToken):e.end=[this.sourceToken],this.type==="newline"&&(yield*this.pop()))}*lineEnd(e){switch(this.type){case"comma":case"doc-start":case"doc-end":case"flow-seq-end":case"flow-map-end":case"map-value-ind":yield*this.pop(),yield*this.step();break;case"newline":this.onKeyLine=!1;default:e.end?e.end.push(this.sourceToken):e.end=[this.sourceToken],this.type==="newline"&&(yield*this.pop())}}};function tl(t){let e=t.prettyErrors!==!1;return{lineCounter:t.lineCounter||e&&new Si||null,prettyErrors:e}}function Oo(t,e={}){let{lineCounter:i,prettyErrors:n}=tl(e),s=new wi(i?.addNewLine),o=new yi(e),r=null;for(let a of o.compose(s.parse(t),!0,t.length))if(!r)r=a;else if(r.options.logLevel!=="silent"){r.errors.push(new tt(a.range.slice(0,2),"MULTIPLE_DOCS","Source contains multiple documents; please use YAML.parseAllDocuments()"));break}return n&&i&&(r.errors.forEach(es(t,i)),r.warnings.forEach(es(t,i))),r}function ms(t,e,i){let n;typeof e=="function"?n=e:i===void 0&&e&&typeof e=="object"&&(i=e);let s=Oo(t,i);if(!s)return null;if(s.warnings.forEach(o=>Ki(s.options.logLevel,o)),s.errors.length>0){if(s.options.logLevel!=="silent")throw s.errors[0];s.errors=[]}return s.toJS(Object.assign({reviver:n},i))}function hs(t,e,i){let n=null;if(typeof e=="function"||Array.isArray(e)?n=e:i===void 0&&e&&(i=e),typeof i=="string"&&(i=i.length),typeof i=="number"){let s=Math.round(i);i=s<1?void 0:s>8?{indent:8}:{indent:s}}if(t===void 0){let{keepUndefined:s}=i??e??{};if(!s)return}return qe(t)&&!n?t.toString(i):new yt(t,n,i).toString(i)}var ps=["standard","poster"],nl=["default","accent","info","warn","ok"];function xt(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function Q(t){if(typeof t!="string")return;let e=t.trim();return e.length>0?e:void 0}function vi(t,e){let i=t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");return i.length>0?i:e}function sl(t){return/[\u2e80-\u9fff\uf900-\ufaff\u3000-\u303f\uff00-\uffef]/.test(t)}function Qt(t){if(Array.isArray(t))return t.map(e=>typeof e=="string"||typeof e=="number"?String(e).trim():"").filter(e=>e.length>0);if(typeof t=="string"){let e=t.trim();return e?e.includes("\xB7")?e.split("\xB7").map(i=>i.trim()).filter(Boolean):[e]:[]}return[]}function Do(t){let e=Q(t);if(e&&nl.includes(e))return e}function No(t,e,i){if(t==null)return{provided:!1,empty:!1};if(typeof t=="boolean")return{provided:!0,empty:!0};if(typeof t=="string"){let c=Qt(t);return c.length===0?{provided:!0,empty:!0}:{provided:!0,empty:!1,rail:{id:e,title:i,items:c}}}if(!xt(t))return{provided:!0,empty:!0};let n=Qt(t.items??t.entries??t.rules??t.points),s=Array.isArray(t.sections)?t.sections:[],o=[];for(let c of s){if(!xt(c))continue;let u=Q(c.title),f=Qt(c.items??c.entries);u&&f.length>0&&o.push({title:u,items:f})}let r=Q(t.subtitle),a=Q(t.title)??i,l=Q(t.id)??e;return n.length===0&&o.length===0?{provided:!0,empty:!0}:{provided:!0,empty:!1,rail:{id:l,title:a,...r?{subtitle:r}:{},items:n,...o.length>0?{sections:o}:{}}}}function Po(t,e,i,n,s){if(typeof t=="string"){let p=t.trim();return p?{id:vi(p,`${e}-mod-${i+1}`),title:p,items:[]}:null}if(!xt(t))return s.push({code:"INVALID_MODULE",severity:"error",path:n,message:`Module at ${n} must be an object or string.`,repairHint:"Define `{ id, title, items: [...] }` for each module."}),null;let o=Q(t.title)??"";o||s.push({code:"MISSING_MODULE_TITLE",severity:"error",path:`${n}.title`,message:`Module at ${n} is missing a \`title\`.`,repairHint:"Provide a concise module name."});let r=Q(t.id)??vi(o,`${e}-mod-${i+1}`),a=Q(t.badge),l=t.accent===!0,c=Do(t.tone),u=Qt(t.items??t.classifications??t.categories),f=Qt(t.pills??t.tags),h=Q(t.meta);return{id:r,title:o||r,...a?{badge:a}:{},...l?{accent:!0}:{},...c?{tone:c}:{},items:u,...f.length>0?{pills:f}:{},...h?{meta:h}:{}}}function gs(t){let e=[],i={leftRailProvided:!1,leftRailEmpty:!1,rightRailProvided:!1,rightRailEmpty:!1},n=t.trim();if(!n)return e.push({code:"EMPTY_SPEC",severity:"error",path:"$",message:"House diagram spec input is empty.",repairHint:"Provide a YAML or JSON house diagram specification with title, roof.goal, layers, and bottomBar.invariant."}),{spec:null,rawFlags:i,diagnostics:e};let s;try{s=ms(n)}catch($){let E=$,B=E.linePos?.[0]?` (line ${E.linePos[0].line}, col ${E.linePos[0].col})`:"";return e.push({code:"YAML_PARSE_ERROR",severity:"error",path:"$",message:`Failed to parse YAML/JSON specification${B}: ${E.message??String($)}`,repairHint:"Check indentation, colons, and quotes in the YAML or JSON document."}),{spec:null,rawFlags:i,diagnostics:e}}if(!xt(s))return e.push({code:"INVALID_ROOT",severity:"error",path:"$",message:"Specification root must be a YAML/JSON object mapping.",actual:typeof s,expected:"object",repairHint:"Wrap fields such as title, roof, layers, and bottomBar in a top-level mapping."}),{spec:null,rawFlags:i,diagnostics:e};let o=Q(s.title)??"";o||e.push({code:"MISSING_TITLE",severity:"error",path:"title",message:"Specification is missing a non-empty `title`.",repairHint:'Add `title: "<Diagram Title>"` to frame what system or architecture the reader is viewing.'});let r=Q(s.subtitle),a=Q(s.kicker),l=Q(s.locale),c=l==="zh-CN"||l==="zh"?"zh-CN":l==="en"?"en":sl(o)?"zh-CN":"en",u=c==="zh-CN",f="editorial-paper";if(s.theme!==void 0){let $=Q(s.theme);$&&_t.includes($)?f=$:e.push({code:"INVALID_THEME",severity:"error",path:"theme",message:`Unknown theme "${String(s.theme)}".`,actual:String(s.theme),expected:_t.join(" | "),repairHint:`Choose one of the supported themes: ${_t.join(", ")}.`})}let h;if(s.density!==void 0){let $=Q(s.density);$&&ps.includes($)?h=$:e.push({code:"INVALID_DENSITY",severity:"error",path:"density",message:`Unknown density "${String(s.density)}".`,actual:String(s.density),expected:ps.join(" | "),repairHint:`Choose one of: ${ps.join(", ")}.`})}let p=u?"\u8BBE\u8BA1\u76EE\u6807":"DESIGN GOAL",b="",d=[];typeof s.roof=="string"?b=s.roof.trim():xt(s.roof)&&(p=Q(s.roof.label)??p,b=Q(s.roof.goal)??Q(s.roof.text)??"",d=Qt(s.roof.metrics)),b||e.push({code:"MISSING_ROOF_GOAL",severity:"error",path:"roof.goal",message:"Specification is missing `roof.goal`.",repairHint:'Add `roof: { goal: "<outcome> while <architectural tension/constraint>" }` rather than repeating the title.'});let y=No(s.leftRail,"left-rail",u?"\u5165\u53E3\u4E0E\u4E0A\u4E0B\u6587":"Context & Entry");i.leftRailProvided=y.provided,i.leftRailEmpty=y.empty;let T=No(s.rightRail,"right-rail",u?"\u6CBB\u7406\u4E0E\u7EA6\u675F":"Governance & Constraints");i.rightRailProvided=T.provided,i.rightRailEmpty=T.empty;let g=[];Array.isArray(s.layers)?s.layers.forEach(($,E)=>{if(!xt($)){e.push({code:"INVALID_LAYER",severity:"error",path:`layers[${E}]`,message:`Layer at index ${E} must be an object.`,repairHint:"Provide `{ id, title, modules: [...] }` for each layer."});return}let B=Q($.title)??"";B||e.push({code:"MISSING_LAYER_TITLE",severity:"error",path:`layers[${E}].title`,message:`Layer at index ${E} is missing a \`title\`.`,repairHint:'Give each layer a concise responsibility title answering "what kind of thing belongs here?".'});let C=Q($.id)??vi(B,`layer-${E+1}`),_=Q($.subtitle),F=Q($.badge),O=Q($.flowLabel),Y=typeof $.columns=="number"&&Number.isInteger($.columns)&&$.columns>0?$.columns:void 0,I=[];Array.isArray($.groups)&&$.groups.forEach((P,W)=>{if(!xt(P))return;let z=Q(P.title)??`Group ${W+1}`,U=Q(P.id)??vi(z,`${C}-group-${W+1}`),X=Q(P.badge),H=Do(P.tone),ue=[];Array.isArray(P.modules)&&P.modules.forEach((Se,le)=>{let ge=Po(Se,U,le,`layers[${E}].groups[${W}].modules[${le}]`,e);ge&&ue.push(ge)}),I.push({id:U,title:z,...X?{badge:X}:{},...H?{tone:H}:{},modules:ue})});let N=[];!Array.isArray($.modules)&&I.length===0?e.push({code:"MISSING_MODULES",severity:"error",path:`layers[${E}].modules`,message:`Layer "${B||C}" must define \`modules\` or \`groups\`.`,repairHint:"Add 2 to 5 modules under `modules:` (or sub-domain blocks under `groups:`)."}):Array.isArray($.modules)&&$.modules.forEach((P,W)=>{let z=Po(P,C,W,`layers[${E}].modules[${W}]`,e);z&&N.push(z)}),g.push({id:C,title:B||C,..._?{subtitle:_}:{},...F?{badge:F}:{},...Y?{columns:Y}:{},...O?{flowLabel:O}:{},...I.length>0?{groups:I}:{},modules:N})}):e.push({code:"MISSING_LAYERS",severity:"error",path:"layers",message:"Specification must define a `layers` array (3\u20135 responsibility layers, or 3\u20138 in poster mode).",repairHint:"Add `layers:` with 3 to 5 responsibility layers, each containing 2 to 5 modules."});let x=u?"\u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF":"ARCHITECTURAL INVARIANT",m="",v,w=[];if(typeof s.bottomBar=="string")m=s.bottomBar.trim();else if(xt(s.bottomBar)){if(x=Q(s.bottomBar.label)??x,m=Q(s.bottomBar.invariant)??Q(s.bottomBar.text)??Q(s.bottomBar.outcome)??"",v=Q(s.bottomBar.note),Array.isArray(s.bottomBar.pillars))for(let $ of s.bottomBar.pillars){if(!xt($))continue;let E=Q($.title),B=Q($.detail??$.text);E&&B&&w.push({title:E,detail:B})}}else typeof s.bottomInvariant=="string"&&(m=s.bottomInvariant.trim());m||e.push({code:"MISSING_BOTTOM_INVARIANT",severity:"error",path:"bottomBar.invariant",message:"Specification is missing `bottomBar.invariant`.",repairHint:'Add `bottomBar: { invariant: "<what may vary, what must stay stable, and what crosses a boundary>" }`.'});let S=Q(s.id)??vi(o,"house-diagram");return{spec:{id:S,...a?{kicker:a}:{},title:o||S,...r?{subtitle:r}:{},locale:c,theme:f,...h?{density:h}:{},roof:{label:p,goal:b,...d.length>0?{metrics:d}:{}},...y.rail?{leftRail:y.rail}:{},layers:g,...T.rail?{rightRail:T.rail}:{},bottomBar:{label:x,invariant:m,...v?{note:v}:{},...w.length>0?{pillars:w}:{}}},rawFlags:i,diagnostics:e}}function ki(t){return t.toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]/g)??[]}function ol(t,e){if(t.length===0||e.length===0)return 0;let i=new Set(t),n=new Set(e),s=0;for(let r of i)n.has(r)&&(s+=1);let o=new Set([...i,...n]).size;return o===0?0:s/o}var rl=new Set(["system architecture","product architecture","technical architecture","platform architecture","configuration platform","technical solution","architecture overview","capability map","house diagram","platform overview"]),ll=new Set(["\u7CFB\u7EDF\u67B6\u6784","\u4EA7\u54C1\u67B6\u6784","\u6280\u672F\u67B6\u6784","\u5E73\u53F0\u67B6\u6784","\u914D\u7F6E\u5E73\u53F0","\u6280\u672F\u65B9\u6848","\u67B6\u6784\u603B\u89C8","\u80FD\u529B\u5730\u56FE","\u80FD\u529B\u5168\u666F"]),al=[/\bwhile\b/i,/\bwithout\b/i,/\brather than\b/i,/\binstead of\b/i,/\beven when\b/i,/\bso that\b/i,/\bwithin\b/i,/\bunder\b/i,/\bbetween\b/i,/\bbalanc(e|ing)\b/i,/\bkeep(ing|s)?\b.+\b(governable|bounded|stable|safe|auditable|reusable|isolated|consistent|legible|verifiable)\b/i,/\bpreserv(e|ing)\b/i,/\bprevent(ing)?\b/i,/\bavoid(ing)?\b/i,/\bseparat(e|ing)\b/i,/\bisolat(e|ing)\b/i,/\bconstrain(t|ed|ing)?\b/i,/\bbound(ed|ary|aries)\b/i,/\btrade[- ]?off\b/i],cl=[/同时/,/而不/,/而非/,/兼顾/,/保持/,/避免/,/防止/,/隔离/,/分离/,/约束/,/边界/,/可控/,/可审计/,/可复用/,/不越权/,/不牺牲/,/在不.+下/,/在.+前提/,/既.+又/,/既要.+又要/];function ul(t){return/[\u2e80-\u9fff]/.test(t)}function Ti(t){return ul(t)?cl.some(e=>e.test(t)):al.some(e=>e.test(t))}function bs(t,e){let i=t.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,""),n=e.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"");if(!i||!n)return!1;if(i===n||rl.has(e.trim().toLowerCase())||ll.has(e.trim()))return!0;let s=ki(t),o=ki(e);return!!(ol(s,o)>=.72&&!Ti(e)||n.length<=i.length+6&&n.includes(i)&&!Ti(e))}function xn(t,e={leftRailProvided:!1,leftRailEmpty:!1,rightRailProvided:!1,rightRailEmpty:!1},i={}){let n=[],s=i.strict===!0,o=t.density==="poster",r=o?8:5,a=o?8:5;t.roof.goal&&(bs(t.title,t.roof.goal)?n.push({code:"ROOF_REPEATS_TITLE",severity:"error",path:"roof.goal",message:`Roof goal "${t.roof.goal}" names a subject or repeats the title instead of stating an architectural design goal.`,actual:t.roof.goal,expected:"One sentence naming an outcome + tension/constraint",repairHint:'Rewrite `roof.goal` as an outcome paired with a constraint, e.g. "Reuse stable capabilities while keeping local differences governable."'}):Ti(t.roof.goal)||n.push({code:"ROOF_MISSING_TENSION",severity:s?"error":"warning",path:"roof.goal",message:`Roof goal "${t.roof.goal}" states an aim without an explicit tension or architectural constraint.`,actual:t.roof.goal,expected:'Outcome + constraint (e.g. "... while keeping ... bounded/governable")',repairHint:'Add the trade-off or constraint the architecture resolves (using "while", "without", "within", or "\u540C\u65F6/\u800C\u4E0D/\u7EA6\u675F").'})),e.leftRailProvided&&e.leftRailEmpty&&n.push({code:"EMPTY_RAIL",severity:s?"error":"warning",path:"leftRail",message:"`leftRail` was declared without real items and was automatically omitted.",repairHint:"Either populate `leftRail.items` / `leftRail.sections` with concrete entries or remove `leftRail`."}),e.rightRailProvided&&e.rightRailEmpty&&n.push({code:"EMPTY_RAIL",severity:s?"error":"warning",path:"rightRail",message:"`rightRail` was declared without real items and was automatically omitted.",repairHint:"Either populate `rightRail.items` / `rightRail.sections` with constraints or remove `rightRail`."}),(t.layers.length<3||t.layers.length>r)&&n.push({code:"LAYER_COUNT_OUT_OF_RANGE",severity:"error",path:"layers",message:`House diagram (${t.density??"standard"}) requires 3 to ${r} responsibility layers, found ${t.layers.length}.`,actual:t.layers.length,expected:`3-${r}`,repairHint:t.layers.length<3?`Separate distinct kinds of responsibility into 3\u2013${r} layers.`:`Consolidate layers by responsibility boundary to stay within 3\u2013${r} scannable layers.`});let l=new Set,c=new Set;if(t.layers.forEach((u,f)=>{l.has(u.id)&&n.push({code:"DUPLICATE_LAYER_ID",severity:"error",path:`layers[${f}].id`,message:`Duplicate layer id "${u.id}".`,actual:u.id,repairHint:"Give every layer a distinct `id` so Mermaid output and bilingual parity checks stay unambiguous."}),l.add(u.id);let h=Ye(u);if((h.length<2||h.length>a)&&n.push({code:"MODULE_COUNT_OUT_OF_RANGE",severity:"error",path:`layers[${f}].modules`,message:`Layer "${u.title}" has ${h.length} module(s); expected 2 to ${a} modules per layer.`,actual:h.length,expected:`2-${a}`,repairHint:h.length<2?"Split a monolithic module into distinct sibling capabilities or merge the layer if it holds only one box.":`Group fine-grained boxes into 2\u2013${a} modules or set \`density: poster\` with sub-domain groups.`}),u.groups){let p=new Set;u.groups.forEach((b,d)=>{p.has(b.id)&&n.push({code:"DUPLICATE_GROUP_ID",severity:"error",path:`layers[${f}].groups[${d}].id`,message:`Duplicate group id "${b.id}" in layer "${u.id}".`,actual:b.id,repairHint:"Give each sub-domain group inside a layer a unique `id`."}),p.add(b.id),(b.modules.length<1||b.modules.length>4)&&n.push({code:"GROUP_MODULE_COUNT_OUT_OF_RANGE",severity:"error",path:`layers[${f}].groups[${d}].modules`,message:`Group "${b.title}" has ${b.modules.length} module(s); expected 1 to 4 per sub-domain group.`,actual:b.modules.length,expected:"1-4",repairHint:"Keep 1 to 4 cohesive modules inside each sub-domain group."}),b.modules.forEach((y,T)=>{c.has(y.id)&&n.push({code:"DUPLICATE_MODULE_ID",severity:"error",path:`layers[${f}].groups[${d}].modules[${T}].id`,message:`Duplicate module id "${y.id}".`,actual:y.id,repairHint:"Assign a unique `id` to every module across the house."}),c.add(y.id),y.items.length===0&&n.push({code:"MODULE_MISSING_CLASSIFICATIONS",severity:s?"error":"warning",path:`layers[${f}].groups[${d}].modules[${T}].items`,message:`Module "${y.title}" has no second-level classification items.`,repairHint:"Add 2\u20134 short classifications under `items:` so readers can place capabilities inside the module."})})})}u.modules.forEach((p,b)=>{c.has(p.id)&&n.push({code:"DUPLICATE_MODULE_ID",severity:"error",path:`layers[${f}].modules[${b}].id`,message:`Duplicate module id "${p.id}".`,actual:p.id,repairHint:"Assign a unique `id` to every module across the house."}),c.add(p.id),p.items.length===0&&n.push({code:"MODULE_MISSING_CLASSIFICATIONS",severity:s?"error":"warning",path:`layers[${f}].modules[${b}].items`,message:`Module "${p.title}" has no second-level classification items.`,repairHint:"Add 2\u20134 short classifications under `items:` so readers can place capabilities inside the module."})})}),t.bottomBar.invariant){let u=ki(t.bottomBar.invariant);u.length<4&&n.push({code:"BOTTOM_INVARIANT_TOO_SHORT",severity:s?"error":"warning",path:"bottomBar.invariant",message:`Bottom invariant "${t.bottomBar.invariant}" is too brief to state an architectural boundary.`,actual:u.length,expected:">= 4 tokens",repairHint:"State what may vary, what must remain stable, and what crosses an architectural boundary."})}return n}function Sn(t,e){let i=[],n=t.density??"standard",s=e.density??"standard";n!==s&&i.push({code:"PARITY_DENSITY_MISMATCH",severity:"error",path:"density",message:`Density mode differs: "${n}" vs "${s}".`,actual:`${n} vs ${s}`,expected:n,repairHint:"Ensure both localized specs share the same `density` mode."});let o=t.roof.metrics?.length??0,r=e.roof.metrics?.length??0;o!==r&&i.push({code:"PARITY_ROOF_METRICS",severity:"warning",path:"roof.metrics",message:`Roof metrics count differs (${o} vs ${r}).`,actual:`${o} vs ${r}`,expected:o,repairHint:"Align `roof.metrics` items one-to-one across both language specs."});let a=!!t.leftRail,l=!!e.leftRail,c=!!t.rightRail,u=!!e.rightRail,f=a===l&&c===u,h=(x,m,v)=>{if(!!x!=!!m){i.push({code:"PARITY_RAIL_MISMATCH",severity:"error",path:v,message:`${v} presence differs between "${t.id}" (${!!x}) and "${e.id}" (${!!m}).`,actual:`${!!x} vs ${!!m}`,expected:"identical presence",repairHint:`Ensure both localized specs either include \`${v}\` or omit it.`});return}if(!x||!m)return;x.items.length!==m.items.length&&i.push({code:"PARITY_RAIL_ITEM_COUNT",severity:"warning",path:`${v}.items`,message:`${v} item count differs (${x.items.length} vs ${m.items.length}).`,actual:`${x.items.length} vs ${m.items.length}`,expected:"matching item counts",repairHint:`Align bullet points in \`${v}.items\` across both language versions.`});let w=x.sections?.length??0,S=m.sections?.length??0;w!==S?i.push({code:"PARITY_RAIL_SECTION_COUNT",severity:"warning",path:`${v}.sections`,message:`${v} section count differs (${w} vs ${S}).`,actual:`${w} vs ${S}`,expected:w,repairHint:`Align \`${v}.sections\` structure across both language versions.`}):x.sections&&m.sections&&x.sections.forEach((k,$)=>{let E=m.sections[$];k.items.length!==E.items.length&&i.push({code:"PARITY_RAIL_ITEM_COUNT",severity:"warning",path:`${v}.sections[${$}].items`,message:`${v} section ${$} item count differs (${k.items.length} vs ${E.items.length}).`,actual:`${k.items.length} vs ${E.items.length}`,expected:k.items.length,repairHint:`Align section items across \`${v}.sections[${$}]\`.`})})};h(t.leftRail,e.leftRail,"leftRail"),h(t.rightRail,e.rightRail,"rightRail"),t.layers.length!==e.layers.length&&i.push({code:"PARITY_LAYER_COUNT",severity:"error",path:"layers",message:`Layer count mismatch: ${t.layers.length} vs ${e.layers.length}.`,actual:`${t.layers.length} vs ${e.layers.length}`,expected:t.layers.length,repairHint:"Both localized specs must contain the exact same layers in the same order."});let p=Math.min(t.layers.length,e.layers.length);for(let x=0;x<p;x+=1){let m=t.layers[x],v=e.layers[x];m.id!==v.id&&i.push({code:"PARITY_LAYER_ID",severity:"error",path:`layers[${x}].id`,message:`Layer ${x} id mismatch: "${m.id}" vs "${v.id}".`,actual:`${m.id} vs ${v.id}`,expected:m.id,repairHint:"Use identical stable ASCII `id` keys across both `zh` and `en` specs while localizing `title`."});let w=m.groups??[],S=v.groups??[];if(w.length!==S.length)i.push({code:"PARITY_GROUP_COUNT",severity:"error",path:`layers[${x}].groups`,message:`Group count mismatch in layer "${m.id}": ${w.length} vs ${S.length}.`,actual:`${w.length} vs ${S.length}`,expected:w.length,repairHint:"Ensure both localized specs share the same sub-domain `groups` in each layer."});else for(let B=0;B<w.length;B+=1)w[B].id!==S[B].id&&i.push({code:"PARITY_GROUP_ID",severity:"error",path:`layers[${x}].groups[${B}].id`,message:`Group id mismatch at ${m.id}.groups[${B}]: "${w[B].id}" vs "${S[B].id}".`,actual:`${w[B].id} vs ${S[B].id}`,expected:w[B].id,repairHint:"Share identical group `id` values across both localized specs."});let k=Ye(m),$=Ye(v);k.length!==$.length&&i.push({code:"PARITY_MODULE_COUNT",severity:"error",path:`layers[${x}].modules`,message:`Module count mismatch in layer "${m.id}": ${k.length} vs ${$.length}.`,actual:`${k.length} vs ${$.length}`,expected:k.length,repairHint:"Ensure each layer has identical module boxes across both locales."});let E=Math.min(k.length,$.length);for(let B=0;B<E;B+=1){let C=k[B],_=$[B];C.id!==_.id&&i.push({code:"PARITY_MODULE_ID",severity:"error",path:`layers[${x}].modules[${B}].id`,message:`Module id mismatch at ${m.id}[${B}]: "${C.id}" vs "${_.id}".`,actual:`${C.id} vs ${_.id}`,expected:C.id,repairHint:"Share identical `id` values across localized modules."}),C.items.length!==_.items.length&&i.push({code:"PARITY_CLASSIFICATION_COUNT",severity:"warning",path:`layers[${x}].modules[${B}].items`,message:`Classification item count differs in "${C.id}": ${C.items.length} vs ${_.items.length}.`,actual:`${C.items.length} vs ${_.items.length}`,expected:C.items.length,repairHint:"Keep localized second-level classification lists aligned one-to-one."});let F=C.pills?.length??0,O=_.pills?.length??0;F!==O&&i.push({code:"PARITY_PILL_COUNT",severity:"warning",path:`layers[${x}].modules[${B}].pills`,message:`Tech/protocol pill count differs in "${C.id}": ${F} vs ${O}.`,actual:`${F} vs ${O}`,expected:F,repairHint:"Keep `pills` lists aligned across both locales."})}}let b=t.bottomBar.pillars?.length??0,d=e.bottomBar.pillars?.length??0;b!==d&&i.push({code:"PARITY_PILLAR_COUNT",severity:"warning",path:"bottomBar.pillars",message:`Bottom bar pillar count differs (${b} vs ${d}).`,actual:`${b} vs ${d}`,expected:b,repairHint:"Align `bottomBar.pillars` across both locales."});let y=t.layers.reduce((x,m)=>x+Ye(m).length,0),T=e.layers.reduce((x,m)=>x+Ye(m).length,0);return{equal:!i.some(x=>x.severity==="error")&&i.length===0,diagnostics:i,summary:{layersLeft:t.layers.length,layersRight:e.layers.length,modulesLeft:y,modulesRight:T,railsMatch:f}}}var fl=`id: global-commerce-os
kicker: CAPABILITY HOUSE \xB7 HIGH-DENSITY ENTERPRISE ARCHITECTURE
title: Global Multi-Domain Commerce Operating System
subtitle: End-to-end 1440px poster separating localized storefront rules from isolated core ledgers
locale: en
theme: editorial-paper
density: poster
roof:
  label: SYSTEM DESIGN GOAL
  goal: Scale multi-country and omnichannel commerce experiments rapidly while keeping ledger state, funds safety, and SLO boundaries isolated
  metrics:
    - 12 Countries \xB7 4 Currencies
    - 99.99% Checkout SLA
    - 4-Domain Contract Isolation
    - $0.00 Ledger Variance
leftRail:
  id: ingress-channels
  title: Traffic & Triggers
  subtitle: External callers & batch entry
  sections:
    - title: SYNC STOREFRONTS
      items:
        - Web & Mobile Storefront
        - Partner Checkout API
        - Store POS Terminals
    - title: ASYNC TRIGGERS
      items:
        - Subscription Renewal Cron
        - PSP Webhook Callbacks
        - Warehouse WMS Feeds
layers:
  - id: ingress-edge
    title: Experience & Ingress Edge
    subtitle: Channel adaptation, edge routing, and identity hydration before hitting core services
    badge: EDGE \xB7 CDN
    flowLabel: Normalized checkout intent + tenant locale context
    modules:
      - id: storefront-bff
        title: Storefront BFF
        badge: SSR
        tone: info
        items: [slot composition, localized strings, hydration cache]
        pills: [Cloudflare, Edge]
        meta: P99 < 45ms \xB7 Edge KV
      - id: gateway-auth
        title: API Gateway & Auth
        badge: ZERO-TRUST
        items: [JWT verify, tenant scoping, rate limiting]
        pills: [OAuth2, mTLS]
        meta: WAF + per-IP token bucket
      - id: pos-sync-edge
        title: Retail POS Adapter
        badge: OFFLINE-OK
        items: [idempotent queue, receipt sync, barcode lookup]
        pills: [gRPC, SQLite]
        meta: Store LAN partition tolerant
  - id: control-plane
    title: Policy, Risk & Governance Control Plane
    subtitle: Declarative configuration rules evaluated without mutating downstream ledgers
    badge: POLICY PLANE
    flowLabel: Immutable pricing snapshot + risk verdict token
    groups:
      - id: commercial-policy
        title: Commercial Policy Engine
        badge: CONFIG
        modules:
          - id: pricing-tax
            title: Pricing & Tax Policy
            items: [market overrides, VAT rounding, currency locked]
            pills: [Decimal, ISO-4217]
            meta: Versioned per market SHA
          - id: promo-guard
            title: Promo Eligibility
            items: [stacking matrix, burn caps, audience tags]
            pills: [CEL, Dry-Run]
            meta: Blocks double discount bleed
      - id: trust-risk
        title: Fraud & Compliance Shield
        badge: RISK
        modules:
          - id: risk-scoring
            title: Real-Time Risk Scorer
            badge: GUARD
            tone: warn
            items: [velocity limits, device graph, step-up 3DS]
            pills: [Rules, ML]
            meta: Fails closed > 250ms budget
          - id: geo-compliance
            title: Regional Compliance
            items: [tax invoice format, sanctions check, consent log]
            pills: [GDPR, PCI]
            meta: Zero PII in analytics bus
  - id: execution-core
    title: Four-Domain Core Execution Plane
    subtitle: Strictly separated Trade, Funds, and Growth services linked via immutable contracts
    badge: ISOLATED CORE
    flowLabel: Transactional outbox events + idempotency key
    groups:
      - id: trade-domain
        title: Trade Domain
        badge: ORDER
        modules:
          - id: catalog-inv
            title: Catalog & Stock
            items: [SKU availability, soft holds, warehouse split]
            pills: [CQRS, Redis]
            meta: TTL 15m seat/cart hold
          - id: order-engine
            title: Order State Machine
            badge: CORE
            tone: accent
            items: [state transitions, split shipments, refund DAG]
            pills: [Postgres, Optimistic]
            meta: Single-owner row lock
      - id: funds-domain
        title: Funds Domain
        badge: LEDGER
        modules:
          - id: psp-orchestrator
            title: Payment Router
            tone: ok
            items: [Stripe/Adyen switch, 3DS capture, retry]
            pills: [ISO-8583, TLS]
            meta: Auto-failover @ > 2% err
          - id: double-entry-ledger
            title: Double-Entry Ledger
            badge: $0.00
            tone: accent
            items: [FIFO credit lots, settlement lock, clawbacks]
            pills: [Append-Only, Audit]
            meta: Sum(Debit) == Sum(Credit)
      - id: growth-domain
        title: Growth & Payout
        badge: ATTRIB
        modules:
          - id: entitlement-wallet
            title: Entitlements & Credits
            items: [gift grant, promo burn, partial clawback]
            pills: [FIFO, Idempotent]
            meta: 4-ledger strict separation
          - id: commission-settle
            title: Affiliate Settlement
            items: [hold window, chargeback claw, tax export]
            pills: [T+14 Hold, ACH]
            meta: Blocks unsettle payout
  - id: fact-fabric
    title: Authoritative Facts & Async Event Fabric
    subtitle: Append-only source of truth and guaranteed at-least-once event propagation
    badge: STORAGE
    flowLabel: OpenTelemetry traces + reconciliation heartbeats
    modules:
      - id: sku-master
        title: Item Master Catalog
        items: [canonical SKU IDs, variants, lifecycle states]
        pills: [Schema-v4]
        meta: Read-only downstreams
      - id: stock-journal
        title: Inventory Move Log
        items: [append-only deltas, bin moves, cycle count]
        pills: [Sharded, WAL]
        meta: Reconciliation every 5m
      - id: order-events
        title: Order Event Store
        tone: info
        items: [immutable transitions, schema registry, replay]
        pills: [Proto, Kafka]
        meta: 7-year cold S3 archive
      - id: outbox-relay
        title: Transactional Outbox
        items: [CDC publisher, dead-letter queue, backoff]
        pills: [Debezium, DLQ]
        meta: Zero dual-write drift
  - id: runtime-sre
    title: Cloud-Native Runtime & SRE Foundations
    subtitle: Shared multi-region compute, key management, and automated reconciliation gates
    badge: INFRA
    modules:
      - id: tenant-iso
        title: Tenant & KMS Boundary
        items: [per-country encryption keys, VPC peering, IAM]
        pills: [KMS, SPIFFE]
        meta: Zero cross-tenant key reuse
      - id: multi-region
        title: Multi-Region Compute
        items: [active-active pods, health probes, blue-green]
        pills: [K8s, Envoy]
        meta: RPO < 5s \xB7 RTO < 60s
      - id: slo-recon
        title: Daily Reconciliation Bot
        tone: ok
        items: [PSP vs ledger diff, stale hold sweep, PagerDuty]
        pills: [OTel, Prometheus]
        meta: Blocks deploy on > $0 diff
rightRail:
  id: platform-governance
  title: Governance Bounds
  subtitle: Pre-merge & runtime safety
  sections:
    - title: PRE-MERGE CI GATES
      items:
        - Contract diff & schema check
        - Cross-domain write lint
        - Promo margin floor sim
    - title: RUNTIME GUARDRAILS
      items:
        - Strict market isolation
        - Circuit breaker on PSP > 2%
        - Read-only settlement lock
bottomBar:
  label: ARCHITECTURAL INVARIANTS & RELIABILITY PILLARS
  invariant: Local markets may customize presentation and eligibility policies at the control plane, and they must never fork order state machines, cross-write another domain's ledger, or disburse commissions before settlement.
  pillars:
    - title: 1. Strict Domain Ownership
      detail: Only Orders writes order states; only Ledger posts balance mutations.
    - title: 2. Integer-Cent Double Entry
      detail: Every credit grant, burn, and partial clawback sums strictly to $0.00.
    - title: 3. Transactional Outbox Only
      detail: State commit and event emission share one ACID transaction\u2014zero dual writes.
    - title: 4. Bounded Blast Radius
      detail: Pre-merge config lint catches multi-market or high-margin mutations before rollout.
`,dl=`id: global-commerce-os
kicker: \u80FD\u529B\u5C4B\u9AD8\u5BC6\u5EA6\u5927\u56FE \xB7 \u4F01\u4E1A\u7EA7\u5E73\u53F0\u67B6\u6784
title: \u5168\u7403\u591A\u57DF\u5546\u4E1A\u4EA4\u6613\u64CD\u4F5C\u7CFB\u7EDF
subtitle: 1440px \u9AD8\u5BC6\u5EA6\u67B6\u6784\u5168\u666F\uFF1A\u628A\u533A\u57DF\u4F53\u9A8C\u5DEE\u5F02\u9694\u79BB\u5728\u63A7\u5236\u9762\uFF0C\u5B88\u4F4F\u56DB\u57DF\u8D26\u672C\u4E0E\u8D44\u91D1\u8FB9\u754C
locale: zh-CN
theme: editorial-paper
density: poster
roof:
  label: \u7CFB\u7EDF\u8BBE\u8BA1\u76EE\u6807
  goal: \u5FEB\u901F\u652F\u6491\u591A\u56FD\u5BB6\u4E0E\u5168\u6E20\u9053\u5546\u4E1A\u5B9E\u9A8C\uFF0C\u540C\u65F6\u4FDD\u6301\u56DB\u57DF\u5951\u7EA6\u9694\u79BB\u3001\u8D44\u91D1\u6838\u7B97\u96F6\u5DEE\u9519\u4E0E\u53EF\u7528\u6027\u8FB9\u754C\u53EF\u63A7
  metrics:
    - 12 \u56FD\u5BB6 \xB7 4 \u7ED3\u7B97\u5E01\u79CD
    - 99.99% \u7ED3\u8D26\u53EF\u7528\u6027
    - \u56DB\u57DF\u53EA\u8BFB\u5951\u7EA6\u9694\u79BB
    - $0.00 \u8D26\u672C\u8BD5\u7B97\u5DEE\u989D
leftRail:
  id: ingress-channels
  title: \u5165\u53E3\u6D41\u91CF\u4E0E\u89E6\u53D1\u6E90
  subtitle: \u540C\u6B65\u7EC8\u7AEF\u4E0E\u5F02\u6B65\u56DE\u8C03
  sections:
    - title: \u540C\u6B65\u5546\u4E1A\u89E6\u70B9
      items:
        - Web \u4E0E\u79FB\u52A8\u7AEF\u5546\u57CE
        - \u5408\u4F5C\u65B9\u5F00\u653E\u7ED3\u8D26 API
        - \u7EBF\u4E0B\u95E8\u5E97 POS \u6536\u94F6\u7AEF
    - title: \u5F02\u6B65\u4E8B\u4EF6\u89E6\u53D1
      items:
        - \u8BA2\u9605\u5468\u671F\u81EA\u52A8\u7EED\u8D39
        - \u652F\u4ED8\u6E20\u9053 Webhook \u56DE\u8C03
        - \u4ED3\u50A8 WMS \u5C65\u7EA6\u56DE\u6267
layers:
  - id: ingress-edge
    title: \u4F53\u9A8C\u7F16\u6392\u4E0E\u8FB9\u7F18\u63A5\u5165\u5C42
    subtitle: \u5728\u8BF7\u6C42\u8FDB\u5165\u6838\u5FC3\u57DF\u4E4B\u524D\u5B8C\u6210\u6E20\u9053\u9002\u914D\u3001\u8FB9\u7F18\u7F13\u5B58\u4E0E\u79DF\u6237\u8EAB\u4EFD\u6C34\u5408
    badge: EDGE \xB7 CDN
    flowLabel: \u6807\u51C6\u5316\u7ED3\u8D26\u610F\u56FE + \u533A\u57DF\u79DF\u6237\u4E0A\u4E0B\u6587
    modules:
      - id: storefront-bff
        title: \u5546\u57CE\u8FB9\u7F18\u805A\u5408 (BFF)
        badge: SSR
        tone: info
        items: [\u533A\u5757\u69FD\u4F4D\u7F16\u6392, \u591A\u8BED\u8A00\u6587\u6848, \u8FB9\u7F18\u6E32\u67D3\u7F13\u5B58]
        pills: [Cloudflare, Edge]
        meta: P99 < 45ms \xB7 Edge KV
      - id: gateway-auth
        title: \u7EDF\u4E00\u7F51\u5173\u4E0E\u96F6\u4FE1\u4EFB\u9274\u6743
        badge: ZERO-TRUST
        items: [JWT \u6821\u9A8C, \u79DF\u6237\u9694\u79BB\u6807\u7B7E, \u4EE4\u724C\u6876\u9650\u6D41]
        pills: [OAuth2, mTLS]
        meta: WAF + \u5355 IP \u7A81\u53D1\u9650\u6D41
      - id: pos-sync-edge
        title: \u95E8\u5E97 POS \u79BB\u7EBF\u9002\u914D\u5668
        badge: \u65AD\u7F51\u53EF\u7528
        items: [\u672C\u5730\u5E42\u7B49\u961F\u5217, \u5C0F\u7968\u540C\u6B65, \u6761\u7801\u68C0\u7D22]
        pills: [gRPC, SQLite]
        meta: \u5BB9\u5FCD\u95E8\u5E97\u5C40\u57DF\u7F51\u6296\u52A8
  - id: control-plane
    title: \u7B56\u7565\u3001\u5B9A\u4EF7\u4E0E\u98CE\u63A7\u63A7\u5236\u9762
    subtitle: \u58F0\u660E\u5F0F\u89C4\u5219\u5728\u6B64\u6C42\u503C\u4E0E\u62E6\u622A\uFF0C\u7EDD\u4E0D\u76F4\u63A5\u5199\u5165\u4E0B\u6E38\u8D44\u91D1\u6216\u8BA2\u5355\u8D26\u672C
    badge: \u63A7\u5236\u9762
    flowLabel: \u4E0D\u53EF\u53D8\u5B9A\u4EF7\u5FEB\u7167 + \u5B9E\u65F6\u98CE\u63A7\u5224\u51B3\u51ED\u8BC1
    groups:
      - id: commercial-policy
        title: \u5546\u4E1A\u7B56\u7565\u5F15\u64CE
        badge: \u914D\u7F6E\u57DF
        modules:
          - id: pricing-tax
            title: \u5B9A\u4EF7\u4E0E\u533A\u57DF\u7A0E\u8D39\u7B56\u7565
            items: [\u533A\u57DF\u4EF7\u683C\u8986\u5199, VAT \u7A0E\u7387\u820D\u5165, \u9501\u6C47\u5E01\u79CD]
            pills: [Decimal, ISO-4217]
            meta: \u6309\u5E02\u573A\u7ED1\u5B9A\u7B56\u7565\u7248\u672C\u53F7
          - id: promo-guard
            title: \u4FC3\u9500\u51C6\u5165\u4E0E\u53E0\u52A0\u95E8\u7981
            items: [\u53E0\u5238\u77E9\u9635\u6821\u9A8C, \u8865\u8D34\u5C01\u9876\u7EBF, \u4EBA\u7FA4\u6807\u7B7E]
            pills: [CEL, Dry-Run]
            meta: \u963B\u65AD\u53CC\u91CD\u8865\u8D34\u6BDB\u5229\u51FA\u8840
      - id: trust-risk
        title: \u98CE\u63A7\u4E0E\u5408\u89C4\u9632\u7EBF
        badge: \u98CE\u63A7
        modules:
          - id: risk-scoring
            title: \u5B9E\u65F6\u53CD\u6B3A\u8BC8\u8BC4\u5206\u5668
            badge: \u5B88\u95E8\u5458
            tone: warn
            items: [\u9891\u6B21\u9608\u503C, \u8BBE\u5907\u6307\u7EB9\u56FE\u8C31, 3DS \u5F3A\u6821\u9A8C]
            pills: [Rules, ML]
            meta: \u8D85 250ms \u9884\u7B97\u964D\u7EA7\u4FDD\u62A4
          - id: geo-compliance
            title: \u533A\u57DF\u5408\u89C4\u4E0E\u9690\u79C1\u8131\u654F
            items: [\u7535\u5B50\u53D1\u7968\u683C\u5F0F, \u5236\u88C1\u540D\u5355\u6838\u67E5, \u6388\u6743\u5B58\u8BC1]
            pills: [GDPR, PCI]
            meta: PII \u4E25\u7981\u8FDB\u5165\u5206\u6790\u603B\u7EBF
  - id: execution-core
    title: \u56DB\u57DF\u6838\u5FC3\u4EA4\u6613\u6267\u884C\u5C42
    subtitle: \u4EA4\u6613\u3001\u8D44\u91D1\u4E0E\u8425\u9500\u5206\u4F63\u4E25\u683C\u5206\u57DF\uFF0C\u6240\u6709\u8DE8\u57DF\u534F\u4F5C\u901A\u8FC7\u4E0D\u53EF\u53D8\u5951\u7EA6\u4F20\u9012
    badge: \u4E25\u683C\u5206\u57DF
    flowLabel: \u4E8B\u52A1\u53D1\u4EF6\u7BB1\u4E8B\u4EF6 + \u5168\u5C40\u5E42\u7B49\u952E
    groups:
      - id: trade-domain
        title: \u4EA4\u6613\u9886\u57DF (Trade)
        badge: \u8BA2\u5355\u57DF
        modules:
          - id: catalog-inv
            title: \u5546\u54C1\u76EE\u5F55\u4E0E\u5E93\u5B58\u9884\u5360
            items: [SKU \u53EF\u552E\u6027, 15 \u5206\u949F\u9501\u5E93, \u4ED3\u7F51\u62C6\u5355]
            pills: [CQRS, Redis]
            meta: TTL \u81EA\u52A8\u91CA\u653E\u8D85\u65F6\u9501\u5355
          - id: order-engine
            title: \u8BA2\u5355\u6743\u5A01\u72B6\u6001\u673A
            badge: CORE
            tone: accent
            items: [\u5355\u5411\u72B6\u6001\u6D41\u8F6C, \u591A\u5305\u88F9\u5C65\u7EA6, \u9006\u5411\u9000\u6B3E DAG]
            pills: [Postgres, \u4E50\u89C2\u9501]
            meta: \u8BA2\u5355\u4E3B\u5B9E\u4F53\u552F\u4E00\u5199\u5165\u6743
      - id: funds-domain
        title: \u8D44\u91D1\u9886\u57DF (Funds)
        badge: \u8D26\u672C\u57DF
        modules:
          - id: psp-orchestrator
            title: \u591A\u6E20\u9053\u652F\u4ED8\u8DEF\u7531
            tone: ok
            items: [Stripe/Adyen \u5207\u6362, \u9884\u6388\u6743\u8BF7\u6B3E, \u91CD\u8BD5]
            pills: [ISO-8583, TLS]
            meta: \u901A\u9053\u62A5\u9519 > 2% \u81EA\u52A8\u5207\u6D41
          - id: double-entry-ledger
            title: \u590D\u5F0F\u8D22\u52A1\u603B\u8D26\u5185\u6838
            badge: $0.00
            tone: accent
            items: [\u501F\u8D37\u5E73\u8861\u5206\u5F55, \u7ED3\u7B97\u9501\u5B9A, \u9000\u6B3E\u6BD4\u4F8B\u8FFD\u56DE]
            pills: [\u53EA\u8FFD\u52A0, \u5BA1\u8BA1]
            meta: \u501F\u65B9\u603B\u989D == \u8D37\u65B9\u603B\u989D
      - id: growth-domain
        title: \u8425\u9500\u4E0E\u5206\u4F63\u9886\u57DF
        badge: \u6743\u76CA\u57DF
        modules:
          - id: entitlement-wallet
            title: \u8D60\u91D1\u4E0E\u5238\u6838\u9500\u8D26\u672C
            items: [\u8D60\u91D1\u53D1\u653E, FIFO \u6838\u9500, \u90E8\u5206\u9000\u6B3E\u56DE\u6536]
            pills: [FIFO, \u5E42\u7B49]
            meta: \u56DB\u8D26\u672C\u9694\u79BB\u9884\u7B97\u4E0E\u8D1F\u503A
          - id: commission-settle
            title: \u5206\u4F63\u8BA1\u63D0\u4E0E\u51FA\u6B3E\u95F8\u95E8
            items: [T+14 \u89C2\u5BDF\u7A97, \u62D2\u4ED8\u6263\u56DE, \u7A0E\u52A1\u62A5\u8868\u5F52\u6863]
            pills: [T+14, ACH]
            meta: \u62E6\u622A\u672A\u7ED3\u6E05\u5148\u884C\u6253\u6B3E
  - id: fact-fabric
    title: \u9886\u57DF\u6743\u5A01\u4E8B\u5B9E\u4E0E\u5F02\u6B65\u4E8B\u4EF6\u603B\u7EBF
    subtitle: \u53EA\u8FFD\u52A0\u8D26\u672C\u5B58\u50A8\u4E0E\u57FA\u4E8E\u4E8B\u52A1\u53D1\u4EF6\u7BB1\u7684\u81F3\u5C11\u4E00\u6B21\u53EF\u9760\u6295\u9012
    badge: \u4E8B\u5B9E\u5C42
    flowLabel: \u5168\u94FE\u8DEF\u89C2\u6D4B Trace + \u65E5\u7EC8\u5BF9\u8D26\u5FC3\u8DF3
    modules:
      - id: sku-master
        title: \u5546\u54C1\u4E3B\u6570\u636E\u4E2D\u5FC3
        items: [\u6807\u51C6 SKU \u7F16\u7801, \u89C4\u683C\u7248\u672C, \u751F\u547D\u5468\u671F\u72B6\u6001]
        pills: [Schema-v4]
        meta: \u4E0B\u6E38\u7CFB\u7EDF\u4E25\u683C\u53EA\u8BFB
      - id: stock-journal
        title: \u5E93\u5B58\u6D41\u6C34\u65E5\u8BB0\u8D26
        items: [\u8FFD\u52A0\u5F0F\u51FA\u5165\u5E93, \u8D27\u4F4D\u8C03\u62E8, \u5FAA\u73AF\u76D8\u70B9\u5DEE\u989D]
        pills: [\u5206\u7247, WAL]
        meta: \u6BCF 5 \u5206\u949F\u81EA\u52A8\u62BD\u6837\u6838\u5BF9
      - id: order-events
        title: \u4E0D\u53EF\u53D8\u8BA2\u5355\u4E8B\u4EF6\u5E93
        tone: info
        items: [\u5168\u91CF\u6D41\u8F6C\u5FEB\u7167, Schema \u6F14\u8FDB\u6821\u9A8C, \u5386\u53F2\u56DE\u653E]
        pills: [Proto, Kafka]
        meta: S3 \u51B7\u5B58\u5F52\u6863\u4FDD\u7559 7 \u5E74
      - id: outbox-relay
        title: \u4E8B\u52A1\u53D1\u4EF6\u7BB1\u4E2D\u7EE7\u5668
        items: [CDC \u65E5\u5FD7\u6355\u83B7, \u6B7B\u4FE1\u961F\u5217, \u6307\u6570\u9000\u907F\u91CD\u8BD5]
        pills: [Debezium, DLQ]
        meta: \u5F7B\u5E95\u6D88\u9664\u53CC\u5199\u4E0D\u4E00\u81F4
  - id: runtime-sre
    title: \u4E91\u539F\u751F\u8FD0\u884C\u65F6\u4E0E SRE \u5E95\u5EA7
    subtitle: \u591A\u533A\u57DF\u8BA1\u7B97\u8C03\u5EA6\u3001\u5BC6\u94A5\u9694\u79BB\u4EE5\u53CA\u963B\u65AD\u5F02\u5E38\u53D8\u66F4\u7684\u65E5\u7EC8\u5BF9\u8D26\u673A\u5668\u4EBA
    badge: \u57FA\u7840\u8BBE\u65BD
    modules:
      - id: tenant-iso
        title: \u79DF\u6237\u9694\u79BB\u4E0E\u5BC6\u94A5\u6258\u7BA1
        items: [\u6309\u56FD\u5BB6\u62C6\u5206 KMS \u5BC6\u94A5, VPC \u9694\u79BB, \u96F6\u4FE1\u4EFB ACL]
        pills: [KMS, SPIFFE]
        meta: \u4E25\u7981\u8DE8\u56FD\u6DF7\u7528\u4E3B\u5BC6\u94A5
      - id: multi-region
        title: \u591A\u6D3B\u5BB9\u5668\u8FD0\u884C\u65F6
        items: [\u8DE8\u533A\u53CC\u6D3B\u8282\u70B9, \u63A2\u9488\u7194\u65AD, \u84DD\u7EFF\u65E0\u635F\u53D1\u5E03]
        pills: [K8s, Envoy]
        meta: RPO < 5s \xB7 RTO < 60s
      - id: slo-recon
        title: \u65E5\u7EC8\u81EA\u52A8\u5BF9\u8D26\u5B88\u591C\u4EBA
        tone: ok
        items: [\u652F\u4ED8\u901A\u9053\u5BF9\u8D26, \u50F5\u6B7B\u9501\u5E93\u6E05\u7406, \u503C\u73ED\u544A\u8B66]
        pills: [OTel, Prom]
        meta: \u8D26\u5DEE > $0 \u81EA\u52A8\u9501\u5B9A\u53D1\u5E03
rightRail:
  id: platform-governance
  title: \u6CBB\u7406\u4E0E\u786C\u7EA6\u675F
  subtitle: \u5408\u5E76\u524D\u4E0E\u8FD0\u884C\u65F6\u53CC\u91CD\u5B88\u95E8
  sections:
    - title: PR \u5408\u5E76\u524D\u9759\u6001\u95E8\u7981
      items:
        - \u5951\u7EA6\u4E0E Schema \u517C\u5BB9\u68C0\u9A8C
        - \u8DE8\u9886\u57DF\u76F4\u5199\u89C4\u5219\u9759\u6001\u62E6\u622A
        - \u4FC3\u9500\u6BDB\u5229\u4E0B\u9650\u6C99\u76D2\u8BD5\u7B97
    - title: \u751F\u4EA7\u8FD0\u884C\u65F6\u4E0D\u53D8\u91CF
      items:
        - \u5E02\u573A\u914D\u7F6E\u4E0A\u4E0B\u6587\u786C\u9694\u79BB
        - \u901A\u9053\u5F02\u5E38 > 2% \u81EA\u52A8\u7194\u65AD
        - \u5DF2\u7ED3\u6E05\u8D26\u671F\u6C38\u4E45\u53EA\u8BFB\u9501\u5B9A
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u53EF\u9760\u6027\u56DB\u5927\u652F\u67F1
  invariant: \u5404\u56FD\u5E02\u573A\u53EF\u4EE5\u5728\u63A7\u5236\u9762\u5B9A\u5236\u5C55\u793A\u903B\u8F91\u4E0E\u4FC3\u9500\u7B56\u7565\uFF0C\u4F46\u7EDD\u4E0D\u5141\u8BB8\u5206\u53C9\u8BA2\u5355\u72B6\u6001\u673A\u3001\u8D8A\u6743\u76F4\u5199\u4ED6\u57DF\u8D26\u672C\u6216\u5728\u8BA2\u5355\u7ED3\u6E05\u524D\u63D0\u524D\u51FA\u6B3E\u5206\u4F63\u3002
  pillars:
    - title: 1. \u9886\u57DF\u552F\u4E00\u5199\u5165\u6743
      detail: \u8BA2\u5355\u72B6\u6001\u53EA\u7531\u4EA4\u6613\u57DF\u5199\u5165\uFF1B\u8D44\u91D1\u4F59\u989D\u53D8\u52A8\u53EA\u80FD\u7531\u603B\u8D26\u51ED\u8BC1\u9A71\u52A8\u3002
    - title: 2. \u6574\u6570\u5206\u590D\u5F0F\u5E73\u8861
      detail: \u6BCF\u7B14\u8D60\u91D1\u53D1\u653E\u3001\u6838\u9500\u4E0E\u90E8\u5206\u9000\u6B3E\u8FFD\u56DE\u5747\u6EE1\u8DB3\u501F\u8D37 $0.00 \u5DEE\u989D\u3002
    - title: 3. \u4E8B\u52A1\u53D1\u4EF6\u7BB1\u6295\u9012
      detail: \u9886\u57DF\u72B6\u6001\u843D\u5E93\u4E0E\u4E8B\u4EF6\u5199\u5165\u5171\u4EAB\u672C\u5730 ACID \u4E8B\u52A1\uFF0C\u675C\u7EDD\u53CC\u5199\u6F02\u79FB\u3002
    - title: 4. \u7206\u70B8\u534A\u5F84\u9759\u6001\u5C01\u9876
      detail: \u914D\u7F6E\u53D8\u66F4\u5728 CI \u9636\u6BB5\u63D0\u524D\u62E6\u622A\u8DE8\u5E02\u573A\u6C61\u67D3\u4E0E\u8D1F\u6BDB\u5229\u53E0\u5238\u7EC4\u5408\u3002
`,ml=`id: production-ai-agent-platform
kicker: CAPABILITY HOUSE \xB7 PRODUCTION AGENTIC SYSTEMS
title: Production AI Coding & Research Agent Platform
subtitle: High-density 1440px architecture isolating context planning, sandboxed tools, and multi-provider model routing
locale: en
theme: blueprint-slate
density: poster
roof:
  label: SYSTEM DESIGN GOAL
  goal: Deliver fast autonomous multi-step execution while keeping prompt cache hot, tool side effects sandboxed, and spend bounded
  metrics:
    - TTFT < 350ms P95
    - Zero-Trust Tool Sandbox
    - Prompt-Cache Sticky Routing
    - 100% Trace Replay
leftRail:
  id: agent-surfaces
  title: Ingress & Triggers
  subtitle: Interactive & headless runs
  sections:
    - title: INTERACTIVE CLIENTS
      items:
        - IDE Extension & CLI
        - Web Workspace SSE
        - Multimodal Voice Input
    - title: AUTOMATED WORKERS
      items:
        - GitHub PR Review Bot
        - Scheduled Cron Triggers
        - Eval Harness Runner
layers:
  - id: session-ingress
    title: Session Gateway & Streaming Ingress
    subtitle: Manages long-lived SSE streams, cancellation tokens, and workspace isolation
    badge: STREAM \xB7 SSE
    flowLabel: Scoped turn context + workspace handle
    modules:
      - id: sse-hub
        title: SSE & Turn Streamer
        badge: LIVE
        tone: info
        items: [token delta framing, reconnect cursor, abort signal]
        pills: [SSE, Abort]
        meta: 0 buffered flush latency
      - id: auth-quota
        title: Identity & Plan Gate
        items: [Org seat claims, PAYG credit check, rate bursts]
        pills: [OAuth, Credits]
        meta: Hard pre-flight budget check
      - id: ws-mount
        title: Workspace Mount Locker
        items: [repo path ACL, git branch isolate, scratch temp]
        pills: [Linux NS]
        meta: Blocks cross-session reads
  - id: agent-runtime
    title: Planning, Memory & Context Engineering
    subtitle: Controls context window budgets, compaction boundaries, and cited evidence retrieval
    badge: RUNTIME
    flowLabel: Approved tool intent + compacted context
    groups:
      - id: state-planning
        title: State & Turn Planning
        badge: LOOP
        modules:
          - id: turn-planner
            title: Plan/Execute State Machine
            badge: CORE
            tone: accent
            items: [plan mode handoff, retry bound 2x, step checklist]
            pills: [DAG, JSON]
            meta: Max 2 retries before re-plan
          - id: compactor
            title: Deterministic Compactor
            items: [pinned request summary, tool trim, artifact links]
            pills: [Lossless-Ref]
            meta: Preserves prefix cache hits
      - id: grounding-rag
        title: Grounding & Retrieval
        badge: INDEX
        modules:
          - id: hybrid-rag
            title: Hybrid Lexical + Vector
            tone: info
            items: [BM25 + embeddings, abstention threshold, top-K]
            pills: [Vectorize]
            meta: Aborts off-topic hallucinations
          - id: citation-check
            title: Evidence Verifier
            items: [span binding, file line links, truth guard]
            pills: [Verified-Ref]
            meta: Zero fabricated file paths
  - id: tool-sandbox
    title: Tool Execution & Policy Sandbox
    subtitle: Isolates shell, file, browser, and external plugins behind allowlists and human gates
    badge: ZERO-TRUST
    flowLabel: Model inference request + cache affinity key
    groups:
      - id: sandbox-exec
        title: Sandboxed Runtimes
        badge: ISOLATED
        modules:
          - id: fs-shell
            title: Workspace FS & Shell
            items: [patch edits, process timeouts, daemon kill]
            pills: [Linux VM]
            meta: No unapproved root escalation
          - id: browser-sandbox
            title: Ephemeral Browser Agent
            tone: warn
            items: [isolated origin, DOM bbox facts, auth block]
            pills: [Playwright]
            meta: Halts cleanly at login/CAPTCHA
      - id: approval-gates
        title: Policy & Plugin Proxies
        badge: GUARD
        modules:
          - id: secret-proxy
            title: Token-Swap Proxy
            tone: ok
            items: [placeholder env vars, per-host swap, zero logs]
            pills: [GitHub, GDrive]
            meta: Raw keys never enter prompt
          - id: human-gate
            title: Human Confirmation Gate
            tone: warn
            items: [publish switches, destructive rm, prod push]
            pills: [Explicit-Ack]
            meta: Blocks irreversible actions
  - id: model-gateway
    title: Model Gateway & Quota Router
    subtitle: Pure policy routing preserving prompt-cache locality while capping spend
    badge: ROUTING
    flowLabel: Usage receipt + distributed telemetry spans
    modules:
      - id: task-router
        title: Task Profile Matcher
        badge: POLICY
        tone: accent
        items: [cheap explore vs hard fix, depth hint, first-match]
        pills: [Flash, Pro]
        meta: 100% deterministic ruleset
      - id: cache-sticky
        title: Prompt-Cache Affinity
        items: [session pinning, peak window dodge, warm prefix]
        pills: [Prefix-Hash]
        meta: +68% cached token ratio
      - id: forward-fallback
        title: Forward-Only Fallback
        items: [429 cooldown skip, error escalation, zero loop]
        pills: [Circuit-Break]
        meta: Escalates upward only
      - id: daily-cap
        title: Spend & Token Ceiling
        items: [per-turn limit, daily org quota, audit receipt]
        pills: [USD-Cap]
        meta: Hard stop on runaway loops
  - id: eval-serving
    title: Evaluation, Telemetry & Inference Serving
    subtitle: Continuous regression gates and high-throughput GPU runtime backends
    badge: SERVING
    modules:
      - id: golden-eval
        title: Offline Golden Eval
        items: [trajectory assertions, regression diff, latency]
        pills: [CI-Gate]
        meta: Blocks degraded prompts
      - id: trace-store
        title: Transcript & Trace Log
        items: [compact jsonl, tool timing, replay bundle]
        pills: [OTel, JSONL]
        meta: Full step reproducibility
      - id: gpu-pool
        title: Quantized Serving Pool
        items: [prefix-aware batching, speculative decode, autoscaling]
        pills: [FP8, vLLM]
        meta: SLA <= 35ms/token output
      - id: kms-vault
        title: Scoped Secret Vault
        tone: ok
        items: [HMAC webhook verify, tenant KMS, audit rotate]
        pills: [HSM, TLS]
        meta: Zero cross-tenant state
rightRail:
  id: safety-gates
  title: Safety & Eval Bounds
  subtitle: Enforced every turn
  sections:
    - title: PRE-RELEASE BENCHMARKS
      items:
        - Trajectory accuracy >= 96%
        - Abstention false hit <= 1%
        - Prefix cache retention >= 80%
    - title: RUNTIME INVARIANTS
      items:
        - Credentials swapped at host edge
        - Host facts verify UI claims
        - Destructive ops need user ack
bottomBar:
  label: ARCHITECTURAL INVARIANTS & RELIABILITY PILLARS
  invariant: "Planning, tool execution, and model routing stay cleanly decoupled: raw credentials never enter model prompts, cache-sticky routing avoids mid-session thrashing, and irreversible external side effects pause for explicit human approval."
  pillars:
    - title: 1. Zero Credential Exposure
      detail: Agents see stand-in env tokens swapped strictly at outbound allowlisted proxies.
    - title: 2. Cache-First Continuity
      detail: Compaction and model pinning preserve prompt prefixes instead of invalidating cache.
    - title: 3. Grounded Tool Evidence
      detail: Final reports cite only directly observed file paths, exit codes, and host facts.
    - title: 4. Explicit Human Checkpoints
      detail: Publishing, pushing, and subscriber emails stop at auditable human gates.
`,hl=`id: production-ai-agent-platform
kicker: \u80FD\u529B\u5C4B\u9AD8\u5BC6\u5EA6\u5927\u56FE \xB7 \u751F\u4EA7\u7EA7\u667A\u80FD\u4F53\u5E95\u5EA7
title: \u751F\u4EA7\u7EA7 AI \u7F16\u7A0B\u4E0E\u7814\u7A76\u667A\u80FD\u4F53\u5E73\u53F0
subtitle: 1440px \u9AD8\u5BC6\u5EA6\u67B6\u6784\u5168\u666F\uFF1A\u9694\u79BB\u89C4\u5212\u7F16\u6392\u3001\u96F6\u4FE1\u4EFB\u6C99\u76D2\u5DE5\u5177\u4E0E\u591A\u6E90\u7F13\u5B58\u7C98\u6027\u8DEF\u7531
locale: zh-CN
theme: blueprint-slate
density: poster
roof:
  label: \u7CFB\u7EDF\u8BBE\u8BA1\u76EE\u6807
  goal: \u5B9E\u73B0\u5FEB\u901F\u7684\u591A\u6B65\u81EA\u4E3B\u4EFB\u52A1\u6267\u884C\uFF0C\u540C\u65F6\u4FDD\u6301\u524D\u7F00\u7F13\u5B58\u547D\u4E2D\u7387\u3001\u5DE5\u5177\u526F\u4F5C\u7528\u6C99\u76D2\u9694\u79BB\u4E0E Token \u6210\u672C\u53EF\u63A7
  metrics:
    - \u9996\u5B57\u5EF6\u8FDF < 350ms P95
    - \u96F6\u4FE1\u4EFB\u5DE5\u5177\u6C99\u76D2
    - Prefix Cache \u7C98\u6027\u8DEF\u7531
    - 100% \u8F68\u8FF9\u53EF\u56DE\u653E
leftRail:
  id: agent-surfaces
  title: \u63A5\u5165\u89E6\u70B9\u4E0E\u89E6\u53D1\u6E90
  subtitle: \u4EA4\u4E92\u7EC8\u7AEF\u4E0E\u540E\u53F0\u6279\u5904\u7406
  sections:
    - title: \u5B9E\u65F6\u4EA4\u4E92\u7AEF
      items:
        - IDE \u6269\u5C55\u4E0E\u7EC8\u7AEF CLI
        - Web \u5DE5\u4F5C\u53F0 SSE \u6D41
        - \u591A\u6A21\u6001\u8BED\u97F3\u4E0E\u622A\u56FE\u8F93\u5165
    - title: \u81EA\u52A8\u5316\u8C03\u5EA6\u5668
      items:
        - GitHub PR \u81EA\u52A8\u5BA1\u9605\u5668
        - \u5B9A\u65F6 Cron \u89E6\u53D1\u4EFB\u52A1
        - \u79BB\u7EBF\u8BC4\u6D4B\u96C6\u56DE\u5F52 runner
layers:
  - id: session-ingress
    title: \u4F1A\u8BDD\u7F51\u5173\u4E0E\u6D41\u5F0F\u63A5\u5165\u5C42
    subtitle: \u7BA1\u7406\u957F\u8FDE\u63A5 SSE \u5E27\u6D41\u3001\u53D6\u6D88\u4FE1\u53F7\u4EE5\u53CA\u5355\u4F1A\u8BDD\u72EC\u7ACB\u5DE5\u4F5C\u533A\u6302\u8F7D\u9501
    badge: \u6D41\u5F0F \xB7 SSE
    flowLabel: \u5E26\u6743\u9650\u4F5C\u7528\u57DF\u7684\u56DE\u5408\u4E0A\u4E0B\u6587\u4E0E\u5DE5\u4F5C\u533A\u53E5\u67C4
    modules:
      - id: sse-hub
        title: SSE \u6D41\u5F0F\u5E27\u5206\u53D1\u67A2\u7EBD
        badge: LIVE
        tone: info
        items: [\u589E\u91CF token \u63A8\u9001, \u65AD\u7EBF\u6E38\u6807\u7EED\u4F20, \u53D6\u6D88\u4FE1\u53F7]
        pills: [SSE, Abort]
        meta: \u96F6\u7F13\u51B2\u5B9E\u65F6\u5237\u65B0\u5EF6\u8FDF
      - id: auth-quota
        title: \u8EAB\u4EFD\u9274\u6743\u4E0E\u989D\u5EA6\u9884\u68C0
        items: [\u56E2\u961F\u5E2D\u4F4D\u58F0\u660E, \u6309\u91CF\u4F59\u989D\u6821\u9A8C, \u5E76\u53D1\u6D41\u63A7]
        pills: [OAuth, \u989D\u5EA6]
        meta: \u53D1\u5F80\u6A21\u578B\u524D\u5F3A\u5236\u9884\u68C0\u9884\u7B97
      - id: ws-mount
        title: \u5DE5\u4F5C\u533A\u9694\u79BB\u6302\u8F7D\u9501
        items: [\u4ED3\u5E93\u76EE\u5F55 ACL, \u72EC\u7ACB\u5206\u652F\u6302\u8F7D, \u4E34\u65F6\u6C99\u76D2\u76D8]
        pills: [Linux NS]
        meta: \u7269\u7406\u963B\u65AD\u8DE8\u4F1A\u8BDD\u8BFB\u76D8\u8D8A\u6743
  - id: agent-runtime
    title: \u89C4\u5212\u7F16\u6392\u4E0E\u4E0A\u4E0B\u6587\u5DE5\u7A0B\u5C42
    subtitle: \u7BA1\u7406\u89C4\u5212/\u6267\u884C\u6A21\u5F0F\u5207\u6362\u3001\u786E\u5B9A\u6027\u4E0A\u4E0B\u6587\u538B\u7F29\u4E0E\u9632\u5E7B\u89C9\u8BC1\u636E\u53EC\u56DE
    badge: \u8FD0\u884C\u65F6
    flowLabel: \u5DF2\u6821\u9A8C\u5DE5\u5177\u8C03\u7528\u610F\u56FE + \u538B\u7F29\u540E\u524D\u7F00\u4E0A\u4E0B\u6587
    groups:
      - id: state-planning
        title: \u72B6\u6001\u4E0E\u56DE\u5408\u89C4\u5212
        badge: LOOP
        modules:
          - id: turn-planner
            title: \u89C4\u5212/\u6267\u884C\u53CC\u6001\u72B6\u6001\u673A
            badge: CORE
            tone: accent
            items: [\u89C4\u5212\u79FB\u4EA4\u95F8\u95E8, \u540C\u9519 2 \u6B21\u56DE\u9000, \u68C0\u67E5\u6E05\u5355]
            pills: [DAG, JSON]
            meta: \u8FDE\u7EED\u5931\u8D25 2 \u6B21\u81EA\u52A8\u91CD\u89C4\u5212
          - id: compactor
            title: \u786E\u5B9A\u6027\u4E0A\u4E0B\u6587\u538B\u7F29\u5668
            items: [\u951A\u5B9A\u7528\u6237\u539F\u59CB\u8BC9\u6C42, \u5386\u53F2\u6458\u8981, \u4EA7\u7269\u8DEF\u5F84]
            pills: [\u65E0\u635F\u5F15\u7528]
            meta: \u4FDD\u62A4\u524D\u7F00 Cache \u4E0D\u5931\u6548
      - id: grounding-rag
        title: \u8BC1\u636E\u68C0\u7D22\u4E0E\u6821\u9A8C
        badge: \u7D22\u5F15
        modules:
          - id: hybrid-rag
            title: \u8BCD\u6CD5+\u5411\u91CF\u6DF7\u5408\u53EC\u56DE
            tone: info
            items: [BM25 \u53CC\u5B57\u8BCD\u53EC\u56DE, \u5411\u91CF\u7CBE\u6392, \u62D2\u7B54\u95E8\u69DB]
            pills: [Vectorize]
            meta: \u547D\u4E2D\u4E0D\u8DB3\u4E3B\u52A8\u62D2\u7B54\u9632\u7F16\u9020
          - id: citation-check
            title: \u4E8B\u5B9E\u951A\u70B9\u68C0\u9A8C\u5668
            items: [\u6587\u4EF6\u884C\u53F7\u6821\u9A8C, \u7B26\u53F7\u5B58\u5728\u6027\u68C0\u67E5, \u771F\u503C\u95E8\u7981]
            pills: [\u5B9E\u6D4B\u5F15\u7528]
            meta: \u7981\u6B62\u8F93\u51FA\u672A\u8BFB\u53D6\u8FC7\u7684\u6587\u4EF6\u8DEF\u5F84
  - id: tool-sandbox
    title: \u5DE5\u5177\u6267\u884C\u4E0E\u7B56\u7565\u6C99\u76D2\u5C42
    subtitle: \u628A\u6587\u4EF6\u4FEE\u6539\u3001\u7EC8\u7AEF\u547D\u4EE4\u3001\u6D4F\u89C8\u5668\u4EA4\u4E92\u4E0E\u5916\u90E8\u51ED\u636E\u5168\u90E8\u9694\u79BB\u5728\u4EE3\u7406\u4E0E\u767D\u540D\u5355\u540E\u9762
    badge: \u96F6\u4FE1\u4EFB
    flowLabel: \u6A21\u578B\u63A8\u7406\u8DEF\u7531\u8BF7\u6C42 + Cache \u4EB2\u548C\u952E
    groups:
      - id: sandbox-exec
        title: \u9694\u79BB\u6267\u884C\u73AF\u5883
        badge: \u6C99\u76D2
        modules:
          - id: fs-shell
            title: \u53D7\u9650\u6587\u4EF6\u4E0E\u7EC8\u7AEF\u6C99\u76D2
            items: [\u8865\u4E01\u5DEE\u5206\u4FEE\u6539, \u8FDB\u7A0B\u8D85\u65F6\u63A7\u5236, \u5B88\u62A4\u8FDB\u7A0B\u7BA1\u7406]
            pills: [Linux VM]
            meta: \u65E0\u672A\u6388\u6743 root \u63D0\u6743\u8DEF\u5F84
          - id: browser-sandbox
            title: \u65E0\u5934\u6D4F\u89C8\u5668\u6267\u884C\u6C99\u76D2
            tone: warn
            items: [\u72EC\u7ACB\u57DF\u9694\u79BB, Host \u4E8B\u5B9E\u65AD\u8A00, \u9A8C\u8BC1\u7801\u6682\u505C]
            pills: [Playwright]
            meta: \u9047\u767B\u5F55\u5899\u6216\u98CE\u63A7\u7ACB\u5373\u4E0A\u62A5\u505C\u673A
      - id: approval-gates
        title: \u51ED\u636E\u4EE3\u7406\u4E0E\u4EBA\u7C7B\u95F8\u95E8
        badge: \u5B88\u95E8
        modules:
          - id: secret-proxy
            title: \u51FA\u53E3\u4EE4\u724C\u66FF\u6362\u7F51\u5173
            tone: ok
            items: [\u73AF\u5883\u53D8\u91CF\u5360\u4F4D\u7B26, \u6309\u767D\u540D\u5355\u57DF\u540D\u6362\u7B7E, \u7981\u6253\u65E5\u5FD7]
            pills: [GitHub, Drive]
            meta: \u771F\u5B9E\u5BC6\u94A5\u6C38\u4E0D\u8FDB\u5165\u63D0\u793A\u8BCD
          - id: human-gate
            title: \u4E0D\u53EF\u9006\u52A8\u4F5C\u4EBA\u7C7B\u786E\u8BA4\u95E8
            tone: warn
            items: [\u8349\u7A3F\u516C\u5F00\u53D1\u5E03, \u9AD8\u5371\u5220\u9664, \u751F\u4EA7\u5206\u652F\u76F4\u63A8]
            pills: [\u663E\u5F0F\u786E\u8BA4]
            meta: \u9AD8\u98CE\u9669\u72B6\u6001\u6D41\u8F6C\u5FC5\u987B\u4EBA\u7C7B\u62CD\u677F
  - id: model-gateway
    title: \u6A21\u578B\u7F51\u5173\u4E0E\u914D\u989D\u8DEF\u7531\u5C42
    subtitle: \u7EAF\u7B56\u7565\u8DEF\u7531\u5C42\uFF0C\u5728\u4E0D\u7834\u574F\u957F\u5BF9\u8BDD Prompt Cache \u7C98\u6027\u7684\u524D\u63D0\u4E0B\u538B\u4F4E\u5CF0\u503C\u6210\u672C
    badge: \u8DEF\u7531\u5C42
    flowLabel: \u7528\u91CF\u6536\u636E + \u5168\u94FE\u8DEF\u9065\u6D4B Span
    modules:
      - id: task-router
        title: \u4EFB\u52A1\u753B\u50CF\u8DEF\u7531\u5339\u914D\u5668
        badge: \u7B56\u7565
        tone: accent
        items: [\u8F7B\u91CF\u63A2\u7D22\u4E0E\u91CD\u63A8\u7406\u5206\u7EA7, \u6DF1\u5EA6\u63D0\u793A, \u9996\u5339\u914D]
        pills: [Flash, Pro]
        meta: 100% \u786E\u5B9A\u6027\u89C4\u5219\u8DEF\u7531\u8868
      - id: cache-sticky
        title: Prefix Cache \u7C98\u6027\u8C03\u5EA6
        items: [\u4F1A\u8BDD\u7C98\u6027\u7ED1\u5B9A, \u9AD8\u4EF7\u5CF0\u8C37\u907F\u9669, \u70ED\u524D\u7F00\u4FDD\u7559]
        pills: [\u524D\u7F00\u54C8\u5E0C]
        meta: \u7F13\u5B58 Token \u547D\u4E2D\u7387\u63D0\u5347 68%
      - id: forward-fallback
        title: \u5355\u5411\u5347\u7EA7\u4E0E\u6545\u969C\u6A2A\u79FB
        items: [429 \u51B7\u5374\u8DF3\u8FC7, \u62A5\u9519\u4EC5\u5411\u4E0A\u5347\u7EA7, \u9632\u9707\u8361]
        pills: [\u7194\u65AD\u4FDD\u62A4]
        meta: \u4E25\u7981\u964D\u7EA7\u6B7B\u5FAA\u73AF\u9707\u8361
      - id: daily-cap
        title: \u5355\u8F6E\u4E0E\u65E5\u9884\u7B97\u786C\u5C01\u9876
        items: [\u5355\u56DE\u5408 Token \u4E0A\u9650, \u6BCF\u65E5\u6D88\u8D39\u62A4\u680F, \u8DEF\u7531\u6536\u636E]
        pills: [\u9884\u7B97\u7194\u65AD]
        meta: \u6B7B\u5FAA\u73AF\u8DD1\u98DE\u5373\u65F6\u786C\u5207\u65AD
  - id: eval-serving
    title: \u8BC4\u6D4B\u56DE\u5F52\u3001\u89C2\u6D4B\u4E0E\u63A8\u7406\u670D\u52A1\u5C42
    subtitle: \u79BB\u7EBF\u9EC4\u91D1\u6D4B\u8BD5\u95E8\u7981\u4E0E\u524D\u7F00\u611F\u77E5\u7684\u9AD8\u541E\u5410 GPU \u63A8\u7406\u6C60
    badge: \u63A8\u7406\u5E95\u5EA7
    modules:
      - id: golden-eval
        title: \u79BB\u7EBF\u9EC4\u91D1\u8F68\u8FF9\u8BC4\u6D4B
        items: [\u6B65\u9AA4\u65AD\u8A00\u6821\u9A8C, \u9000\u5316\u5BF9\u6BD4, \u9996\u5B57\u5EF6\u8FDF\u56DE\u5F52]
        pills: [CI \u95E8\u7981]
        meta: \u8D28\u91CF\u56DE\u9000\u76F4\u63A5\u963B\u65AD\u53D1\u7248
      - id: trace-store
        title: \u5168\u91CF\u8F68\u8FF9\u65E5\u5FD7\u5B58\u50A8
        items: [\u7CBE\u7B80 JSONL, \u5DE5\u5177\u8017\u65F6\u5206\u5E03, \u5B8C\u6574\u4F1A\u8BDD\u56DE\u653E]
        pills: [OTel, JSONL]
        meta: \u6BCF\u4E00\u8F6E\u652F\u6301\u7CBE\u786E\u5355\u6B65\u590D\u73B0
      - id: gpu-pool
        title: \u91CF\u5316\u4E0E\u524D\u7F00\u8C03\u5EA6\u6C60
        items: [KV Cache \u4EB2\u548C\u6279\u5904\u7406, \u6295\u673A\u89E3\u7801, \u5F39\u6027\u6269\u7F29]
        pills: [FP8, vLLM]
        meta: \u751F\u6210\u901F\u5EA6\u7A33\u5B9A <= 35ms/token
      - id: kms-vault
        title: \u5206\u79DF\u6237 KMS \u5BC6\u94A5\u5E93
        tone: ok
        items: [Webhook \u9A8C\u7B7E, \u79DF\u6237\u72EC\u7ACB\u5BC6\u94A5, \u81EA\u52A8\u8F6E\u8F6C]
        pills: [HSM, TLS]
        meta: \u96F6\u8DE8\u79DF\u6237\u654F\u611F\u72B6\u6001\u6B8B\u7559
rightRail:
  id: safety-gates
  title: \u5B89\u5168\u4E0E\u8BC4\u6D4B\u786C\u8FB9\u754C
  subtitle: \u6BCF\u8F6E\u5BF9\u8BDD\u5F3A\u5236\u6267\u884C
  sections:
    - title: \u53D1\u7248\u524D\u79BB\u7EBF\u56DE\u5F52\u7EA2\u7EBF
      items:
        - \u5DE5\u5177\u8F68\u8FF9\u51C6\u786E\u7387 >= 96%
        - \u77E5\u8BC6\u5E93\u62D2\u7B54\u8BEF\u62A5\u7387 <= 1%
        - \u524D\u7F00\u7F13\u5B58\u4FDD\u7559\u7387 >= 80%
    - title: \u751F\u4EA7\u8FD0\u884C\u65F6\u786C\u7EA6\u675F
      items:
        - \u5BC6\u94A5\u4EC5\u5728\u4EE3\u7406\u51FA\u53E3\u8FB9\u754C\u66FF\u6362
        - \u6D4F\u89C8\u5668\u65AD\u8A00\u987B\u6838\u5BF9 Host \u4E8B\u5B9E
        - \u7834\u574F\u6027\u5199\u64CD\u4F5C\u9700\u7528\u6237\u6388\u6743\u786E\u8BA4
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u53EF\u9760\u6027\u56DB\u5927\u652F\u67F1
  invariant: \u89C4\u5212\u51B3\u7B56\u3001\u6C99\u76D2\u6267\u884C\u4E0E\u6A21\u578B\u8DEF\u7531\u4E09\u5C42\u4E25\u683C\u89E3\u8026\uFF1A\u771F\u5B9E\u5BC6\u94A5\u6C38\u4E0D\u8FDB\u5165\u63D0\u793A\u8BCD\u4E0A\u4E0B\u6587\uFF0C\u7C98\u6027\u8DEF\u7531\u9632\u6B62\u4F1A\u8BDD\u4E2D\u9014\u6389\u7F13\u5B58\uFF0C\u4E00\u5207\u5916\u90E8\u4E0D\u53EF\u9006\u64CD\u4F5C\u5FC5\u987B\u7ECF\u8FC7\u663E\u5F0F\u4EBA\u7C7B\u786E\u8BA4\u3002
  pillars:
    - title: 1. \u96F6\u5BC6\u94A5\u660E\u6587\u66B4\u9732
      detail: \u667A\u80FD\u4F53\u8FDB\u7A0B\u4EC5\u89C1\u5360\u4F4D\u4EE4\u724C\uFF0C\u5728\u4EE3\u7406\u51FA\u53E3\u57DF\u540D\u767D\u540D\u5355\u5185\u5B8C\u6210\u5B9E\u540D\u66FF\u6362\u3002
    - title: 2. \u7F13\u5B58\u4F18\u5148\u8FDE\u7EED\u6027
      detail: \u4E0A\u4E0B\u6587\u538B\u7F29\u4E0E\u6A21\u578B\u7C98\u6027\u8C03\u5EA6\u5171\u540C\u62A4\u4F4F Prefix Cache\uFF0C\u800C\u975E\u9891\u7E41\u91CD\u5EFA\u4E0A\u4E0B\u6587\u3002
    - title: 3. \u5B9E\u6D4B\u8BC1\u636E\u95ED\u73AF
      detail: \u6240\u6709\u6C47\u62A5\u7ED3\u8BBA\u4E25\u683C\u57FA\u4E8E\u8BFB\u53D6\u8FC7\u7684\u6587\u4EF6\u3001\u6267\u884C\u9000\u51FA\u7801\u4E0E Host \u89C2\u6D4B\u4E8B\u5B9E\u3002
    - title: 4. \u4EBA\u7C7B\u5BA1\u8BA1\u68C0\u67E5\u70B9
      detail: \u535A\u6587\u516C\u5F00\u53D1\u5E03\u3001\u4EE3\u7801\u5408\u5165\u4E0E\u8BA2\u9605\u901A\u77E5\u90FD\u5728\u660E\u786E\u4EBA\u7C7B\u786E\u8BA4\u70B9\u5904\u6682\u505C\u628A\u5173\u3002
`,pl=`id: multi-domain-commerce
kicker: CAPABILITY HOUSE \xB7 PLATFORM ARCHITECTURE
title: Multi-Domain Commerce Platform
subtitle: Shared commerce core partitioned by responsibility and governance boundary
locale: en
theme: editorial-paper
roof:
  label: DESIGN GOAL
  goal: Reuse stable commerce capabilities while keeping country and channel differences governable
leftRail:
  id: channels-entry
  title: Entry Contexts
  subtitle: Where traffic arrives
  items:
    - Web & Mobile Storefront
    - Partner Checkout API
    - Point-of-Sale Terminal
    - Subscription Renewals
layers:
  - id: orchestration
    title: Experience & Policy Orchestration
    subtitle: Channel rules and market overrides without duplicating transactions
    modules:
      - id: channel-composer
        title: Channel Composer
        badge: EDGE
        items: [layout slots, localized copy, feature flags]
      - id: pricing-policy
        title: Pricing & Tax Policy
        items: [promotions, regional tax, currency rounding]
      - id: checkout-flow
        title: Checkout Flow
        items: [step ordering, payment methods, risk checks]
  - id: capabilities
    title: Core Commerce Capabilities
    subtitle: Reusable domain services shared across markets
    modules:
      - id: catalog
        title: Catalog
        items: [offers, bundles, availability]
      - id: inventory
        title: Inventory
        items: [reservations, safety stock, warehouses]
      - id: orders
        title: Orders
        accent: true
        items: [cart, state machine, fulfillment]
      - id: entitlements
        title: Entitlements
        items: [grants, expirations, refunds]
  - id: facts
    title: Domain Facts & Ledger
    subtitle: Single source of truth owned strictly per bounded domain
    modules:
      - id: item-master
        title: Item Master
        items: [SKU canonical IDs, variants, lifecycle]
      - id: stock-ledger
        title: Stock Ledger
        items: [append-only moves, lot audit, reconciliation]
      - id: order-events
        title: Order Event Log
        items: [immutable transitions, idempotency keys]
  - id: foundations
    title: Platform Foundations
    subtitle: Cross-cutting runtime infrastructure
    modules:
      - id: identity
        title: Identity & Tenant
        items: [market scope, auth claims, ACLs]
      - id: event-bus
        title: Event Bus & Outbox
        items: [transactional emit, replay, dead-letter]
      - id: observability
        title: Audit & Telemetry
        items: [traces, SLO alerts, reconciliation]
rightRail:
  id: governance
  title: Governance Bounds
  subtitle: Keeps local extensions safe
  items:
    - Versioned policy schemas
    - Strict tenant & market isolation
    - Contract tests per extension
    - No direct cross-domain writes
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Local markets may configure presentation and eligibility policy, and they stop short of forking order state machines or writing another domain's ledger facts.
  note: New country capabilities enter at the orchestration layer first and promote to core only after two markets converge.
`,gl=`id: multi-domain-commerce
kicker: \u80FD\u529B\u5C4B\u5168\u666F \xB7 \u5E73\u53F0\u67B6\u6784
title: \u591A\u57DF\u7535\u5546\u5E73\u53F0\u80FD\u529B\u67B6\u6784
subtitle: \u6309\u804C\u8D23\u4E0E\u6CBB\u7406\u8FB9\u754C\u5207\u5206\u53EF\u590D\u7528\u6838\u5FC3\u4E0E\u672C\u5730\u5DEE\u5F02
locale: zh-CN
theme: editorial-paper
roof:
  label: \u8BBE\u8BA1\u76EE\u6807
  goal: \u590D\u7528\u7A33\u5B9A\u7684\u6838\u5FC3\u4EA4\u6613\u80FD\u529B\uFF0C\u540C\u65F6\u4FDD\u6301\u591A\u56FD\u5BB6\u4E0E\u591A\u6E20\u9053\u5DEE\u5F02\u53EF\u63A7\u53EF\u6CBB\u7406
leftRail:
  id: channels-entry
  title: \u5165\u53E3\u4E0A\u4E0B\u6587
  subtitle: \u4E1A\u52A1\u6D41\u91CF\u6765\u6E90
  items:
    - Web \u4E0E\u79FB\u52A8\u7AEF\u5546\u57CE
    - \u5408\u4F5C\u65B9\u7ED3\u8D26\u63A5\u53E3
    - \u7EBF\u4E0B\u95E8\u5E97 POS \u7EC8\u7AEF
    - \u8BA2\u9605\u81EA\u52A8\u7EED\u8D39\u5165\u53E3
layers:
  - id: orchestration
    title: \u4F53\u9A8C\u4E0E\u7B56\u7565\u7F16\u6392\u5C42
    subtitle: \u627F\u8F7D\u6E20\u9053\u4E0E\u533A\u57DF\u5DEE\u5F02\uFF0C\u4E0D\u590D\u5236\u5E95\u5C42\u4EA4\u6613\u903B\u8F91
    modules:
      - id: channel-composer
        title: \u6E20\u9053\u9875\u9762\u7F16\u6392
        badge: EDGE
        items: [\u5C55\u793A\u69FD\u4F4D, \u672C\u5730\u5316\u6587\u6848, \u7070\u5EA6\u5F00\u5173]
      - id: pricing-policy
        title: \u5B9A\u4EF7\u4E0E\u7A0E\u8D39\u7B56\u7565
        items: [\u4FC3\u9500\u89C4\u5219, \u533A\u57DF\u7A0E\u7387, \u5E01\u79CD\u820D\u5165]
      - id: checkout-flow
        title: \u7ED3\u8D26\u6D41\u7A0B\u7F16\u6392
        items: [\u6B65\u9AA4\u987A\u5E8F, \u652F\u4ED8\u65B9\u5F0F, \u98CE\u63A7\u6821\u9A8C]
  - id: capabilities
    title: \u6838\u5FC3\u4EA4\u6613\u80FD\u529B\u5C42
    subtitle: \u8DE8\u56FD\u5BB6\u590D\u7528\u7684\u9886\u57DF\u670D\u52A1
    modules:
      - id: catalog
        title: \u5546\u54C1\u76EE\u5F55
        items: [\u552E\u5356\u5355\u5143, \u7EC4\u5408\u5546\u54C1, \u53EF\u552E\u72B6\u6001]
      - id: inventory
        title: \u5E93\u5B58\u670D\u52A1
        items: [\u5E93\u5B58\u9884\u5360, \u5B89\u5168\u5E93\u5B58, \u4ED3\u7F51\u5206\u914D]
      - id: orders
        title: \u8BA2\u5355\u670D\u52A1
        accent: true
        items: [\u8D2D\u7269\u8F66, \u72B6\u6001\u673A, \u5C65\u7EA6\u534F\u540C]
      - id: entitlements
        title: \u6743\u76CA\u4E0E\u5C65\u7EA6
        items: [\u6743\u76CA\u53D1\u653E, \u6709\u6548\u671F, \u9000\u6B3E\u56DE\u6536]
  - id: facts
    title: \u9886\u57DF\u4E8B\u5B9E\u4E0E\u8D26\u672C\u5C42
    subtitle: \u4E25\u683C\u5F52\u5C5E\u5355\u4E00\u9886\u57DF\u7684\u6743\u5A01\u4E8B\u5B9E\u6765\u6E90
    modules:
      - id: item-master
        title: \u5546\u54C1\u4E3B\u6570\u636E
        items: [\u6807\u51C6 SKU \u7F16\u7801, \u89C4\u683C\u7248\u672C, \u751F\u547D\u5468\u671F]
      - id: stock-ledger
        title: \u5E93\u5B58\u6D41\u6C34\u8D26\u672C
        items: [\u8FFD\u52A0\u5F0F\u53D8\u52A8, \u6279\u6B21\u5BA1\u8BA1, \u5BF9\u8D26]
      - id: order-events
        title: \u8BA2\u5355\u4E8B\u4EF6\u65E5\u5FD7
        items: [\u4E0D\u53EF\u53D8\u6D41\u8F6C, \u5E42\u7B49\u952E]
  - id: foundations
    title: \u5E73\u53F0\u57FA\u7840\u8BBE\u65BD\u5C42
    subtitle: \u8DE8\u9886\u57DF\u5171\u4EAB\u7684\u8FD0\u884C\u65F6\u5E95\u5EA7
    modules:
      - id: identity
        title: \u8EAB\u4EFD\u4E0E\u79DF\u6237\u4E0A\u4E0B\u6587
        items: [\u5E02\u573A\u9694\u79BB, \u9274\u6743\u58F0\u660E, \u6743\u9650\u63A7\u5236]
      - id: event-bus
        title: \u4E8B\u4EF6\u603B\u7EBF\u4E0E\u53D1\u4EF6\u7BB1
        items: [\u4E8B\u52A1\u6295\u9012, \u56DE\u653E, \u6B7B\u4FE1\u961F\u5217]
      - id: observability
        title: \u5BA1\u8BA1\u4E0E\u53EF\u89C2\u6D4B\u6027
        items: [\u94FE\u8DEF\u8FFD\u8E2A, \u6307\u6807\u544A\u8B66, \u5BF9\u8D26\u6821\u9A8C]
rightRail:
  id: governance
  title: \u6CBB\u7406\u4E0E\u7EA6\u675F
  subtitle: \u5B88\u4F4F\u672C\u5730\u6269\u5C55\u8FB9\u754C
  items:
    - \u7B56\u7565 Schema \u7248\u672C\u5316
    - \u4E25\u683C\u7684\u79DF\u6237\u4E0E\u5E02\u573A\u9694\u79BB
    - \u6269\u5C55\u70B9\u5951\u7EA6\u56DE\u5F52\u6D4B\u8BD5
    - \u7981\u6B62\u8DE8\u9886\u57DF\u76F4\u5199\u8D26\u672C
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF
  invariant: \u5404\u5E02\u573A\u53EF\u4EE5\u914D\u7F6E\u5C55\u793A\u5F62\u5F0F\u4E0E\u51C6\u5165\u7B56\u7565\uFF0C\u4F46\u7EDD\u4E0D\u5141\u8BB8\u5206\u53C9\u8BA2\u5355\u72B6\u6001\u673A\uFF0C\u4E5F\u4E0D\u80FD\u8D8A\u6743\u5199\u5165\u5176\u4ED6\u9886\u57DF\u7684\u4E8B\u5B9E\u8D26\u672C\u3002
  note: \u533A\u57DF\u65B0\u80FD\u529B\u5148\u843D\u5728\u7F16\u6392\u5C42\u9A8C\u8BC1\uFF0C\u53EA\u6709\u4E24\u4E2A\u4EE5\u4E0A\u5E02\u573A\u6536\u655B\u540E\u624D\u4E0B\u6C89\u4E3A\u6838\u5FC3\u80FD\u529B\u3002
`,bl=`id: ai-gateway
kicker: CAPABILITY HOUSE \xB7 AGENT INFRASTRUCTURE
title: AI Gateway & Quota Router
subtitle: Policy-first turn routing separated from native provider transport
locale: en
theme: blueprint-slate
roof:
  label: DESIGN GOAL
  goal: Route agent and user turns across model providers while keeping spend, safety, and fallback governable
leftRail:
  id: callers
  title: Caller Surfaces
  subtitle: Incoming turn traffic
  items:
    - Interactive Coding Agents
    - Automated Eval Runners
    - CI Review Workers
    - Interactive Chat Clients
layers:
  - id: routing-policy
    title: Routing & Decision Policy
    subtitle: Pure selection layer for source priority and task profiles
    modules:
      - id: source-priority
        title: Source Priority
        items: [subscription tier, free pool, explicit paid opt-in]
      - id: task-profile
        title: Task Profile Matcher
        accent: true
        items: [coding vs hard-coding, first-match rules, reasoning budget]
      - id: fallback-chain
        title: Forward-Only Fallback
        items: [cooldown skip, capability check, no downgrade loop]
  - id: guardrails
    title: Guardrails & Quota Control
    subtitle: Hard operational limits enforced before dispatch
    modules:
      - id: spend-caps
        title: Spend & Token Caps
        items: [per-turn ceiling, daily budget, manual emergency lock]
      - id: rate-gates
        title: Cooldown & Concurrency
        items: [429 backoff window, slot limit, burst guard]
      - id: policy-filters
        title: Safety & Redaction
        items: [secret scrubbing, host allowlist, audit tags]
  - id: adaptation
    title: Provider Adaptation
    subtitle: Native runtime handles transport without altering policy
    modules:
      - id: catalog-check
        title: Model Catalog Guard
        items: [native validation, capability flags, context window]
      - id: transport
        title: Transport & Retry
        items: [stream framing, adapter retry, context compaction]
      - id: credentials
        title: Credential Isolation
        items: [scoped tokens, host proxy swap, zero prompt leak]
  - id: ledger
    title: Telemetry & Decision Ledger
    subtitle: Auditable evidence for every turn
    modules:
      - id: decision-trace
        title: Per-Turn Decision Identity
        items: [chosen source, reason code, fallback path]
      - id: usage-ledger
        title: Token & Cost Ledger
        items: [actual spend, cache hits, quota snapshot]
      - id: health-probes
        title: Provider Health
        items: [latency p95, error burst, recovery probe]
rightRail:
  id: invariants-rail
  title: Operational Bounds
  subtitle: Non-negotiable guardrails
  items:
    - Paid sources require explicit opt-in
    - Emergency pools never auto-route
    - Router never mutates provider payloads
    - Every fallback leaves a reason code
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: The router decides source, model, and reasoning effort per turn; native transport owns retries and context compaction without overriding routing policy.
`,yl=`id: ai-gateway
kicker: \u80FD\u529B\u5C4B\u5168\u666F \xB7 \u667A\u80FD\u4F53\u57FA\u7840\u8BBE\u65BD
title: AI \u7F51\u5173\u4E0E\u914D\u989D\u8DEF\u7531\u7CFB\u7EDF
subtitle: \u7EAF\u7B56\u7565\u8DEF\u7531\u5C42\u4E0E\u5E95\u5C42\u4F20\u8F93\u9002\u914D\u5668\u89E3\u8026
locale: zh-CN
theme: blueprint-slate
roof:
  label: \u8BBE\u8BA1\u76EE\u6807
  goal: \u5728\u591A\u6A21\u578B\u4E0E\u591A\u914D\u989D\u6765\u6E90\u95F4\u8C03\u5EA6\u56DE\u5408\u8BF7\u6C42\uFF0C\u540C\u65F6\u4FDD\u6301\u6210\u672C\u3001\u5B89\u5168\u4E0E\u964D\u7EA7\u8DEF\u5F84\u53EF\u63A7\u53EF\u5BA1\u8BA1
leftRail:
  id: callers
  title: \u8C03\u7528\u65B9\u5165\u53E3
  subtitle: \u89E6\u53D1\u8DEF\u7531\u7684\u8BF7\u6C42\u6E90
  items:
    - \u4EA4\u4E92\u5F0F\u7F16\u7A0B\u667A\u80FD\u4F53
    - \u79BB\u7EBF\u8BC4\u6D4B\u6D41\u6C34\u7EBF
    - CI \u81EA\u52A8\u8BC4\u5BA1\u4EFB\u52A1
    - \u5B9E\u65F6\u5BF9\u8BDD\u5BA2\u6237\u7AEF
layers:
  - id: routing-policy
    title: \u8DEF\u7531\u4E0E\u51B3\u7B56\u7B56\u7565\u5C42
    subtitle: \u53EA\u51B3\u5B9A\u6765\u6E90\u4F18\u5148\u7EA7\u4E0E\u4EFB\u52A1\u753B\u50CF\u5339\u914D
    modules:
      - id: source-priority
        title: \u6765\u6E90\u4F18\u5148\u7EA7\u7B56\u7565
        items: [\u8BA2\u9605\u989D\u5EA6, \u514D\u8D39\u6C60, \u663E\u5F0F\u4ED8\u8D39\u6388\u6743]
      - id: task-profile
        title: \u4EFB\u52A1\u753B\u50CF\u5339\u914D
        accent: true
        items: [\u5E38\u89C4\u4E0E\u9AD8\u96BE\u4EFB\u52A1, \u9996\u5339\u914D\u5173\u952E\u8BCD, \u63A8\u7406\u9884\u7B97]
      - id: fallback-chain
        title: \u5355\u5411\u964D\u7EA7\u94FE
        items: [\u51B7\u5374\u8DF3\u8FC7, \u80FD\u529B\u6821\u9A8C, \u7981\u6B62\u56DE\u73AF\u91CD\u8BD5]
  - id: guardrails
    title: \u62A4\u680F\u4E0E\u914D\u989D\u63A7\u5236\u5C42
    subtitle: \u6D3E\u53D1\u524D\u5FC5\u987B\u6EE1\u8DB3\u7684\u786C\u6027\u8FB9\u754C
    modules:
      - id: spend-caps
        title: \u8D39\u7528\u4E0E Token \u4E0A\u9650
        items: [\u5355\u56DE\u5408\u5C01\u9876, \u65E5\u9884\u7B97, \u5E94\u6025\u6C60\u624B\u52A8\u9501]
      - id: rate-gates
        title: \u51B7\u5374\u4E0E\u5E76\u53D1\u63A7\u5236
        items: [429 \u9000\u907F\u7A97\u53E3, \u5E76\u53D1\u69FD\u4F4D, \u7A81\u53D1\u9650\u6D41]
      - id: policy-filters
        title: \u5B89\u5168\u4E0E\u8131\u654F\u89C4\u5219
        items: [\u5BC6\u94A5\u64E6\u9664, \u57DF\u540D\u767D\u540D\u5355, \u5BA1\u8BA1\u6807\u7B7E]
  - id: adaptation
    title: \u6A21\u578B\u4F9B\u5E94\u9002\u914D\u5C42
    subtitle: \u539F\u751F\u8FD0\u884C\u65F6\u8D1F\u8D23\u4F20\u8F93\u4F46\u4E0D\u8D8A\u6743\u6539\u5199\u8DEF\u7531
    modules:
      - id: catalog-check
        title: \u539F\u751F\u6A21\u578B\u76EE\u5F55\u6821\u9A8C
        items: [\u53EF\u7528\u6027\u6821\u9A8C, \u80FD\u529B\u6807\u8BB0, \u4E0A\u4E0B\u6587\u7A97\u53E3]
      - id: transport
        title: \u4F20\u8F93\u4E0E\u91CD\u8BD5\u9002\u914D
        items: [\u6D41\u5F0F\u5E27\u89E3\u6790, \u4F20\u8F93\u91CD\u8BD5, \u4E0A\u4E0B\u6587\u538B\u7F29]
      - id: credentials
        title: \u51ED\u636E\u9694\u79BB\u5C42
        items: [\u6700\u5C0F\u6743\u9650\u4EE4\u724C, \u4EE3\u7406\u4EA4\u6362, \u96F6\u6CC4\u9732]
  - id: ledger
    title: \u53EF\u89C2\u6D4B\u4E0E\u51B3\u7B56\u8D26\u672C\u5C42
    subtitle: \u4E3A\u6BCF\u6B21\u8BF7\u6C42\u7559\u4E0B\u53EF\u6838\u9A8C\u8F68\u8FF9
    modules:
      - id: decision-trace
        title: \u5355\u56DE\u5408\u51B3\u7B56\u8EAB\u4EFD
        items: [\u9009\u4E2D\u6765\u6E90, \u51B3\u7B56\u539F\u56E0\u7801, \u964D\u7EA7\u8F68\u8FF9]
      - id: usage-ledger
        title: \u6D88\u8017\u4E0E\u6210\u672C\u8D26\u672C
        items: [\u771F\u5B9E\u5F00\u9500, \u7F13\u5B58\u547D\u4E2D, \u914D\u989D\u5FEB\u7167]
      - id: health-probes
        title: \u4F9B\u5E94\u5546\u5065\u5EB7\u63A2\u6D4B
        items: [P95 \u5EF6\u8FDF, \u9519\u8BEF\u7A81\u589E, \u6062\u590D\u63A2\u9488]
rightRail:
  id: invariants-rail
  title: \u8FD0\u884C\u7EA6\u675F
  subtitle: \u4E0D\u53EF\u8D8A\u8FC7\u7684\u5DE5\u7A0B\u7EA2\u7EBF
  items:
    - \u4ED8\u8D39\u6C60\u5FC5\u987B\u663E\u5F0F\u5F00\u542F
    - \u5E94\u6025\u6C60\u6C38\u4E0D\u81EA\u52A8\u5207\u6362
    - \u8DEF\u7531\u5C42\u4E0D\u7BE1\u6539\u6D88\u606F\u8F7D\u8377
    - \u6BCF\u6B21\u964D\u7EA7\u5FC5\u7559\u539F\u56E0\u7801
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF
  invariant: \u8DEF\u7531\u5C42\u53EA\u8D1F\u8D23\u6BCF\u56DE\u5408\u9009\u62E9\u4F9B\u5E94\u6E90\u3001\u6A21\u578B\u4E0E\u63A8\u7406\u5F3A\u5EA6\uFF1B\u5E95\u5C42\u9002\u914D\u5668\u8D1F\u8D23\u91CD\u8BD5\u4E0E\u4E0A\u4E0B\u6587\u538B\u7F29\uFF0C\u4F46\u7EDD\u4E0D\u8D8A\u6743\u6539\u5199\u8DEF\u7531\u7B56\u7565\u3002
`,xl=`id: comment-101
kicker: PRODUCT DESIGN \xB7 CAPABILITY MAP
title: Comment 101 Product Architecture
subtitle: Modular comment capabilities bounded by moderation cost and trust
locale: en
theme: warm-stone
roof:
  label: PRODUCT GOAL
  goal: Help users express views and discover reusable answers without overwhelming moderation or creator load
leftRail:
  id: entry-surfaces
  title: Entry Surfaces
  subtitle: Article & topic contexts
  items:
    - Long-form essay threads
    - Q&A help panels
    - Media review notes
    - Product changelog replies
layers:
  - id: expression
    title: Expression & Co-Creation
    subtitle: Low-friction contribution and author dialogue
    modules:
      - id: submission
        title: Expression & Submission
        items: [text & media, structured questions, corrections]
      - id: conversation
        title: Conversation & Co-Creation
        accent: true
        items: [nested replies, votes, author cite & pin]
  - id: discovery
    title: Discovery & Decision Support
    subtitle: Turning raw threads into scannable answers
    modules:
      - id: ranking
        title: Ranking & Views
        items: [newest, helpful votes, Q&A resolved first]
      - id: synthesis
        title: Filtering & Summaries
        items: [topic tags, author highlights, thread collapse]
  - id: retention
    title: Contribution & Return
    subtitle: Closing the loop for contributors and readers
    modules:
      - id: recognition
        title: Recognition & Tasks
        items: [helpful badges, accepted answers, contributor level]
      - id: subscriptions
        title: Saved Items & Follow
        items: [bookmark answer, thread alerts, digest]
rightRail:
  id: trust-governance
  title: Trust & Governance
  subtitle: Applied across every layer
  items:
    - Visibility & appeal states
    - Anti-abuse & spam defense
    - Incentive disclosure rules
    - Author & reader permissions
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Let each business surface select only the comment capabilities it needs while feeding resolution rate, creator workload, and community trust back into policy.
`,Sl=`id: seo-geo-loop
kicker: SEARCH ENGINEERING \xB7 EVIDENCE LOOP
title: SEO to GEO Evidence Loop
subtitle: Observable search growth governed by human editorial review
locale: en
theme: high-contrast
roof:
  label: DESIGN GOAL
  goal: Turn search impressions and AI citations into verifiable site improvements without chasing vanity traffic
leftRail:
  id: external-signals
  title: Observed Signals
  subtitle: Grounded telemetry sources
  items:
    - Search Console query tables
    - Crawl & index status logs
    - AI engine citation snapshots
    - Zero-result site searches
layers:
  - id: collection
    title: Signal Collection & Normalization
    subtitle: Capture query and index observations locally
    modules:
      - id: gsc-ingest
        title: Search Signal Ingest
        items: [impressions, CTR deltas, locale split]
      - id: content-inventory
        title: Content Inventory
        items: [canonical URLs, primaryQuery, tag map]
  - id: triage
    title: Gap & Cannibalization Triage
    subtitle: Diagnose reader needs before touching prose
    modules:
      - id: intent-match
        title: Intent Mapping
        accent: true
        items: [unanswered queries, thin sections, locale mismatch]
      - id: overlap-audit
        title: Cannibalization Check
        items: [duplicate targets, internal link gaps, seoTitle budget]
  - id: editorial
    title: Editorial Judgment & Bilingual Parity
    subtitle: Human-owned improvements with strict evidence rules
    modules:
      - id: prose-revision
        title: Evidence-Backed Revision
        items: [answer real need, verify facts, reject fluff]
      - id: bilingual-sync
        title: Bilingual Sync
        items: [zh/en structural parity, Xindaya review, localized queries]
  - id: verification
    title: Static Build & Quality Gates
    subtitle: Automated release gates before deploy
    modules:
      - id: static-gates
        title: Content & Link Audits
        items: [schema check, 60-col title gate, dead-link scan]
      - id: post-deploy
        title: Live Origin Verify
        items: [headers, cache rules, browser smoke]
rightRail:
  id: editorial-bounds
  title: Editorial Guardrails
  subtitle: Explicit automation limits
  items:
    - Scripts never auto-publish
    - Zero invented search volume
    - Search titles <= 60 columns
    - Reject off-expertise trends
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Signal reports inform human editorial decisions as diagnostic evidence; automation never generates unreviewed prose or flips draft status to publish.
`,wl=`id: incentive-ledger
kicker: ECONOMIC SYSTEM \xB7 AUDITABLE SETTLEMENT
title: Contributor Incentive Ledger
subtitle: Double-entry reward accounting isolated from payout execution
locale: en
theme: dark-studio
roof:
  label: DESIGN GOAL
  goal: Reward measurable contributions fairly while keeping accrual rules, fraud holds, and clawbacks auditable
leftRail:
  id: event-inputs
  title: Qualifying Events
  subtitle: Signed contribution proofs
  items:
    - Accepted solution answers
    - Verified peer code reviews
    - Reproducible bug reports
    - Cited technical references
layers:
  - id: attribution
    title: Eligibility & Attribution
    subtitle: Validate event authenticity before calculating rewards
    modules:
      - id: provenance
        title: Event Provenance
        items: [signed actor ID, source hash, deduplication]
      - id: quality-score
        title: Quality & Conflict Check
        items: [self-vote filter, ring detection, decay weight]
  - id: rules
    title: Reward Policy & Budget Engine
    subtitle: Deterministic accrual rules bounded by period caps
    modules:
      - id: budget-pool
        title: Pool & Cap Control
        items: [epoch budget, per-user cap, reserve ratio]
      - id: vesting
        title: Holdback & Vesting
        accent: true
        items: [challenge window, staged unlock, dispute freeze]
  - id: double-entry
    title: Immutable Double-Entry Ledger
    subtitle: Append-only accounting source of truth
    modules:
      - id: accruals
        title: Accrual Postings
        items: [pending credit, policy version ref, idempotent key]
      - id: reversals
        title: Clawbacks & Adjustments
        items: [compensating entry, reason code, lineage link]
      - id: balances
        title: Balance Snapshots
        items: [available, held, settled totals]
  - id: payout
    title: Settlement & Compliance
    subtitle: External disbursement gated by ledger invariants
    modules:
      - id: payout-batch
        title: Payout Batches
        items: [clearing batch, bank/rail adapter, receipt lock]
      - id: compliance
        title: Tax & Dispute Review
        items: [KYC threshold, audit export, appeal trail]
rightRail:
  id: risk-controls
  title: Accounting Bounds
  subtitle: Fraud & audit invariants
  items:
    - Idempotent event posting
    - Closed epochs are read-only
    - No silent balance edits
    - Clawbacks post reverse entries
bottomBar:
  label: ARCHITECTURAL INVARIANT
  invariant: Every spendable balance equals the exact sum of immutable ledger entries; policy changes apply forward-only to new accruals and never rewrite settled history.
`,vl=`id: comment-101
kicker: \u4EA7\u54C1\u8BBE\u8BA1 \xB7 \u80FD\u529B\u5730\u56FE
title: \u8BC4\u8BBA\u7CFB\u7EDF 101 \u4EA7\u54C1\u80FD\u529B\u67B6\u6784
subtitle: \u53D7\u5BA1\u6838\u6210\u672C\u4E0E\u793E\u533A\u4FE1\u4EFB\u8FB9\u754C\u7EA6\u675F\u7684\u6A21\u5757\u5316\u8BC4\u8BBA\u80FD\u529B\u4F53\u7CFB
locale: zh-CN
theme: warm-stone
roof:
  label: \u4EA7\u54C1\u76EE\u6807
  goal: \u5E2E\u52A9\u7528\u6237\u8868\u8FBE\u89C2\u70B9\u5E76\u6C89\u6DC0\u53EF\u590D\u7528\u7B54\u6848\uFF0C\u540C\u65F6\u907F\u514D\u8FC7\u5EA6\u6D88\u8017\u5BA1\u6838\u8D44\u6E90\u4E0E\u521B\u4F5C\u8005\u7CBE\u529B
leftRail:
  id: entry-surfaces
  title: \u63A5\u5165\u573A\u666F
  subtitle: \u6587\u7AE0\u4E0E\u4E3B\u9898\u4E0A\u4E0B\u6587
  items:
    - \u957F\u6587\u6DF1\u5EA6\u8BA8\u8BBA\u533A
    - \u95EE\u7B54\u4E92\u52A9\u9762\u677F
    - \u5A92\u4F53\u5185\u5BB9\u70B9\u8BC4\u7B14\u8BB0
    - \u4EA7\u54C1\u66F4\u65B0\u65E5\u5FD7\u53CD\u9988
layers:
  - id: expression
    title: \u8868\u8FBE\u4E0E\u5171\u521B\u5C42
    subtitle: \u964D\u4F4E\u53C2\u4E0E\u95E8\u69DB\u5E76\u4FC3\u6210\u4F5C\u8005\u4E0E\u8BFB\u8005\u5BF9\u8BDD
    modules:
      - id: submission
        title: \u8868\u8FBE\u4E0E\u63D0\u4EA4
        items: [\u56FE\u6587\u8BC4\u8BBA, \u7ED3\u6784\u5316\u63D0\u95EE, \u52D8\u8BEF\u8865\u5145]
      - id: conversation
        title: \u5BF9\u8BDD\u4E0E\u5171\u521B
        accent: true
        items: [\u5D4C\u5957\u56DE\u590D, \u6295\u7968\u8868\u6001, \u4F5C\u8005\u5F15\u7528\u7F6E\u9876]
  - id: discovery
    title: \u53D1\u73B0\u4E0E\u51B3\u7B56\u652F\u6301\u5C42
    subtitle: \u5C06\u96F6\u6563\u8BA8\u8BBA\u6574\u7406\u4E3A\u53EF\u5FEB\u901F\u626B\u63CF\u7684\u7B54\u6848
    modules:
      - id: ranking
        title: \u6392\u5E8F\u4E0E\u89C6\u56FE
        items: [\u6700\u65B0\u53D1\u5E03, \u6709\u7528\u6295\u7968, \u5DF2\u89E3\u51B3\u4F18\u5148]
      - id: synthesis
        title: \u7B5B\u9009\u4E0E\u6458\u8981
        items: [\u4E3B\u9898\u6807\u7B7E, \u4F5C\u8005\u9AD8\u4EAE, \u6298\u53E0\u957F\u4E32]
  - id: retention
    title: \u8D21\u732E\u6FC0\u52B1\u4E0E\u56DE\u8BBF\u5C42
    subtitle: \u4E3A\u8D21\u732E\u8005\u4E0E\u8BFB\u8005\u5EFA\u7ACB\u6B63\u5411\u95ED\u73AF
    modules:
      - id: recognition
        title: \u8BA4\u53EF\u4E0E\u4EFB\u52A1
        items: [\u6709\u7528\u5FBD\u7AE0, \u91C7\u7EB3\u7B54\u6848, \u8D21\u732E\u8005\u7B49\u7EA7]
      - id: subscriptions
        title: \u6536\u85CF\u4E0E\u5173\u6CE8
        items: [\u6536\u85CF\u56DE\u7B54, \u8BA8\u8BBA\u63D0\u9192, \u7CBE\u9009\u6458\u8981]
rightRail:
  id: trust-governance
  title: \u4FE1\u4EFB\u4E0E\u6CBB\u7406
  subtitle: \u8D2F\u7A7F\u6BCF\u4E00\u5C42\u80FD\u529B\u8FB9\u754C
  items:
    - \u53EF\u89C1\u6027\u4E0E\u7533\u8BC9\u72B6\u6001\u673A
    - \u53CD\u4F5C\u5F0A\u4E0E\u5783\u573E\u5185\u5BB9\u9632\u5FA1
    - \u6FC0\u52B1\u89C4\u5219\u900F\u660E\u62AB\u9732
    - \u4F5C\u8005\u4E0E\u8BFB\u8005\u6743\u9650\u9694\u79BB
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF
  invariant: \u5404\u4E1A\u52A1\u573A\u666F\u6309\u9700\u7EC4\u5408\u8BC4\u8BBA\u80FD\u529B\u6A21\u5757\uFF0C\u540C\u65F6\u5C06\u95EE\u9898\u89E3\u51B3\u7387\u3001\u521B\u4F5C\u8005\u8D1F\u8F7D\u4E0E\u793E\u533A\u4FE1\u4EFB\u5EA6\u6301\u7EED\u53CD\u9988\u7ED9\u6CBB\u7406\u7B56\u7565\u3002
`,kl=`id: seo-geo-loop
kicker: \u641C\u7D22\u5DE5\u7A0B \xB7 \u8BC1\u636E\u95ED\u73AF
title: SEO \u5230 GEO \u8BC1\u636E\u9A71\u52A8\u95ED\u73AF
subtitle: \u7531\u4EBA\u5DE5\u7F16\u8F91\u8BC4\u5BA1\u628A\u5173\u7684\u53EF\u89C2\u6D4B\u641C\u7D22\u589E\u957F\u7CFB\u7EDF
locale: zh-CN
theme: high-contrast
roof:
  label: \u8BBE\u8BA1\u76EE\u6807
  goal: \u5C06\u641C\u7D22\u5C55\u73B0\u4E0E AI \u5F15\u7528\u4FE1\u53F7\u8F6C\u5316\u4E3A\u53EF\u9A8C\u8BC1\u7684\u7AD9\u70B9\u6539\u8FDB\uFF0C\u540C\u65F6\u675C\u7EDD\u8FFD\u9010\u865A\u8363\u6D41\u91CF
leftRail:
  id: external-signals
  title: \u89C2\u6D4B\u4FE1\u53F7\u6E90
  subtitle: \u57FA\u4E8E\u4E8B\u5B9E\u7684\u9065\u6D4B\u8F93\u5165
  items:
    - Search Console \u67E5\u8BE2\u62A5\u8868
    - \u6293\u53D6\u4E0E\u7D22\u5F15\u72B6\u6001\u65E5\u5FD7
    - AI \u5F15\u64CE\u5F15\u7528\u6765\u6E90\u5FEB\u7167
    - \u7AD9\u5185\u96F6\u7ED3\u679C\u641C\u7D22\u8BB0\u5F55
layers:
  - id: collection
    title: \u4FE1\u53F7\u91C7\u96C6\u4E0E\u5F52\u4E00\u5316\u5C42
    subtitle: \u5728\u672C\u5730\u6C89\u6DC0\u67E5\u8BE2\u4E0E\u7D22\u5F15\u89C2\u6D4B\u6570\u636E
    modules:
      - id: gsc-ingest
        title: \u641C\u7D22\u4FE1\u53F7\u91C7\u96C6
        items: [\u5C55\u73B0\u6B21\u6570, \u70B9\u51FB\u7387\u53D8\u5316, \u8BED\u79CD\u62C6\u5206]
      - id: content-inventory
        title: \u5185\u5BB9\u8D44\u4EA7\u6E05\u5355
        items: [\u89C4\u8303 URL, \u6838\u5FC3\u67E5\u8BE2\u8BCD, \u6807\u7B7E\u6620\u5C04]
  - id: triage
    title: \u7F3A\u53E3\u4E0E\u4E92\u566C\u5206\u8BCA\u5C42
    subtitle: \u52A8\u7B14\u6539\u5199\u524D\u5148\u8BCA\u65AD\u771F\u5B9E\u8BFB\u8005\u9700\u6C42
    modules:
      - id: intent-match
        title: \u610F\u56FE\u5339\u914D\u5206\u6790
        accent: true
        items: [\u672A\u8986\u76D6\u67E5\u8BE2, \u8584\u5F31\u6BB5\u843D, \u8BED\u79CD\u9519\u914D]
      - id: overlap-audit
        title: \u540C\u7C7B\u4E92\u566C\u68C0\u67E5
        items: [\u91CD\u590D\u76EE\u6807\u8BCD, \u5185\u94FE\u7F3A\u53E3, \u6807\u9898\u5B57\u5BBD\u9884\u7B97]
  - id: editorial
    title: \u7F16\u8F91\u5224\u65AD\u4E0E\u53CC\u8BED\u5BF9\u9F50\u5C42
    subtitle: \u9075\u5FAA\u4E25\u683C\u8BC1\u636E\u89C4\u5219\u7684\u4EBA\u5DE5\u5185\u5BB9\u4FEE\u8BA2
    modules:
      - id: prose-revision
        title: \u8BC1\u636E\u652F\u6491\u4FEE\u8BA2
        items: [\u56DE\u5E94\u771F\u5B9E\u9700\u6C42, \u6838\u9A8C\u4E8B\u5B9E, \u5254\u9664\u7A7A\u8BDD]
      - id: bilingual-sync
        title: \u53CC\u8BED\u7ED3\u6784\u540C\u6B65
        items: [\u4E2D\u82F1\u7ED3\u6784\u5BF9\u9F50, \u4FE1\u8FBE\u96C5\u5BA1\u6821, \u672C\u5730\u5316\u67E5\u8BE2]
  - id: verification
    title: \u9759\u6001\u6784\u5EFA\u4E0E\u8D28\u91CF\u95E8\u7981\u5C42
    subtitle: \u53D1\u5E03\u4E0A\u7EBF\u524D\u7684\u81EA\u52A8\u5316\u6821\u9A8C\u5173\u5361
    modules:
      - id: static-gates
        title: \u5185\u5BB9\u4E0E\u94FE\u63A5\u5BA1\u8BA1
        items: [Schema \u6821\u9A8C, 60 \u5217\u6807\u9898\u95E8\u7981, \u6B7B\u94FE\u626B\u63CF]
      - id: post-deploy
        title: \u7EBF\u4E0A\u6E90\u7AD9\u6838\u9A8C
        items: [\u54CD\u5E94\u5934\u6821\u9A8C, \u7F13\u5B58\u89C4\u5219, \u6D4F\u89C8\u5668\u5192\u70DF]
rightRail:
  id: editorial-bounds
  title: \u7F16\u8F91\u62A4\u680F
  subtitle: \u81EA\u52A8\u5316\u811A\u672C\u7684\u660E\u786E\u8FB9\u754C
  items:
    - \u811A\u672C\u6C38\u4E0D\u81EA\u52A8\u53D1\u5E03\u6587\u7AE0
    - \u96F6\u865A\u6784\u641C\u7D22\u91CF\u4E0E\u4F2A\u6570\u636E
    - \u641C\u7D22\u6807\u9898\u4E25\u683C\u4E0D\u8D85\u8FC7 60 \u5217
    - \u62D2\u7EDD\u8131\u79BB\u4E13\u4E1A\u57DF\u7684\u70ED\u70B9
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF
  invariant: \u4FE1\u53F7\u62A5\u544A\u4EC5\u4F5C\u4E3A\u8BCA\u65AD\u8BC1\u636E\u8F85\u52A9\u4EBA\u5DE5\u7F16\u8F91\u51B3\u7B56\uFF1B\u81EA\u52A8\u5316\u811A\u672C\u7EDD\u4E0D\u751F\u6210\u672A\u7ECF\u5BA1\u6821\u7684\u6B63\u6587\uFF0C\u4E5F\u4E0D\u5F97\u64C5\u81EA\u5C06\u8349\u7A3F\u5207\u6362\u4E3A\u53D1\u5E03\u72B6\u6001\u3002
`,Tl=`id: incentive-ledger
kicker: \u7ECF\u6D4E\u7CFB\u7EDF \xB7 \u53EF\u5BA1\u8BA1\u7ED3\u7B97
title: \u8D21\u732E\u8005\u6FC0\u52B1\u53CC\u5206\u5F55\u8D26\u672C
subtitle: \u4E0E\u5916\u90E8\u6253\u6B3E\u6267\u884C\u9694\u79BB\u7684\u53CC\u5206\u5F55\u5956\u52B1\u6838\u7B97\u4F53\u7CFB
locale: zh-CN
theme: dark-studio
roof:
  label: \u8BBE\u8BA1\u76EE\u6807
  goal: \u516C\u5E73\u6FC0\u52B1\u53EF\u91CF\u5316\u7684\u793E\u533A\u8D21\u732E\uFF0C\u540C\u65F6\u786E\u4FDD\u8BA1\u63D0\u89C4\u5219\u3001\u98CE\u63A7\u51BB\u7ED3\u4E0E\u8FFD\u56DE\u5168\u7A0B\u53EF\u5BA1\u8BA1
leftRail:
  id: event-inputs
  title: \u5408\u683C\u8D21\u732E\u4E8B\u4EF6
  subtitle: \u5DF2\u7B7E\u540D\u7684\u8D21\u732E\u51ED\u8BC1
  items:
    - \u88AB\u91C7\u7EB3\u7684\u65B9\u6848\u89E3\u7B54
    - \u7ECF\u8FC7\u6838\u9A8C\u7684\u4EE3\u7801\u8BC4\u5BA1
    - \u53EF\u590D\u73B0\u7684\u7F3A\u9677\u62A5\u544A
    - \u88AB\u91C7\u4FE1\u7684\u6280\u672F\u53C2\u8003\u6587\u732E
layers:
  - id: attribution
    title: \u8D44\u683C\u6821\u9A8C\u4E0E\u5F52\u56E0\u5C42
    subtitle: \u8BA1\u63D0\u5956\u52B1\u524D\u5148\u9A8C\u8BC1\u4E8B\u4EF6\u771F\u5B9E\u6027
    modules:
      - id: provenance
        title: \u4E8B\u4EF6\u6EAF\u6E90\u6821\u9A8C
        items: [\u7B7E\u540D\u4E3B\u4F53 ID, \u6765\u6E90\u54C8\u5E0C, \u5E42\u7B49\u53BB\u91CD]
      - id: quality-score
        title: \u8D28\u91CF\u4E0E\u5173\u8054\u51B2\u7A81\u68C0\u6D4B
        items: [\u81EA\u8D5E\u8FC7\u6EE4, \u5237\u5355\u56E2\u4F19\u8BC6\u522B, \u8870\u51CF\u6743\u91CD]
  - id: rules
    title: \u5956\u52B1\u7B56\u7565\u4E0E\u9884\u7B97\u5F15\u64CE\u5C42
    subtitle: \u53D7\u5468\u671F\u4E0A\u9650\u7EA6\u675F\u7684\u786E\u5B9A\u6027\u8BA1\u63D0\u89C4\u5219
    modules:
      - id: budget-pool
        title: \u5956\u6C60\u4E0E\u5C01\u9876\u63A7\u5236
        items: [\u5468\u671F\u603B\u9884\u7B97, \u5355\u4EBA\u4E0A\u9650, \u51C6\u5907\u91D1\u6BD4\u4F8B]
      - id: vesting
        title: \u7559\u5B58\u89C2\u5BDF\u4E0E\u5F52\u5C5E\u89E3\u9501
        accent: true
        items: [\u5F02\u8BAE\u6311\u6218\u671F, \u5206\u671F\u89E3\u9501, \u4E89\u8BAE\u51BB\u7ED3]
  - id: double-entry
    title: \u4E0D\u53EF\u53D8\u53CC\u5206\u5F55\u8D26\u672C\u5C42
    subtitle: \u53EA\u8FFD\u52A0\u4E0D\u7BE1\u6539\u7684\u6838\u7B97\u6743\u5A01\u4E8B\u5B9E\u6E90
    modules:
      - id: accruals
        title: \u8BA1\u63D0\u5165\u8D26\u8BB0\u5F55
        items: [\u5F85\u7ED3\u7B97\u8D37\u8BB0, \u7B56\u7565\u7248\u672C\u5F15\u7528, \u5E42\u7B49\u952E]
      - id: reversals
        title: \u8FFD\u56DE\u4E0E\u51B2\u6B63\u8C03\u6574
        items: [\u8865\u507F\u5206\u5F55, \u539F\u56E0\u7F16\u7801, \u8840\u7F18\u5173\u8054]
      - id: balances
        title: \u4F59\u989D\u72B6\u6001\u5FEB\u7167
        items: [\u53EF\u7528\u4F59\u989D, \u51BB\u7ED3\u91D1\u989D, \u5DF2\u7ED3\u7B97\u603B\u989D]
  - id: payout
    title: \u6E05\u7B97\u7ED3\u7B97\u4E0E\u5408\u89C4\u5C42
    subtitle: \u53D7\u8D26\u672C\u4E0D\u53D8\u91CF\u95E8\u7981\u7EA6\u675F\u7684\u5916\u90E8\u51FA\u6B3E
    modules:
      - id: payout-batch
        title: \u6253\u6B3E\u6279\u6B21\u8C03\u5EA6
        items: [\u6E05\u7B97\u6279\u6B21, \u94F6\u884C\u901A\u9053\u9002\u914D, \u56DE\u6267\u9501\u5B9A]
      - id: compliance
        title: \u7A0E\u52A1\u4E0E\u4E89\u8BAE\u590D\u6838
        items: [KYC \u9608\u503C, \u5BA1\u8BA1\u5BFC\u51FA, \u7533\u8BC9\u8F68\u8FF9]
rightRail:
  id: risk-controls
  title: \u6838\u7B97\u786C\u7EA6\u675F
  subtitle: \u53CD\u6B3A\u8BC8\u4E0E\u5BA1\u8BA1\u4E0D\u53D8\u91CF
  items:
    - \u8D21\u732E\u4E8B\u4EF6\u5E42\u7B49\u5165\u8D26
    - \u5DF2\u7ED3\u8D26\u5468\u671F\u53EA\u8BFB\u9501\u5B9A
    - \u4E25\u7981\u9759\u9ED8\u7BE1\u6539\u8D26\u6237\u4F59\u989D
    - \u8FFD\u56DE\u5FC5\u987B\u751F\u6210\u51B2\u6B63\u5206\u5F55
bottomBar:
  label: \u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF
  invariant: \u6BCF\u4E00\u7B14\u53EF\u652F\u914D\u4F59\u989D\u90FD\u4E25\u683C\u7B49\u4E8E\u4E0D\u53EF\u53D8\u8D26\u672C\u5206\u5F55\u7684\u4EE3\u6570\u548C\uFF1B\u7B56\u7565\u53D8\u66F4\u4EC5\u5BF9\u65B0\u589E\u8BA1\u63D0\u524D\u5411\u751F\u6548\uFF0C\u7EDD\u4E0D\u6539\u5199\u5DF2\u7ED3\u7B97\u5386\u53F2\u3002
`,wn=`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540" role="img" aria-labelledby="broken-title">
  <title id="broken-title">Broken AI-Generated Architecture SVG Sample</title>
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600&amp;display=swap');
      .node-name { fill: #2d3142; font-size: 13px; font-weight: 600; text-anchor: middle; }
      .sub-muted { fill: #b0b7c3; font-size: 9px; font-family: sans-serif; }
    </style>
  </defs>
  <rect x="0" y="0" width="960" height="540" fill="#f5f5f5"/>

  <text x="44" y="48" fill="#1f2430" font-size="22" font-weight="700" font-family="sans-serif">Comment System Architecture (Unlinted AI Output)</text>
  <rect x="44" y="72" width="872" height="58" rx="6" fill="#bf4520" fill-opacity="0.08" stroke="#bf4520" stroke-width="1"/>
  <text x="480" y="106" fill="#2d3142" font-size="14" font-weight="600" text-anchor="middle" font-family="sans-serif">System Architecture</text>

  <rect x="44" y="180" width="204" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <rect x="58" y="196" width="28" height="20" rx="3" fill="#e2e8f0"/>
  <text x="72" y="210" fill="#334155" font-size="10" font-weight="600" text-anchor="middle" font-family="monospace">01</text>
  <text x="98" y="211" fill="#1f2430" font-size="13" font-weight="600" font-family="sans-serif">Expression and submission</text>
  <text x="58" y="254" class="sub-muted">Text / media / low-contrast caption</text>

  <rect x="264" y="180" width="204" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <rect x="278" y="196" width="28" height="20" rx="3" fill="#e2e8f0"/>
  <text x="292" y="210" fill="#334155" font-size="10" font-weight="600" text-anchor="middle" font-family="monospace">02</text>
  <text x="318" y="211" fill="#1f2430" font-size="13" font-weight="600" font-family="sans-serif">Conversation &amp; co-creation</text>
  <text x="276" y="260" fill="#475569" font-size="12" font-family="sans-serif">\u540C\u6B65\u2192\u6821\u9A8C\u2014\u5F52\u6863\u4E0E\u6062\u590D\u300C\u5168\u94FE\u8DEF\u300D</text>

  <rect x="445" y="194" width="204" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <text x="547" y="226" class="node-name-name">Discovery &amp; Ranking</text>
  <path d="M 649 268 L 682 268" stroke="#475569" stroke-width="1.5" marker-end="url(#missing-arrow)"/>

  <rect x="688" y="180" width="212" height="150" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <text x="704" y="218" fill="#1f2430" font-size="13" font-weight="600" font-family="sans-serif">
    <tspan x="704">Governance &amp; Trust</tspan>
    <tspan x="704" dy="8">Anti-abuse &amp; Appeals</tspan>
  </text>

  <rect x="44" y="400" width="872" height="72" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
  <text x="64" y="440" fill="#475569" font-size="10" font-family="sans-serif">9px/10px poster labels shrink to ~3.5px on a 375px phone screen without mobile reflow.</text>
</svg>
`,vn=[{id:"global-commerce-os",label:"Global Commerce OS (1440px Poster)",zhLabel:"\u5168\u7403\u5546\u4E1A\u64CD\u4F5C\u7CFB\u7EDF (1440px \u5927\u56FE)",summary:"5 layers \xB7 5 groups \xB7 20 modules \xB7 bilingual parity \xB7 editorial-paper",yaml:fl,zhYaml:dl},{id:"production-ai-agent-platform",label:"AI Agent Platform (1440px Poster)",zhLabel:"AI \u667A\u80FD\u4F53\u5E73\u53F0 (1440px \u5927\u56FE)",summary:"5 layers \xB7 4 groups \xB7 19 modules \xB7 bilingual parity \xB7 blueprint-slate",yaml:ml,zhYaml:hl},{id:"multi-domain-commerce",label:"Multi-Domain Commerce",zhLabel:"\u591A\u57DF\u7535\u5546\u5E73\u53F0\u67B6\u6784",summary:"4 layers \xB7 bilingual EN/ZH parity \xB7 editorial-paper",yaml:pl,zhYaml:gl},{id:"ai-gateway",label:"AI Gateway & Quota Router",zhLabel:"AI \u7F51\u5173\u4E0E\u914D\u989D\u8DEF\u7531",summary:"4 layers \xB7 bilingual EN/ZH parity \xB7 blueprint-slate",yaml:bl,zhYaml:yl},{id:"comment-101",label:"Comment 101 System",zhLabel:"\u8BC4\u8BBA\u7CFB\u7EDF 101 \u67B6\u6784",summary:"3 layers \xB7 bilingual EN/ZH parity \xB7 warm-stone",yaml:xl,zhYaml:vl},{id:"seo-geo-loop",label:"SEO \u2192 GEO Evidence Loop",zhLabel:"SEO \u2192 GEO \u8BC1\u636E\u95ED\u73AF",summary:"4 layers \xB7 bilingual EN/ZH parity \xB7 high-contrast",yaml:Sl,zhYaml:kl},{id:"incentive-ledger",label:"Contributor Incentive Ledger",zhLabel:"\u8D21\u732E\u8005\u6FC0\u52B1\u53CC\u5206\u5F55\u8D26\u672C",summary:"4 layers \xB7 bilingual EN/ZH parity \xB7 dark-studio",yaml:wl,zhYaml:Tl}];function Zt(t){return vn.find(e=>e.id===t)}var Ll={black:[0,0,0],white:[255,255,255],red:[255,0,0],green:[0,128,0],blue:[0,0,255],yellow:[255,255,0],cyan:[0,255,255],magenta:[255,0,255],gray:[128,128,128],grey:[128,128,128],silver:[192,192,192],maroon:[128,0,0],navy:[0,0,128],olive:[128,128,0],purple:[128,0,128],teal:[0,128,128],orange:[255,165,0],pink:[255,192,203],brown:[165,42,42],gold:[255,215,0],indigo:[75,0,130],coral:[255,127,80],crimson:[220,20,60],ivory:[255,255,240],linen:[250,240,230],beige:[245,245,220],whitesmoke:[245,245,245],slategray:[112,128,144],slategrey:[112,128,144],darkslategray:[47,79,79],lightgray:[211,211,211],lightgrey:[211,211,211]};function Li(t){if(!t)return null;let e=t.trim().toLowerCase();if(!e||e==="none"||e==="transparent"||e==="inherit"||e==="currentcolor")return null;if(e.startsWith("#")){let s=e.slice(1);if(s.length===3){let o=parseInt(s[0]+s[0],16),r=parseInt(s[1]+s[1],16),a=parseInt(s[2]+s[2],16);return Number.isNaN(o)||Number.isNaN(r)||Number.isNaN(a)?null:{r:o,g:r,b:a,a:1}}if(s.length===6){let o=parseInt(s.slice(0,2),16),r=parseInt(s.slice(2,4),16),a=parseInt(s.slice(4,6),16);return Number.isNaN(o)||Number.isNaN(r)||Number.isNaN(a)?null:{r:o,g:r,b:a,a:1}}if(s.length===8){let o=parseInt(s.slice(0,2),16),r=parseInt(s.slice(2,4),16),a=parseInt(s.slice(4,6),16),l=parseInt(s.slice(6,8),16)/255;return Number.isNaN(o)||Number.isNaN(r)||Number.isNaN(a)||Number.isNaN(l)?null:{r:o,g:r,b:a,a:l}}return null}let i=e.match(/^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)(?:\s*[,/]\s*([0-9.%]+))?\s*\)$/);if(i){let s=Math.max(0,Math.min(255,Number(i[1]))),o=Math.max(0,Math.min(255,Number(i[2]))),r=Math.max(0,Math.min(255,Number(i[3]))),a=1;return i[4]!==void 0&&(a=i[4].endsWith("%")?Number(i[4].slice(0,-1))/100:Number(i[4])),[s,o,r,a].some(l=>Number.isNaN(l))?null:{r:s,g:o,b:r,a:Math.max(0,Math.min(1,a))}}let n=Ll[e];return n?{r:n[0],g:n[1],b:n[2],a:1}:null}function xs(t,e){let i=t.a+e.a*(1-t.a);if(i<=0)return{r:255,g:255,b:255,a:0};let n=(t.r*t.a+e.r*e.a*(1-t.a))/i,s=(t.g*t.a+e.g*e.a*(1-t.a))/i,o=(t.b*t.a+e.b*e.a*(1-t.a))/i;return{r:n,g:s,b:o,a:i}}function ys(t){let e=t/255;return e<=.03928?e/12.92:((e+.055)/1.055)**2.4}function kn(t){return .2126*ys(t.r)+.7152*ys(t.g)+.0722*ys(t.b)}function _o(t,e){let i=t.a<1?xs(t,e):t,n=kn(i),s=kn(e),o=Math.max(n,s),r=Math.min(n,s);return(o+.05)/(r+.05)}function Tn(t){let e=i=>Math.round(Math.max(0,Math.min(255,i))).toString(16).padStart(2,"0");return`#${e(t.r)}${e(t.g)}${e(t.b)}`}var $n={a:1,b:0,c:0,d:1,e:0,f:0};function An(t,e){return{a:t.a*e.a+t.c*e.b,b:t.b*e.a+t.d*e.b,c:t.a*e.c+t.c*e.d,d:t.b*e.c+t.d*e.d,e:t.a*e.e+t.c*e.f+t.e,f:t.b*e.e+t.d*e.f+t.f}}function $l(t){if(!t)return $n;let e=$n,i=/(translate|scale|matrix|rotate)\s*\(([^)]*)\)/gi,n;for(;(n=i.exec(t))!==null;){let s=n[1].toLowerCase(),o=n[2].trim().split(/[\s,]+/).map(Number).filter(a=>Number.isFinite(a)),r=$n;if(s==="translate")r={a:1,b:0,c:0,d:1,e:o[0]??0,f:o[1]??0};else if(s==="scale"){let a=o[0]??1,l=o[1]??a;r={a,b:0,c:0,d:l,e:0,f:0}}else if(s==="matrix"&&o.length>=6)r={a:o[0],b:o[1],c:o[2],d:o[3],e:o[4],f:o[5]};else if(s==="rotate"&&o.length>=1){let a=o[0]*Math.PI/180,l=Math.cos(a),c=Math.sin(a),u=o[1]??0,f=o[2]??0;r=An({a:1,b:0,c:0,d:1,e:u,f},An({a:l,b:c,c:-c,d:l,e:0,f:0},{a:1,b:0,c:0,d:1,e:-u,f:-f}))}e=An(e,r)}return e}function Rt(t,e,i){return{x:t.a*e+t.c*i+t.e,y:t.b*e+t.d*i+t.f}}function Ln(t,e,i,n,s){let o=Rt(t,e,i),r=Rt(t,e+n,i),a=Rt(t,e,i+s),l=Rt(t,e+n,i+s),c=Math.min(o.x,r.x,a.x,l.x),u=Math.max(o.x,r.x,a.x,l.x),f=Math.min(o.y,r.y,a.y,l.y),h=Math.max(o.y,r.y,a.y,l.y);return{x:c,y:f,width:u-c,height:h-f}}function $i(t){return t.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(e,i)=>String.fromCodePoint(Number(i))).replace(/&#x([0-9a-fA-F]+);/g,(e,i)=>String.fromCodePoint(parseInt(i,16)))}function de(t,e=100){if(!t)return;let i=t.trim();if(!i)return;if(i.endsWith("%")){let s=Number(i.slice(0,-1));return Number.isFinite(s)?s/100*e:void 0}let n=parseFloat(i.replace(/px$/i,""));return Number.isFinite(n)?n:void 0}function Al(t){let e=t.trim().match(/^(?:(normal|italic|oblique)\s+)?(?:(normal|bold|bolder|lighter|\d{3})\s+)?([0-9.]+(?:px|pt|em|rem)?)(?:\/[^\s]+)?\s+(.+)$/i);return e?{...e[2]?{fontWeight:e[2]}:{},...e[3]?{fontSize:e[3]}:{},...e[4]?{fontFamily:e[4]}:{}}:{}}function zo(t){let e={};for(let i of t.split(";")){let n=i.indexOf(":");if(n<=0)continue;let s=i.slice(0,n).trim().toLowerCase(),o=i.slice(n+1).trim();if(!(!s||!o)&&(e[s]=o,s==="font")){let r=Al(o);r.fontWeight&&!e["font-weight"]&&(e["font-weight"]=r.fontWeight),r.fontSize&&!e["font-size"]&&(e["font-size"]=r.fontSize),r.fontFamily&&!e["font-family"]&&(e["font-family"]=r.fontFamily)}}return e}function Ss(t,e){if(!t)return;let i=t;for(let n=0;n<4;n+=1){let s=i.replace(/var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\s*\)/g,(o,r,a)=>e.get(r)??a??"");if(s===i)break;i=s}return i.trim()}function El(t,e){let i=[],n=new Map,s=[],o=new Set,r=$i(t);r.split(`
`).forEach((p,b)=>{/@import\s+(?:url\s*\(|['"])/i.test(p)&&s.push({raw:p.trim(),line:e+b})});let l=/@font-face\s*\{([^}]*)\}/gi,c;for(;(c=l.exec(r))!==null;)if(/https?:\/\//i.test(c[1])){let b=r.slice(0,c.index).split(`
`).length-1;s.push({raw:c[0].slice(0,120),line:e+b})}let u=r.replace(/\/\*[\s\S]*?\*\//g,"").replace(/@import\s+(?:url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)|"[^"]*"|'[^']*')[^;]*;/gi,"").replace(/@font-face\s*\{[^}]*\}/gi,"").replace(/@media[^{]*\{([\s\S]*?)\}/gi,"$1"),f=/([^{}]+)\{([^{}]*)\}/g,h;for(;(h=f.exec(u))!==null;){let p=h[1].trim(),b=h[2].trim(),d=zo(b);for(let[g,x]of Object.entries(d))g.startsWith("--")&&n.set(g,x);let y=u.slice(0,h.index),T=e+y.split(`
`).length-1;for(let g of p.split(",")){let x=g.trim();if(!x)continue;let m=[...x.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map(v=>v[1]);for(let v of m)o.add(v);i.push({selector:x,classes:m,declarations:d,line:T,matchedCount:0})}}return{rules:i,vars:n,externalImports:s,definedClasses:o}}function Cl(t){let e={},i=/([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,n;for(;(n=i.exec(t))!==null;)e[n[1]]=n[2]??n[3]??"";return e}function ws(t,e){let n=t.slice(0,e).split(`
`);return{line:n.length,column:n.at(-1).length+1}}function Ho(t,e,i){let n=/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g,s;for(;(s=n.exec(t))!==null;){let o=t.slice(0,s.index).split(`
`).length-1;i.push({code:"XML_UNESCAPED_AMPERSAND",message:"Unescaped `&` character in SVG XML text or attribute.",line:e+o,column:1,repairHint:"Replace raw `&` with `&amp;` so standalone XML parsers and <img> loaders do not fail."})}}function Il(t){let e=[],i=/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<\/?([a-zA-Z_:][a-zA-Z0-9_.:-]*)((?:\s+[a-zA-Z_:][a-zA-Z0-9_.:-]*\s*=\s*(?:"[^"]*"|'[^']*'))*\s*)\s*(\/?)>/g,n=[],s=null,o=0,r;for(;(r=i.exec(t))!==null;){let a=t.slice(o,r.index);if(a&&n.length>0){let d=n.at(-1),y=ws(t,o);d.tag!=="style"&&Ho(a,y.line,e),d.textParts.push({text:a,line:y.line,column:y.column}),d.rawText+=a}let l=r[0];if(o=r.index+l.length,l.startsWith("<!--")||l.startsWith("<?"))continue;if(l.startsWith("<![CDATA[")){if(n.length>0){let d=l.slice(9,-3),y=n.at(-1),T=ws(t,r.index);y.textParts.push({text:d,line:T.line,column:T.column}),y.rawText+=d}continue}let c=ws(t,r.index),u=l.startsWith("</"),f=r[1].toLowerCase();if(u){let d=n.pop();(!d||d.tag!==f)&&e.push({code:"XML_TAG_MISMATCH",message:`Unexpected closing tag </${f}>${d?` (expected </${d.tag}>)`:""}.`,line:c.line,column:c.column,repairHint:"Fix mismatched XML tags so every element closes cleanly."});continue}let h=Cl(r[2]??"");for(let[d,y]of Object.entries(h))Ho(y,c.line,e);let p=r[3]==="/",b={tag:f,attrs:h,selfClosing:p,line:c.line,column:c.column,children:[],textParts:[],rawText:""};n.length>0?n.at(-1).children.push(b):!s&&f==="svg"?s=b:s||(s=b),p||n.push(b)}if(n.length>0){let a=n.at(-1);e.push({code:"XML_UNCLOSED_TAG",message:`Unclosed <${a.tag}> tag.`,line:a.line,column:a.column,repairHint:`Add closing </${a.tag}> tag.`})}return s||e.push({code:"XML_MISSING_ROOT",message:"No root <svg> element found.",line:1,column:1,repairHint:'Provide a valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="..."> document.'}),{root:s,xmlErrors:e}}function Ml(t,e,i){let n=t.trim().split(/\s+/);if(n.length===0)return!1;let s=(r,a)=>{let l=r.trim();if(!l||l==="*")return!0;let c=l.match(/^([a-zA-Z][a-zA-Z0-9_-]*)/);if(c){if(a.tag!==c[1].toLowerCase())return!1;l=l.slice(c[0].length)}let u=[...l.matchAll(/#([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map(p=>p[1]);for(let p of u)if(a.attrs.id!==p)return!1;let f=[...l.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)].map(p=>p[1]),h=(a.attrs.class??"").split(/\s+/).filter(Boolean);for(let p of f)if(!h.includes(p))return!1;return!0};if(!s(n.at(-1),e))return!1;if(n.length===1)return!0;let o=i.length-1;for(let r=n.length-2;r>=0;r-=1){let a=!1;for(;o>=0;){if(s(n[r],i[o])){a=!0,o-=1;break}o-=1}if(!a)return!1}return!0}function Fo(t,e,i,n,s){let o={...s};for(let a of i)if(Ml(a.selector,t,e)){a.matchedCount+=1;for(let[l,c]of Object.entries(a.declarations))if(!l.startsWith("--")){let u=Ss(c,n);u!==void 0&&(o[l]=u)}}let r=["fill","fill-opacity","stroke","stroke-width","stroke-opacity","opacity","font-size","font-weight","font-family","text-anchor","display","visibility"];for(let a of r){let l=t.attrs[a];if(l!==void 0){let c=Ss(l,n);c!==void 0&&(o[a]=c)}}if(t.attrs.style){let a=zo(t.attrs.style);for(let[l,c]of Object.entries(a)){let u=Ss(c,n);u!==void 0&&(o[l]=u)}}return o}function Bl(t){let e=t.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g);if(!e)return null;let i="",n=0,s=0,o=1/0,r=1/0,a=-1/0,l=-1/0,c=(h,p)=>{h<o&&(o=h),h>a&&(a=h),p<r&&(r=p),p>l&&(l=p)},u=0,f=()=>{let h=Number(e[u]);return u+=1,h};for(;u<e.length;){let h=e[u];if(/^[a-zA-Z]$/.test(h)&&(i=h,u+=1,i==="Z"||i==="z"))continue;let p=i===i.toLowerCase(),b=i.toUpperCase();if(b==="M"||b==="L"||b==="T"){if(u+1>=e.length)break;let d=f(),y=f();n=p?n+d:d,s=p?s+y:y,c(n,s),b==="M"&&(i=p?"l":"L")}else if(b==="H"){if(u>=e.length)break;let d=f();n=p?n+d:d,c(n,s)}else if(b==="V"){if(u>=e.length)break;let d=f();s=p?s+d:d,c(n,s)}else if(b==="C"){if(u+5>=e.length)break;let d=(p?n:0)+f(),y=(p?s:0)+f(),T=(p?n:0)+f(),g=(p?s:0)+f(),x=(p?n:0)+f(),m=(p?s:0)+f();c(d,y),c(T,g),c(x,m),n=x,s=m}else if(b==="S"||b==="Q"){if(u+3>=e.length)break;let d=(p?n:0)+f(),y=(p?s:0)+f(),T=(p?n:0)+f(),g=(p?s:0)+f();c(d,y),c(T,g),n=T,s=g}else if(b==="A"){if(u+6>=e.length)break;f(),f(),f(),f(),f();let d=(p?n:0)+f(),y=(p?s:0)+f();c(d,y),n=d,s=y}else u+=1}return Number.isFinite(o)?{x:o,y:r,width:Math.max(1,a-o),height:Math.max(1,l-r)}:null}function At(t){let e=t.attrs.id?`#${t.attrs.id}`:"",i=t.attrs.class?`.${t.attrs.class.trim().split(/\s+/).join(".")}`:"";return`<${t.tag}${e}${i}>`}function En(t){let{root:e,xmlErrors:i}=Il(t),n={viewBox:null,hasExplicitViewBox:!1,titleText:"",hasAriaLabel:!1,rects:[],lines:[],texts:[],definedIds:new Set,urlRefs:[],externalFontImports:[],foreignObjects:[],xmlErrors:i,styleRules:[],definedStyleClasses:new Set,classUsages:[]};if(!e)return n;if(e.attrs.viewBox){let l=e.attrs.viewBox.trim().split(/[\s,]+/).map(Number);l.length===4&&l.every(c=>Number.isFinite(c))&&l[2]>0&&l[3]>0&&(n.viewBox={x:l[0],y:l[1],width:l[2],height:l[3]},n.hasExplicitViewBox=!0)}if(!n.viewBox){let l=de(e.attrs.width,960),c=de(e.attrs.height,600);l&&c&&l>0&&c>0&&(n.viewBox={x:0,y:0,width:l,height:c})}n.hasAriaLabel=!!(e.attrs["aria-label"]||e.attrs["aria-labelledby"]);let s=new Map,o=l=>{if(l.attrs.id&&n.definedIds.add(l.attrs.id),l.tag==="style"){let c=El(l.rawText,l.line);n.styleRules.push(...c.rules);for(let[u,f]of c.vars)s.set(u,f);n.externalFontImports.push(...c.externalImports);for(let u of c.definedClasses)n.definedStyleClasses.add(u)}l.tag==="title"&&!n.titleText&&(n.titleText=$i(l.rawText).trim());for(let c of l.children)o(c)};o(e);let r=0,a=(l,c,u,f,h)=>{let p=l.attrs.transform?An(u,$l(l.attrs.transform)):u,b=Fo(l,c,n.styleRules,s,f),d=h||l.tag==="defs"||l.tag==="marker"||l.tag==="pattern"||l.tag==="clippath";for(let x of["marker-start","marker-mid","marker-end","fill","stroke","clip-path","mask","filter"]){let m=l.attrs[x]??b[x];if(!m)continue;let v=m.matchAll(/url\(\s*['"]?#([^)'"]+)['"]?\s*\)/g);for(let w of v)n.urlRefs.push({refId:w[1],attr:x,line:l.line,column:l.column,elementSummary:At(l)})}if(l.attrs.class&&!d){let x=l.attrs.class.trim().split(/\s+/).filter(Boolean),m=!!(l.attrs.style||l.attrs["font-size"]||l.attrs["text-anchor"]||l.attrs.fill);for(let v of x){let w=n.styleRules.some(S=>S.classes.includes(v)&&S.matchedCount>0);n.classUsages.push({className:v,elementSummary:At(l),line:l.line,column:l.column,hasStyleMatch:w,hasInlineOverride:m})}}l.tag==="foreignobject"&&n.foreignObjects.push({line:l.line,column:l.column});let y=b.display==="none"||b.visibility==="hidden",T=n.viewBox?.width??960,g=n.viewBox?.height??600;if(!d&&!y){if(r+=1,l.tag==="rect"){let x=de(l.attrs.x,T)??0,m=de(l.attrs.y,g)??0,v=de(l.attrs.width,T)??0,w=de(l.attrs.height,g)??0;v>0&&w>0&&n.rects.push({order:r,line:l.line,column:l.column,...l.attrs.id?{id:l.attrs.id}:{},classList:(l.attrs.class??"").split(/\s+/).filter(Boolean),tagSummary:At(l),bounds:Ln(p,x,m,v,w),...b.fill?{fill:b.fill}:{},fillOpacity:Number(b["fill-opacity"]??1)||0,...b.stroke?{stroke:b.stroke}:{},strokeWidth:Number(b["stroke-width"]??(b.stroke&&b.stroke!=="none"?1:0))||0,strokeOpacity:Number(b["stroke-opacity"]??1)||0,opacity:Number(b.opacity??1)||0,displayNone:y})}else if(l.tag==="circle"){let x=de(l.attrs.cx,T)??0,m=de(l.attrs.cy,g)??0,v=de(l.attrs.r,T)??0;v>0&&n.rects.push({order:r,line:l.line,column:l.column,classList:(l.attrs.class??"").split(/\s+/).filter(Boolean),tagSummary:At(l),bounds:Ln(p,x-v,m-v,v*2,v*2),...b.fill?{fill:b.fill}:{},fillOpacity:Number(b["fill-opacity"]??1)||0,...b.stroke?{stroke:b.stroke}:{},strokeWidth:Number(b["stroke-width"]??1)||0,strokeOpacity:Number(b["stroke-opacity"]??1)||0,opacity:Number(b.opacity??1)||0,displayNone:y})}else if(l.tag==="ellipse"){let x=de(l.attrs.cx,T)??0,m=de(l.attrs.cy,g)??0,v=de(l.attrs.rx,T)??0,w=de(l.attrs.ry,g)??0;v>0&&w>0&&n.rects.push({order:r,line:l.line,column:l.column,classList:(l.attrs.class??"").split(/\s+/).filter(Boolean),tagSummary:At(l),bounds:Ln(p,x-v,m-w,v*2,w*2),...b.fill?{fill:b.fill}:{},fillOpacity:Number(b["fill-opacity"]??1)||0,...b.stroke?{stroke:b.stroke}:{},strokeWidth:Number(b["stroke-width"]??1)||0,strokeOpacity:Number(b["stroke-opacity"]??1)||0,opacity:Number(b.opacity??1)||0,displayNone:y})}else if(l.tag==="line"){let x=de(l.attrs.x1,T)??0,m=de(l.attrs.y1,g)??0,v=de(l.attrs.x2,T)??0,w=de(l.attrs.y2,g)??0,S=Rt(p,x,m),k=Rt(p,v,w);n.lines.push({order:r,line:l.line,column:l.column,x1:S.x,y1:S.y,x2:k.x,y2:k.y,...b.stroke?{stroke:b.stroke}:{},strokeWidth:Number(b["stroke-width"]??1)||1,bounds:{x:Math.min(S.x,k.x),y:Math.min(S.y,k.y),width:Math.max(1,Math.abs(k.x-S.x)),height:Math.max(1,Math.abs(k.y-S.y))}})}else if(l.tag==="path"&&l.attrs.d){let x=Bl(l.attrs.d);if(x){let m=Ln(p,x.x,x.y,x.width,x.height);b.fill&&b.fill!=="none"&&n.viewBox&&m.width>=n.viewBox.width*.9&&m.height>=n.viewBox.height*.9&&n.rects.push({order:r,line:l.line,column:l.column,classList:(l.attrs.class??"").split(/\s+/).filter(Boolean),tagSummary:At(l),bounds:m,fill:b.fill,fillOpacity:Number(b["fill-opacity"]??1)||1,strokeWidth:0,strokeOpacity:1,opacity:Number(b.opacity??1)||1,displayNone:y})}}else if(l.tag==="text"){let x=de(l.attrs.x,T)??0,m=de(l.attrs.y,g)??0,v=de(b["font-size"])??16,w=Ft(b["font-weight"])?700:400,S=b["font-family"]??"sans-serif",k=b["text-anchor"]==="middle"||b["text-anchor"]==="end"?b["text-anchor"]:"start",$=b.fill??b.color??"#000000",E=Number(b["fill-opacity"]??1)||1,B=Number(b.opacity??1)||1,C=[],_=x,F=m,O=(I,N,P,W)=>{if(!I.text)return;let z=C.at(-1);!z||N?C.push({x:P,y:W,anchor:I.anchor,segments:[I],line:I.line,column:I.column}):z.segments.push(I)};if(l.children.length===0){let I=$i(l.rawText).replace(/\s+/g," ").trim();I&&O({text:I,fontSize:v,fontWeight:w,fontFamily:S,fill:$,fillOpacity:E,opacity:B,anchor:k,line:l.line,column:l.column},!0,x,m)}else{let I=0;for(let N of l.children){if(N.tag!=="tspan")continue;let P=Fo(N,[...c,l],n.styleRules,s,b),W=de(P["font-size"])??v,z=Ft(P["font-weight"])?700:400,U=P["font-family"]??S,X=P["text-anchor"]==="middle"||P["text-anchor"]==="end"?P["text-anchor"]:k,H=N.attrs.x!==void 0?de(N.attrs.x,T):void 0,ue=N.attrs.y!==void 0?de(N.attrs.y,g):void 0,Se=N.attrs.dy?.trim(),le=0;Se&&(Se.endsWith("em")?le=parseFloat(Se)*W:le=de(Se)??0);let ge=C.at(-1),G=!ge||Math.abs(le)>.5||ue!==void 0&&Math.abs(ue-F)>.5||H!==void 0&&ge.segments.length>0&&N.attrs.dx===void 0;H!==void 0&&(_=H),ue!==void 0?F=ue:le!==0&&(F+=le);let Z=$i(N.rawText).replace(/\s+/g," ").trim();Z&&O({text:Z,fontSize:W,fontWeight:z,fontFamily:U,fill:P.fill??$,fillOpacity:Number(P["fill-opacity"]??E)||E,opacity:Number(P.opacity??B)||B,anchor:X,line:N.line,column:N.column},G,_,F),I+=1}if(I===0){let N=$i(l.rawText).replace(/\s+/g," ").trim();N&&O({text:N,fontSize:v,fontWeight:w,fontFamily:S,fill:$,fillOpacity:E,opacity:B,anchor:k,line:l.line,column:l.column},!0,x,m)}}let Y=C.map((I,N)=>{let P=I.segments.map(be=>be.text).join(" "),W=0,z=0,U=400;for(let be=0;be<I.segments.length;be+=1){let L=I.segments[be],R=be>0?" ":"";W+=Ae(R+L.text,{fontSize:L.fontSize,fontWeight:L.fontWeight,fontFamily:L.fontFamily}),L.fontSize>z&&(z=L.fontSize),L.fontWeight>U&&(U=L.fontWeight)}let X=I.segments[0],H=Rt(p,I.x,I.y),ue=Math.hypot(p.a,p.b)||1,Se=Math.hypot(p.c,p.d)||1,le=W*ue,ge=z*Se,G=I.anchor==="middle"?H.x-le/2:I.anchor==="end"?H.x-le:H.x,Z=H.y-ge*.84,ae=ge*1.06;return{textElementOrder:r,lineIndex:N,text:P,originX:H.x,baselineY:H.y,textAnchor:I.anchor,fontSize:ge,fontWeight:U,fontFamily:X.fontFamily,fill:X.fill,fillOpacity:X.fillOpacity,opacity:X.opacity,bounds:{x:G,y:Z,width:le,height:ae},line:I.line,column:I.column,elementSummary:At(l)}});if(Y.length>0){let I=Math.min(...Y.map(z=>z.bounds.x)),N=Math.min(...Y.map(z=>z.bounds.y)),P=Math.max(...Y.map(z=>z.bounds.x+z.bounds.width)),W=Math.max(...Y.map(z=>z.bounds.y+z.bounds.height));n.texts.push({order:r,line:l.line,column:l.column,...l.attrs.id?{id:l.attrs.id}:{},classList:(l.attrs.class??"").split(/\s+/).filter(Boolean),tagSummary:At(l),fullText:Y.map(z=>z.text).join(" "),visualLines:Y,bounds:{x:I,y:N,width:P-I,height:W-N},displayNone:y})}}}if(l.tag!=="text")for(let x of l.children)a(x,[...c,l],p,b,d)};return a(e,[],$n,{},!1),n}function Cn(t,e){let i=Math.max(t.x,e.x),n=Math.max(t.y,e.y),s=Math.min(t.x+t.width,e.x+e.width),o=Math.min(t.y+t.height,e.y+e.height);return s<=i||o<=n?null:{x:i,y:n,width:s-i,height:o-n}}function Ot(t){return Math.max(0,t.width)*Math.max(0,t.height)}function Rl(t,e,i,n=2,s=4){return e>=t.x-n&&e<=t.x+t.width+n&&i>=t.y-s&&i<=t.y+t.height+s}function Ol(t,e){let i=Array.from({length:t.length+1},(n,s)=>Array.from({length:e.length+1},(o,r)=>s===0?r:r===0?s:0));for(let n=1;n<=t.length;n+=1)for(let s=1;s<=e.length;s+=1){let o=t[n-1]===e[s-1]?0:1;i[n][s]=Math.min(i[n-1][s]+1,i[n][s-1]+1,i[n-1][s-1]+o)}return i[t.length][e.length]}function Nl(t,e){let i=null,n=1/0;for(let s of e){let o=Ol(t,s),r=t.startsWith(s)||s.startsWith(t);(o<=5||r)&&o<n&&(n=o,i=s)}return i}function Pl(t,e){return e?t.bounds.width>=e.width*.94&&t.bounds.height>=e.height*.94:!1}function Dl(t,e){return t.bounds.height>8&&t.bounds.width>8?!1:e.some(i=>{if(i===t)return!1;let n=Cn(t.bounds,i.bounds);return n!==null&&Ot(n)>=Ot(t.bounds)*.85})}function _l(t){let e=!!(t.fill&&t.fill!=="none"&&t.fillOpacity>0&&t.opacity>0),i=!!(t.stroke&&t.stroke!=="none"&&t.strokeWidth>0&&t.strokeOpacity>0&&t.opacity>0);return e||i}function Hl(t,e){let i=t.bounds.x+Math.max(1,t.bounds.width)/2,n=t.bounds.y+Math.max(1,t.bounds.height)/2,s={r:255,g:255,b:255,a:1};for(let o of e){if(o.order>=t.textElementOrder)break;if(!o.fill||o.fill==="none"||!Rl(o.bounds,i,n,0,0))continue;let r=Li(o.fill);if(!r)continue;let a=r.a*o.fillOpacity*o.opacity;a<=0||(s=xs({...r,a},s))}return s}function _e(t){return{x:Math.round(t.x*10)/10,y:Math.round(t.y*10)/10,width:Math.round(t.width*10)/10,height:Math.round(t.height*10)/10}}function Ai(t,e={}){let i=En(t),n=[],s=e.mobileWidth??375;for(let g of i.xmlErrors)n.push({code:g.code,severity:"error",category:"hygiene",message:g.message,line:g.line,column:g.column,repairHint:g.repairHint});i.hasExplicitViewBox||n.push({code:"MISSING_VIEWBOX",severity:i.viewBox?"warning":"error",category:"hygiene",message:i.viewBox?"Root <svg> lacks an explicit `viewBox` attribute; responsive scaling relies on viewBox coordinates.":"Root <svg> lacks `viewBox` and finite width/height dimensions.",line:1,repairHint:'Add `viewBox="0 0 <width> <height>"` on the root <svg> element.'}),!i.titleText&&!i.hasAriaLabel&&n.push({code:"MISSING_A11Y_TITLE",severity:"warning",category:"hygiene",message:"SVG lacks a `<title>` or `aria-label` accessible name.",line:1,repairHint:'Add `<title>...</title>` and `role="img" aria-labelledby="..."` on the root <svg>.'});for(let g of i.externalFontImports)n.push({code:"IMG_EXTERNAL_FONT_IMPORT",severity:"error",category:"hygiene",message:'External `@import` / remote font URL detected in <style>; browsers block external resource fetches inside `<img src="...svg">`.',line:g.line,actual:g.raw,expected:"Self-contained system/CJK font stack without external URLs",repairHint:'Remove `@import url(...)` and use a self-contained font stack such as `"Noto Sans CJK SC", "PingFang SC", sans-serif`.'});for(let g of i.foreignObjects)n.push({code:"IMG_FOREIGN_OBJECT",severity:"error",category:"hygiene",message:'<foreignObject> is unsafe/disabled in `<img src="...svg">` embedding and fails consistently across renderers.',line:g.line,column:g.column,repairHint:"Replace <foreignObject> HTML blocks with pure SVG <rect>, <text>, and <tspan> elements."});for(let g of i.urlRefs)i.definedIds.has(g.refId)||n.push({code:"UNDEFINED_URL_REF",severity:"error",category:"hygiene",message:`Reference \`url(#${g.refId})\` on ${g.attr} points to missing id "#${g.refId}".`,element:g.elementSummary,line:g.line,column:g.column,actual:`#${g.refId}`,expected:"Defined <marker>, <pattern>, or <clipPath> id in <defs>",repairHint:`Define \`id="${g.refId}"\` inside <defs> or fix the misspelled reference.`});let o=new Set;for(let g of i.classUsages)if(!g.hasStyleMatch&&i.definedStyleClasses.size>0){let x=`${g.className}@${g.line}`;if(o.has(x))continue;o.add(x);let m=Nl(g.className,i.definedStyleClasses),v=m!==null;n.push({code:v?"CSS_SELECTOR_TYPO":"CSS_UNDEFINED_CLASS",severity:v?"error":"warning",category:"hygiene",message:v?`Class "${g.className}" on ${g.elementSummary} matches no CSS rule (looks like a typo for ".${m}").`:`Class "${g.className}" on ${g.elementSummary} has no matching rule in <style>.`,element:g.elementSummary,line:g.line,column:g.column,actual:`.${g.className}`,...m?{expected:`.${m}`}:{},repairHint:m?`Rename \`class="${g.className}"\` to \`class="${m}"\` so styling and text-anchor apply.`:`Define \`.${g.className} { ... }\` in <style> or remove the stale class attribute.`})}let r=new Set;for(let g of i.styleRules)g.classes.length>0&&g.matchedCount===0&&!r.has(g.selector)&&(r.add(g.selector),n.push({code:"CSS_UNUSED_SELECTOR",severity:"warning",category:"hygiene",message:`CSS rule "${g.selector}" matches zero elements in the SVG.`,line:g.line,actual:g.selector,repairHint:"Remove the unused CSS rule or fix class names on target elements."}));let a=i.rects.filter(g=>_l(g)&&!Pl(g,i.viewBox)&&!Dl(g,i.rects)),l=[];for(let g of i.texts)for(let x=0;x<g.visualLines.length;x+=1){let m=g.visualLines[x];if(l.push(m),x>0){let S=g.visualLines[x-1],k=m.baselineY-S.baselineY;k>=0&&k<Math.max(m.fontSize,S.fontSize)*.85&&n.push({code:"TSPAN_LINE_COLLAPSE",severity:"error",category:"overflow",message:`Multi-line <tspan> spacing (${k.toFixed(1)}px) is tighter than font size (${m.fontSize.toFixed(1)}px), causing vertical text collision.`,element:g.tagSummary,line:m.line,column:m.column,bounds:_e(m.bounds),actual:`${k.toFixed(1)}px`,expected:`>= ${(m.fontSize*1.2).toFixed(1)}px`,repairHint:`Increase \`dy\` on <tspan> to at least ${(m.fontSize*1.35).toFixed(0)}px.`})}if(i.viewBox){let S=i.viewBox;(m.bounds.x<S.x-1||m.bounds.x+m.bounds.width>S.x+S.width+1||m.bounds.y<S.y-1||m.bounds.y+m.bounds.height>S.y+S.height+1)&&n.push({code:"TEXT_OVERFLOW_VIEWBOX",severity:"error",category:"overflow",message:`Text "${m.text}" extends outside the SVG viewBox (${S.width}\xD7${S.height}).`,element:m.elementSummary,line:m.line,column:m.column,bounds:_e(m.bounds),relatedBounds:_e(S),actual:`${m.bounds.x.toFixed(1)}..${(m.bounds.x+m.bounds.width).toFixed(1)}`,expected:`${S.x}..${S.x+S.width}`,repairHint:"Wrap the label into multiple <tspan> lines, shorten text, or expand the SVG viewBox."})}let w=a.filter(S=>{if(S.order>=m.textElementOrder)return!1;let k=m.originX>=S.bounds.x-2&&m.originX<=S.bounds.x+S.bounds.width+2,$=m.bounds.y+m.bounds.height*.5,E=$>=S.bounds.y-2&&$<=S.bounds.y+S.bounds.height+4;return k&&E}).sort((S,k)=>Ot(S.bounds)-Ot(k.bounds))[0];if(w){let S=w.bounds.x-m.bounds.x,k=m.bounds.x+m.bounds.width-(w.bounds.x+w.bounds.width),$=w.bounds.y-m.bounds.y,E=m.bounds.y+m.bounds.height-(w.bounds.y+w.bounds.height);if(S>1.5||k>1.5||$>2||E>2){let B=Math.max(S,k,$,E),C=Math.ceil(m.bounds.width+Math.max(16,(m.originX-w.bounds.x)*2));n.push({code:"TEXT_OVERFLOW_CARD",severity:"error",category:"overflow",message:`Text "${m.text}" overflows its enclosing box ${w.tagSummary} by ${B.toFixed(1)}px (text ends at x=${(m.bounds.x+m.bounds.width).toFixed(1)}, box ends at x=${(w.bounds.x+w.bounds.width).toFixed(1)}).`,element:m.elementSummary,line:m.line,column:m.column,bounds:_e(m.bounds),relatedBounds:_e(w.bounds),actual:`${m.bounds.width.toFixed(1)}px inside ${w.bounds.width.toFixed(1)}px box`,expected:`<= ${(w.bounds.width-12).toFixed(1)}px`,repairHint:`Wrap "${m.text}" into multiple <tspan> lines, reduce font-size below ${m.fontSize}px, or widen ${w.tagSummary} from ${w.bounds.width.toFixed(0)}px to >= ${C}px.`})}}}for(let g=0;g<a.length;g+=1)for(let x=g+1;x<a.length;x+=1){let m=a[g],v=a[x],w=Cn(m.bounds,v.bounds);if(!w||w.width<=2.5||w.height<=2.5)continue;let S=Math.min(Ot(m.bounds),Ot(v.bounds));Ot(w)>=S*.85||n.push({code:"BOX_OVERLAP",severity:"error",category:"collision",message:`Rect ${m.tagSummary} (line ${m.line}) overlaps ${v.tagSummary} (line ${v.line}) across ${w.width.toFixed(1)}\xD7${w.height.toFixed(1)}px.`,element:`${m.tagSummary} vs ${v.tagSummary}`,line:v.line,column:v.column,bounds:_e(w),relatedBounds:_e(m.bounds),actual:`${w.width.toFixed(1)}\xD7${w.height.toFixed(1)}px overlap`,expected:"0px overlap between sibling boxes",repairHint:`Separate ${m.tagSummary} and ${v.tagSummary} by shifting coordinates at least ${Math.ceil(Math.min(w.width,w.height)+8)}px apart.`})}for(let g=0;g<l.length;g+=1){for(let m=g+1;m<l.length;m+=1){let v=l[g],w=l[m];if(v.textElementOrder===w.textElementOrder)continue;let S=Cn(v.bounds,w.bounds);S&&(S.width<=2.5||S.height<=2||n.push({code:"TEXT_OVERLAP",severity:"error",category:"collision",message:`Text "${v.text}" overlaps "${w.text}" (${S.width.toFixed(1)}\xD7${S.height.toFixed(1)}px).`,element:`${v.elementSummary} vs ${w.elementSummary}`,line:w.line,column:w.column,bounds:_e(S),relatedBounds:_e(v.bounds),actual:`${S.width.toFixed(1)}\xD7${S.height.toFixed(1)}px overlap`,expected:"Non-overlapping text bounding boxes",repairHint:"Adjust y coordinates or wrap/shorten colliding labels."}))}let x=l[g];for(let m of i.lines){let v=Cn(x.bounds,m.bounds);if(v&&v.width>6&&v.height>=1){let w=x.bounds.y+x.bounds.height*.45;Math.abs(m.y1-m.y2)<=2&&Math.abs(m.y1-w)<x.fontSize*.35&&n.push({code:"TEXT_LINE_COLLISION",severity:"warning",category:"collision",message:`Text "${x.text}" collides with horizontal line at y=${m.y1.toFixed(1)}.`,element:x.elementSummary,line:x.line,bounds:_e(x.bounds),relatedBounds:_e(m.bounds),repairHint:"Increase vertical clearance between the divider line and text baseline."})}}}let c=i.viewBox?s/i.viewBox.width:null,u=null,f=null,h=new Set;for(let g of l)if((u===null||g.fontSize<u)&&(u=g.fontSize),c!==null){let x=g.fontSize*c;(f===null||x<f)&&(f=x),e.viewport!=="desktop"&&!h.has(g.textElementOrder)&&(x<7?(h.add(g.textElementOrder),n.push({code:"MOBILE_FONT_TOO_SMALL",severity:"error",category:"mobile",message:`At ${s}px mobile width, ${g.fontSize.toFixed(1)}px text "${g.text}" scales to ${x.toFixed(2)}px (< 7px minimum).`,element:g.elementSummary,line:g.line,column:g.column,bounds:_e(g.bounds),actual:`${x.toFixed(2)}px effective (${g.fontSize.toFixed(1)}px on ${i.viewBox.width}px viewBox)`,expected:">= 9.5px effective (>= 7px hard floor)",repairHint:"Compile a dedicated `--mobile` layout (`viewBoxWidth=375`) or increase font sizes / narrow the viewBox."})):x<9.5&&(h.add(g.textElementOrder),n.push({code:"MOBILE_FONT_SUBOPTIMAL",severity:"warning",category:"mobile",message:`At ${s}px mobile width, ${g.fontSize.toFixed(1)}px text "${g.text}" scales to ${x.toFixed(2)}px (< 9.5px recommended).`,element:g.elementSummary,line:g.line,column:g.column,bounds:_e(g.bounds),actual:`${x.toFixed(2)}px effective`,expected:">= 9.5px effective",repairHint:"Consider increasing label font-size or generating a `--mobile` vertical reflow."})))}let p=new Set;for(let g of l){if(p.has(g.textElementOrder))continue;p.add(g.textElementOrder);let x=Li(g.fill);if(!x)continue;let m={...x,a:x.a*g.fillOpacity*g.opacity};if(m.a<=0)continue;let v=Hl(g,i.rects),w=_o(m,v),S=g.fontSize>=24||g.fontSize>=18.66&&Ft(g.fontWeight),k=S?3:4.5;if(w<k){let $=w<(S?2.2:3);n.push({code:"LOW_CONTRAST",severity:$?"error":"warning",category:"contrast",message:`Text "${g.text}" has WCAG contrast ${w.toFixed(2)}:1 against ${Tn(v)} (requires >= ${k.toFixed(1)}:1).`,element:g.elementSummary,line:g.line,column:g.column,bounds:_e(g.bounds),actual:`${w.toFixed(2)}:1`,expected:`>= ${k.toFixed(1)}:1`,repairHint:`Darken or lighten text fill ${Tn(m)} relative to background ${Tn(v)} to reach >= ${k.toFixed(1)}:1.`})}}if(e.spec){let g=xn(e.spec,e.rawFlags,{strict:e.strict});for(let w of g)n.push({code:w.code,severity:w.severity,category:"semantic",message:w.message,element:w.path,...w.actual!==void 0?{actual:w.actual}:{},...w.expected!==void 0?{expected:w.expected}:{},repairHint:w.repairHint});let x=i.texts.map(w=>w.fullText).join(" ").replace(/\s+/g," ").toLowerCase(),m=x.replace(/\s+/g,""),v=[{path:"title",text:e.spec.title},{path:"roof.goal",text:e.spec.roof.goal},{path:"bottomBar.invariant",text:e.spec.bottomBar.invariant}];e.spec.layers.forEach((w,S)=>{v.push({path:`layers[${S}].title`,text:w.title}),w.groups?.forEach((k,$)=>{v.push({path:`layers[${S}].groups[${$}].title`,text:k.title})}),Ye(w).forEach((k,$)=>{v.push({path:`layers[${S}].modules[${$}].title`,text:k.title})})});for(let w of v){let S=w.text.replace(/\s+/g," ").trim().toLowerCase(),k=S.replace(/\s+/g,"");if(S&&!x.includes(S)&&!m.includes(k)){let $=S.split(/\s+/).filter(B=>B.length>=3),E=$.filter(B=>!x.includes(B));($.length===0||E.length>0)&&n.push({code:"SPEC_SVG_DRIFT",severity:"error",category:"semantic",message:`SVG text is missing spec ${w.path} ("${w.text}").`,element:w.path,actual:"missing from rendered SVG",expected:w.text,repairHint:"Recompile the SVG from the latest `.house.yaml` spec so diagram geometry matches semantics."})}}if(e.paritySpec){let w=Sn(e.spec,e.paritySpec);for(let S of w.diagnostics)n.push({code:S.code,severity:S.severity,category:"semantic",message:S.message,element:S.path,...S.actual!==void 0?{actual:S.actual}:{},...S.expected!==void 0?{expected:S.expected}:{},repairHint:S.repairHint})}}let b=n.filter(g=>g.severity==="error").length,d=n.filter(g=>g.severity==="warning").length,y=n.filter(g=>g.severity==="info").length;return{ok:e.strict?b===0&&d===0:b===0,summary:{errors:b,warnings:d,info:y},metrics:{viewBox:i.viewBox?_e(i.viewBox):null,rectCount:i.rects.length,textElementCount:i.texts.length,textLineCount:l.length,mobileScaleFactor:c!==null?Number(c.toFixed(3)):null,minFontSizePx:u!==null?Number(u.toFixed(1)):null,minEffectiveMobilePx:f!==null?Number(f.toFixed(2)):null},diagnostics:n}}function jo(t,e){let i=t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");return i.length>0?i.slice(0,48).replace(/-+$/,""):e}function je(t,e,i){let n=jo(t,i)||i;if(!e.has(n))return e.add(n),n;let s=2;for(;e.has(`${n}-${s}`);)s+=1;let o=`${n}-${s}`;return e.add(o),o}function Ei(t){return Math.max(0,t.width)*Math.max(0,t.height)}function Fl(t,e){let i=Math.max(t.x,e.x),n=Math.max(t.y,e.y),s=Math.min(t.x+t.width,e.x+e.width),o=Math.min(t.y+t.height,e.y+e.height);return s<=i||o<=n?null:{x:i,y:n,width:s-i,height:o-n}}function ft(t,e,i=4){let n=e.x+e.width/2,s=e.y+e.height/2;return n>=t.x-i&&n<=t.x+t.width+i&&s>=t.y-i&&s<=t.y+t.height+i}function Et(t,e){if(Ei(e)<=0||Ei(t)<=Ei(e)*1.05)return!1;let i=Fl(t,e);return i?Ei(i)>=Ei(e)*.75:!1}function zl(t){let e=!!(t.fill&&t.fill!=="none"&&t.fillOpacity>0&&t.opacity>0),i=!!(t.stroke&&t.stroke!=="none"&&t.strokeWidth>0&&t.strokeOpacity>0&&t.opacity>0);return e||i}function Vo(t,e){return t.bounds.width>=e.width*.9&&t.bounds.height>=e.height*.9}function Gl(t){return t.bounds.height<=8||t.bounds.width<=8}function Go(t){return t.bounds.width<=84&&t.bounds.height<=30}function Wl(t,e){let i=[...t.map(a=>a.bounds),...e.map(a=>a.bounds)];if(i.length===0)return{x:0,y:0,width:960,height:540};let n=Math.min(0,...i.map(a=>a.x)),s=Math.min(0,...i.map(a=>a.y)),o=Math.max(960,...i.map(a=>a.x+a.width+24)),r=Math.max(540,...i.map(a=>a.y+a.height+24));return{x:n,y:s,width:o-n,height:r-s}}function Yl(t,e,i){if(i)return i;let n=t.find(s=>Vo(s,e)&&s.fill&&s.fill!=="none");if(n?.fill){let s=Li(n.fill);if(s&&kn(s)<.25)return"dark-studio"}return"editorial-paper"}function Ul(t,e,i){if(i)return i;if(t.length===0)return Ht(e)?"zh-CN":"en";let n=t.filter(s=>Ht(s.fullText)).length;return t.length<=2?Ht(e)||n>0?"zh-CN":"en":n>=Math.max(2,Math.ceil(t.length*.4))?"zh-CN":"en"}function Ct(t){return Math.max(...t.visualLines.map(e=>e.fontSize),12)}function jl(t){return Math.max(...t.visualLines.map(e=>e.fontWeight),400)}function In(t){let e=t.replace(/^[•·\-–—*]\s*/,"").trim();if(!e)return[];let i=e.includes("\xB7")?/\s*·\s*/:/\s+\/\s+|\s*\|\s*|、|;\s*/;if(!i.test(e))return[e];let n=e.split(i).map(s=>s.trim()).filter(s=>s.length>0);return n.length>0&&n.length<=6?n:[e]}function Ci(t){return/^#?\d{1,2}$/.test(t.trim())}function Vl(t){return/^(design goal|product goal|goal|设计目标|产品目标|核心目标)$/i.test(t.trim())}function Kl(t){return/^(architectural invariant|invariant|architecture boundary|架构边界与不变量|架构不变量|边界不变量)$/i.test(t.trim())}function ql(t){return/^(context\s*\/\s*entry|governance|constraints|上下文\s*\/\s*入口|治理\s*\/\s*约束)$/i.test(t.trim())}function Xl(t,e,i,n,s){let o=t?.replace(/\s+/g," ").trim(),r=e.length>42?`${e.slice(0,42).trim()}\u2026`:e;if(!o){let a=i?`[ADD TENSION] \u660E\u786E${r}\u6838\u5FC3\u8BBE\u8BA1\u76EE\u6807\uFF0C\u540C\u65F6\u4FDD\u6301\u5173\u952E\u8FB9\u754C\u53EF\u63A7`:`[ADD TENSION] Deliver core outcome for ${r} while keeping key boundaries governable`;return n.push("roof.goal: missing from SVG; added [ADD TENSION] placeholder"),{goal:a,synthesized:!0}}if(bs(e,o)||!Ti(o)){let l=i||Ht(o)?`${o} \u2014 [ADD TENSION] \u5728\u4FDD\u6301\u7CFB\u7EDF\u8FB9\u754C\u53EF\u63A7\u7684\u540C\u65F6\u8FBE\u6210\u6838\u5FC3\u76EE\u6807`:`${o} \u2014 [ADD TENSION] clarify target outcome while keeping architectural boundaries governable`;return n.push(`roof.goal: rescued "${o}" echoed a generic subject or lacked architectural tension; appended [ADD TENSION]`),{goal:l,synthesized:!0}}return s.push(`roof.goal: "${o}"`),{goal:o,synthesized:!1}}function Jl(t,e,i,n){let s=t?.replace(/\s+/g," ").trim();if(s&&ki(s).length>=4)return n.push(`bottomBar.invariant: "${s}"`),{invariant:s,synthesized:!1};let o=e?"[ADD INVARIANT] \u6838\u5FC3\u9886\u57DF\u72B6\u6001\u4FDD\u6301\u9694\u79BB\uFF0C\u8DE8\u8FB9\u754C\u4EA4\u4E92\u5FC5\u987B\u901A\u8FC7\u663E\u5F0F\u5951\u7EA6\u6821\u9A8C\u3002":"[ADD INVARIANT] Core domain state stays isolated while cross-boundary calls pass through explicit contracts.";return i.push(s?`bottomBar.invariant: rescued "${s}" was too brief; replaced with [ADD INVARIANT] placeholder`:"bottomBar.invariant: missing from SVG; added [ADD INVARIANT] placeholder"),{invariant:o,synthesized:!0}}function Mn(t,e,i){let n=e?`[ADD MODULE] \u8865\u5145\u6838\u5FC3\u6A21\u5757 ${t}`:`[ADD MODULE] Supporting Capability ${t}`,s=e?"[ADD ITEM] \u8865\u5145\u4E8C\u7EA7\u5206\u7C7B":"[ADD ITEM] define classification";return{id:je(e?`add-module-${t}`:`supporting-capability-${t}`,i,"module"),title:n,items:[s],bounds:{x:0,y:0,width:100,height:80},synthesized:!0}}function Ql(t,e,i,n){return{id:je(e?`add-layer-${t}`:`supporting-layer-${t}`,i,"layer"),title:e?`[ADD LAYER] \u8865\u5145\u804C\u8D23\u5C42 ${t}`:`[ADD LAYER] Supporting Layer ${t}`,modules:[Mn(1,e,n),Mn(2,e,n)],synthesized:!0}}function Zl(t){if(t.length===0)return[];let e=[...t].sort((n,s)=>n.bounds.y-s.bounds.y||n.bounds.x-s.bounds.x),i=[];for(let n of e){let s=n.bounds.y+n.bounds.height/2,o;for(let r of i){let a=Math.max(1,r.maxY-r.minY),l=Math.min(r.maxY,n.bounds.y+n.bounds.height)-Math.max(r.minY,n.bounds.y),c=Math.max(1,Math.min(a,n.bounds.height)),u=(r.minY+r.maxY)/2;if(l>=c*.35||Math.abs(s-u)<=Math.max(a,n.bounds.height)*.55){o=r;break}}o?(o.items.push(n),o.minY=Math.min(o.minY,n.bounds.y),o.maxY=Math.max(o.maxY,n.bounds.y+n.bounds.height)):i.push({minY:n.bounds.y,maxY:n.bounds.y+n.bounds.height,items:[n]})}return i.map(n=>n.items.sort((s,o)=>s.bounds.x-o.bounds.x))}function Wo(t,e){let i=Math.floor(t/e),n=t%e;return Array.from({length:e},(s,o)=>i+(o<n?1:0))}function ea(t,e,i,n,s){let o=t.map(l=>({...l,modules:[...l.modules]})),r=0;if(o.length===1&&o[0].modules.length>=6){let l=o[0].id,c=o[0].modules,u=Math.min(5,Math.max(3,Math.ceil(c.length/4))),f=Wo(c.length,u),h=[],p=0;f.forEach((b,d)=>{let y=c.slice(p,p+b);p+=b,h.push({id:d===0?l:je(`layer-${d+1}`,i,"layer"),title:e?`\u804C\u8D23\u5C42 ${d+1} [\u5206\u7EC4\u62C6\u5206]`:`Capability Layer ${d+1} [GROUPED]`,modules:y})}),o=h,s.push(`layers: partitioned ${c.length} single-row cards into ${o.length} layers`)}else if(o.length===2){let l=[],c=!1;for(let u of o)if(!c&&u.modules.length>=4){let f=Math.ceil(u.modules.length/2);l.push({...u,modules:u.modules.slice(0,f)}),l.push({id:je(`${u.id}-part-2`,i,"layer"),title:e?`${u.title}\uFF08\u7EED\uFF09`:`${u.title} (Part 2)`,modules:u.modules.slice(f)}),c=!0}else l.push(u);c&&(o=l,s.push("layers: split a dense row so the house meets the 3\u20135 layer minimum"))}if(o.length===1&&o[0].modules.length>=4){let l=o[0].id,c=o[0].modules;c.length===5?(o=[{id:l,title:e?"\u6838\u5FC3\u80FD\u529B\u5C42 1 [\u5206\u7EC4]":"Core Capabilities [GROUPED]",modules:c.slice(0,2)},{id:je("layer-2",i,"layer"),title:e?"\u6838\u5FC3\u80FD\u529B\u5C42 2 [\u5206\u7EC4]":"Extended Capabilities [GROUPED]",modules:c.slice(2,4)},{id:je("layer-3",i,"layer"),title:e?"[ADD LAYER] \u652F\u6491\u4E0E\u6CBB\u7406\u5C42":"[ADD LAYER] Supporting Capabilities",modules:[c[4],Mn(1,e,n)],synthesized:!0}],r+=1,s.push("layers: grouped 5 rescued cards across 3 layers and added 1 [ADD MODULE] placeholder")):(o=[{id:l,title:e?"\u6838\u5FC3\u80FD\u529B\u5C42 1 [\u5206\u7EC4]":"Primary Capabilities [GROUPED]",modules:c.slice(0,2)},{id:je("layer-2",i,"layer"),title:e?"\u6838\u5FC3\u80FD\u529B\u5C42 2 [\u5206\u7EC4]":"Secondary Capabilities [GROUPED]",modules:c.slice(2,4)}],s.push("layers: grouped 4 single-row cards into 2 layers"))}let a=0;for(;o.some(l=>l.modules.length>5)&&o.length<5&&a<10;){a+=1;let l=o.findIndex(b=>b.modules.length>5),c=o[l],u=Math.min(5-o.length+1,Math.ceil(c.modules.length/4)),f=Wo(c.modules.length,u),h=[],p=0;f.forEach((b,d)=>{let y=c.modules.slice(p,p+b);p+=b,h.push({id:d===0?c.id:je(`${c.id}-${d+1}`,i,"layer"),title:d===0?c.title:`${c.title} (${d+1})`,...d===0&&c.subtitle?{subtitle:c.subtitle}:{},modules:y})}),o.splice(l,1,...h),s.push(`layers[${l}]: split oversized row (${c.modules.length} modules) into ${h.length} layers`)}for(;o.length>5;){let l=0,c=1/0;for(let p=0;p<o.length-1;p+=1){let b=o[p].modules.length+o[p+1].modules.length;b<c&&(c=b,l=p)}let u=o[l],f=o[l+1],h={id:u.id,title:`${u.title} / ${f.title}`,...u.subtitle?{subtitle:u.subtitle}:{},modules:[...u.modules,...f.modules]};o.splice(l,2,h),s.push("layers: merged adjacent bands to stay within the 5-layer limit")}for(o.forEach((l,c)=>{if(l.modules.length>5){let u=l.modules.slice(0,5),f=l.modules.slice(5),h=u[4];for(let p of f)h.items.push(p.title,...p.items);h.items=h.items.slice(0,6),l.modules=u,s.push(`layers[${c}]: clamped ${u.length+f.length} modules to 5 and folded extra titles into "${h.title}"`)}});o.length<3;){let l=o.length+1;o.push(Ql(l,e,i,n)),r+=3,s.push(`layers[${l-1}]: added [ADD LAYER] placeholder to satisfy 3\u20135 layer house structure`)}return o.forEach((l,c)=>{for(;l.modules.length<2;){let u=Mn(l.modules.length+1,e,n);l.modules.push(u),r+=1,s.push(`layers[${c}].modules: added [ADD MODULE] placeholder so layer "${l.title}" has >= 2 modules`)}l.modules.forEach((u,f)=>{u.items.length===0&&(u.items.push(e?"[ADD ITEM] \u8865\u5145\u80FD\u529B\u5206\u7C7B":"[ADD ITEM] define sub-capabilities"),r+=1,s.push(`layers[${c}].modules[${f}] ("${u.title}"): missing items; added [ADD ITEM] placeholder`))})}),{layers:o,synthesizedCount:r}}function Yo(t,e,i,n,s){let o=new Set,r=n.filter(p=>Et(t.bounds,p.bounds)),a,l=[];for(let p of i){if(!ft(t.bounds,p.bounds,4))continue;o.add(p.order);let b=r.find(y=>ft(y.bounds,p.bounds,3)),d=p.fullText.trim();if(b){!Ci(d)&&d.length<=16&&!a&&(a=d);continue}Ci(d)||l.push(p)}if(l.length===0)return{card:null,consumedTextOrders:o};l.sort((p,b)=>p.bounds.y-b.bounds.y||p.bounds.x-b.bounds.x);let c=l[0],u=l.slice(1),f="",h=[];if(u.length===0&&c.visualLines.length>=2){f=c.visualLines[0].text.trim();for(let p of c.visualLines.slice(1))h.push(...In(p.text))}else{if(c.visualLines.length>=2){let p=c.visualLines[0].fontSize;if(c.visualLines[1].fontSize<p-1){f=c.visualLines[0].text.trim();for(let d of c.visualLines.slice(1))h.push(...In(d.text))}else f=c.fullText.trim()}else f=c.fullText.trim();for(let p of u)for(let b of p.visualLines)h.push(...In(b.text))}return f||(f=`Module ${e+1}`),{card:{id:je(f,s,`module-${e+1}`),title:f,...a?{badge:a}:{},items:h.slice(0,6),bounds:t.bounds},consumedTextOrders:o}}function Uo(t,e,i,n,s){let o=new Set,r=n.filter(d=>ft(t.bounds,d.bounds,4)).sort((d,y)=>d.bounds.y-y.bounds.y);for(let d of r)o.add(d.order);let a=s.filter(d=>d!==t&&Et(t.bounds,d.bounds)),l=r.filter(d=>!ql(d.fullText));if(l.length===0)return{consumedTextOrders:o};let u=l.filter(d=>jl(d)>=600||Ct(d)>=12.5)[0]??l[0],f=u.fullText.trim()||i,h=l.filter(d=>d!==u),p,b=[];for(let d of h){let y=d.fullText.trim();if(!y)continue;let T=a.some(g=>ft(g.bounds,d.bounds,4));if(a.length>0&&!T&&!p&&b.length===0){p=y;continue}if(!T&&!p&&b.length===0&&h.length>=3&&Ct(d)<=11.5){p=y;continue}b.push(y)}return b.length===0?{consumedTextOrders:o}:{rail:{id:e,title:f,...p?{subtitle:p}:{},items:b.slice(0,6)},consumedTextOrders:o}}function Ko(t,e={}){let i=En(t),n=Ai(t,{viewport:"all"}),s=[],o=[],r=i.viewBox??Wl(i.rects,i.texts),a=i.rects.filter(L=>zl(L)),l=Yl(a,r,e.theme),c=a.filter(L=>!Vo(L,r)&&!Gl(L)),u=c.filter(L=>Go(L)),f=c.filter(L=>!Go(L)),h=new Set,p=f.filter(L=>L.bounds.y<=r.y+r.height*.35&&L.bounds.width>=r.width*.55&&L.bounds.height<=r.height*.22&&f.filter(R=>R!==L&&Et(L.bounds,R.bounds)).length<2).sort((L,R)=>L.bounds.y-R.bounds.y)[0],b=f.filter(L=>L!==p&&L.bounds.y+L.bounds.height>=r.y+r.height*.7&&L.bounds.width>=r.width*.55&&L.bounds.height<=r.height*.28&&f.filter(R=>R!==L&&Et(L.bounds,R.bounds)).length<2).sort((L,R)=>R.bounds.y-L.bounds.y)[0],d=f.filter(L=>L!==p&&L!==b),y=d.filter(L=>L.bounds.x<=r.x+r.width*.14&&L.bounds.width<=r.width*.26&&L.bounds.height>=r.height*.38).sort((L,R)=>L.bounds.x-R.bounds.x||R.bounds.height-L.bounds.height)[0],T=d.filter(L=>L!==y&&L.bounds.x+L.bounds.width>=r.x+r.width*.86&&L.bounds.width<=r.width*.26&&L.bounds.height>=r.height*.38).sort((L,R)=>R.bounds.x-L.bounds.x||R.bounds.height-L.bounds.height)[0],g=d.filter(L=>!(L===y||L===T||y&&Et(y.bounds,L.bounds)||T&&Et(T.bounds,L.bounds))),x=[];if(p)for(let L of i.texts)ft(p.bounds,L.bounds,4)&&(h.add(L.order),Vl(L.fullText)||x.push(L));let m=[];if(b)for(let L of i.texts)ft(b.bounds,L.bounds,4)&&(h.add(L.order),Kl(L.fullText)||m.push(L));let v=p?p.bounds.y:r.y+r.height*.25,w=i.texts.filter(L=>h.has(L.order)||!(L.bounds.y<=Math.max(v+10,r.y+r.height*.25))?!1:!g.some(we=>we.bounds.width<r.width*.55&&ft(we.bounds,L.bounds,4))).sort((L,R)=>Ct(R)-Ct(L)||L.bounds.y-R.bounds.y),S="",k,$=!1;if(w.length>0){let L=w[0];S=L.fullText.trim(),h.add(L.order),s.push(`title: "${S}"`);let R=w.find(Oe=>Oe!==L&&Oe.bounds.y>L.bounds.y&&Ct(Oe)<Ct(L));R&&(k=R.fullText.trim(),h.add(R.order),s.push(`subtitle: "${k}"`))}else if(i.titleText)S=i.titleText.trim(),s.push(`title: "${S}" (from <title>)`);else{let L=[...i.texts].sort((R,Oe)=>Ct(Oe)-Ct(R))[0];L&&i.texts.length<=2?(S=L.fullText.trim(),h.add(L.order),s.push(`title: "${S}"`)):(S="Recovered Architecture Diagram",$=!0,o.push("title: missing from SVG header; added fallback title"))}let E=Ul(i.texts,S,e.locale)==="zh-CN",B=E?"zh-CN":"en";$&&E&&(S="\u6062\u590D\u7684\u80FD\u529B\u5C4B\u67B6\u6784\u56FE");let C=x.sort((L,R)=>R.bounds.width-L.bounds.width||L.bounds.y-R.bounds.y).map(L=>L.fullText.trim()).filter(Boolean).join(" "),{goal:_,synthesized:F}=Xl(C||void 0,S,E,o,s),O=m.sort((L,R)=>L.bounds.y-R.bounds.y).map(L=>L.fullText.trim()).filter(Boolean)[0],{invariant:Y,synthesized:I}=Jl(O,E,o,s),N;if(y){let L=Uo(y,"left-rail",E?"\u5165\u53E3\u4E0E\u4E0A\u4E0B\u6587":"Entry Contexts",i.texts.filter(R=>!h.has(R.order)),d);for(let R of L.consumedTextOrders)h.add(R);L.rail&&(N=L.rail,s.push(`leftRail: ${N.items.length} items`))}let P;if(T){let L=Uo(T,"right-rail",E?"\u6CBB\u7406\u4E0E\u7EA6\u675F":"Governance Bounds",i.texts.filter(R=>!h.has(R.order)),d);for(let R of L.consumedTextOrders)h.add(R);L.rail&&(P=L.rail,s.push(`rightRail: ${P.items.length} items`))}let W=g.filter(L=>g.filter(R=>R!==L&&Et(L.bounds,R.bounds)).length>=2).sort((L,R)=>L.bounds.y-R.bounds.y),z=new Set,U=new Set,X=[],H=0;if(W.length>0){let L=g.filter(R=>!W.includes(R));for(let R=0;R<W.length;R+=1){let Oe=W[R],we=L.filter(te=>Et(Oe.bounds,te.bounds)).sort((te,He)=>te.bounds.y-He.bounds.y||te.bounds.x-He.bounds.x),ie=i.texts.filter(te=>{if(h.has(te.order)||!ft(Oe.bounds,te.bounds,4))return!1;let He=we.some(dt=>ft(dt.bounds,te.bounds,4));return u.some(dt=>ft(dt.bounds,te.bounds,3))&&Ci(te.fullText)?(h.add(te.order),!1):!He&&!Ci(te.fullText)}).sort((te,He)=>te.bounds.y-He.bounds.y),Te=ie[0]?.fullText.trim()||(E?`\u804C\u8D23\u5C42 ${R+1}`:`Layer ${R+1}`),nt=ie[1]?.fullText.trim();for(let te of ie)h.add(te.order);let Ge=[];for(let te=0;te<we.length;te+=1){let He=we[te],{card:Nt,consumedTextOrders:dt}=Yo(He,te,i.texts.filter(Pt=>!h.has(Pt.order)),u,U);for(let Pt of dt)h.add(Pt);Nt&&(Ge.push(Nt),H+=1)}Ge.length>0&&X.push({id:je(Te,z,`layer-${R+1}`),title:Te,...nt?{subtitle:nt}:{},modules:Ge})}}else{let L=[],R=[...g].sort((we,ie)=>we.bounds.y-ie.bounds.y||we.bounds.x-ie.bounds.x);for(let we=0;we<R.length;we+=1){let ie=R[we],{card:Te,consumedTextOrders:nt}=Yo(ie,we,i.texts.filter(Ge=>!h.has(Ge.order)),u,U);for(let Ge of nt)h.add(Ge);Te&&(L.push(Te),H+=1)}L.length===0&&(i.texts.filter(ie=>!h.has(ie.order)&&!Ci(ie.fullText)).sort((ie,Te)=>ie.bounds.y-Te.bounds.y||ie.bounds.x-Te.bounds.x).forEach((ie,Te)=>{let nt=ie.visualLines.map(He=>He.text.trim()).filter(Boolean),Ge=nt[0]??ie.fullText.trim(),te=nt.slice(1).flatMap(In);Ge&&(L.push({id:je(Ge,U,`module-${Te+1}`),title:Ge,items:te.slice(0,6),bounds:ie.bounds}),H+=1)}),L.length>0&&o.push(`cards: no container <rect> boxes detected; promoted ${L.length} text block(s) into modules`)),Zl(L).forEach((we,ie)=>{X.push({id:je(`layer-${ie+1}`,z,`layer-${ie+1}`),title:E?`\u80FD\u529B\u5C42\u7EA7 ${ie+1} [\u63D0\u53D6]`:`Recovered Layer ${ie+1}`,modules:we})})}H>0&&s.push(`cards: ${H} module card(s) extracted`);let{layers:ue,synthesizedCount:Se}=ea(X,E,z,U,o),le=e.id??jo(S,"repaired-house-diagram"),ge=ue.map(L=>({id:L.id,title:L.title,...L.subtitle?{subtitle:L.subtitle}:{},modules:L.modules.map(R=>({id:R.id,title:R.title,...R.badge?{badge:R.badge}:{},items:R.items}))})),G={id:le,title:S,...k?{subtitle:k}:{},locale:B,theme:l,roof:{label:E?"\u8BBE\u8BA1\u76EE\u6807":"DESIGN GOAL",goal:_},...N?{leftRail:N}:{},layers:ge,...P?{rightRail:P}:{},bottomBar:{label:E?"\u67B6\u6784\u8FB9\u754C\u4E0E\u4E0D\u53D8\u91CF":"ARCHITECTURAL INVARIANT",invariant:Y}},Z=hs(G,{lineWidth:100}),ae=ge.reduce((L,R)=>L+R.modules.length,0),be=Se+($?1:0)+(F?1:0)+(I?1:0);return{spec:G,yaml:Z,repairSummary:{rescued:s,flagged:o,beforeErrors:n.summary.errors,beforeWarnings:n.summary.warnings,stats:{inputRects:i.rects.length,inputTexts:i.texts.length,rescuedCards:H,inferredLayers:ge.length,inferredModules:ae,synthesizedPlaceholders:be}}}}var ta={"editorial-paper":"\u7F16\u8F91\u7EB8\u767D (Editorial Paper)","blueprint-slate":"\u84DD\u56FE\u77F3\u9752 (Blueprint Slate)","warm-stone":"\u6696\u77F3\u6E29\u6DA6 (Warm Stone)","dark-studio":"\u6DF1\u8272\u5DE5\u4F5C\u5BA4 (Dark Studio)","high-contrast":"\u9AD8\u5BF9\u6BD4\u5EA6 (High Contrast)"},ei={en:{pageTitle:"house-diagram \u2014 High-Density Capability House Compiler & Visual SVG Linter",brandKicker:"v2.0.0 \xB7 ZERO-SERVER",brandSub:"High-Density Capability House Compiler & Visual SVG Linter",themeFromSpec:"Theme: From Spec",viewportDesktop:"Desktop 1080px",viewportPoster:"Poster 1440px",viewportMobile:"Mobile 375px",inputTabSpec:"House Spec (YAML/JSON)",inputTabSvg:"Standalone SVG Linter",downloadYaml:"Download .yaml",resetBrokenSvg:"Load Broken AI SVG",specEditorNote:"Enforces roof tension, 3\u20135 layers (up to 8 in poster mode), sub-domain groups, flow links & invariants.",rawSvgNote:"Paste any raw SVG (AI-generated or hand-drawn) to audit overflow, overlap, CSS typos & 375px legibility.",rawSvgRepairHint:"Rescue structure & labels from this raw SVG into a 0-error editable House spec.",compareRepairHint:"Turn the broken AI SVG on the left into a live, editable 0-error House YAML spec:",repairSvgBtn:"Convert Broken SVG \u2192 Clean House Spec",repairToast:(t,e,i,n)=>`Converted Broken SVG \u2192 Clean House Spec: ${t} errors \u2192 ${e} errors (${i} rescued \xB7 ${n} flagged)`,customStructurePill:(t,e)=>`Repaired Spec (${t} layers \xB7 ${e} modules)`,tabPreview:"Rendered SVG",tabCompare:"Broken AI SVG vs Clean",tabMermaid:"Mermaid",tabDiagnostics:"Lint JSON",zoomFitWidth:"Fit Width",zoomFitPage:"Fit Page",zoom100:"100%",toggleOverlay:"Lint Overlay",overlayMobileHint:t=>`Tip: ${t} mobile-font diagnostic(s) hidden on canvas to keep labels clear \u2014 click a diagnostic card below to highlight.`,copySvg:"Copy SVG",copyMmd:"Copy .mmd",exportSvg:"Export .svg",copied:"Copied!",copyUnavailable:"Copy unavailable",compareBrokenTitle:"Broken AI-Generated SVG",compareBrokenBadge:"Unlinted",compareCleanTitle:"Compiled House Diagram",compareCleanBadge:"0 Errors",diagEmpty:"0 errors, 0 warnings \u2014 clean geometry, safe <img> CSS, WCAG AA+ contrast, and verified legibility.",fixPrefix:"Fix:",linePrefix:"line",sevError:"ERROR",sevWarning:"WARNING",sevInfo:"INFO",mermaidPlaceholder:"// Fix spec errors to emit Mermaid source",passLabel:"PASS",needsFixLabel:"NEEDS FIX",errorsLabel:t=>`${t} error(s)`,warningsLabel:t=>`${t} warning(s)`,dslSummary:(t,e)=>`DSL: ${t} err / ${e} warn`,parityOk:(t,e)=>`Bilingual Parity OK (${t} layers \xB7 ${e} modules)`,parityDrift:t=>`Parity drift (${t})`,compareBrokenPill:(t,e)=>`Broken AI SVG: ${t} errors, ${e} warnings`,compareCleanPill:(t,e)=>`Compiled House SVG: ${t} errors, ${e} warnings`,compareRuler:(t,e,i)=>`Compare Mode \xB7 Broken min@375px: ${t}px vs Compiled (${e}) min@375px: ${i}px`,rawLintPill:(t,e)=>`Standalone SVG Lint: ${t} error(s), ${e} warning(s)`,canvasLabel:t=>`Canvas ${t}`,rawRuler:(t,e,i)=>`375px Mobile Scale: ${t}x \xB7 Min font: ${e}px (${i}px effective)`,mobileRuler:t=>`Mobile Reflow 375px \xB7 1.00x scale \xB7 Min effective font: ${t}px`,desktopRuler:(t,e,i)=>`Desktop Canvas ${t}\xD7${e}px \xB7 (Shrinks to ${i}px at 375px unless paired with Mobile Reflow)`,parseErrPill:t=>`Spec Parse Error (${t})`,parseErrRuler:"Fix YAML/JSON errors to compile SVG"},zh:{pageTitle:"house-diagram \u2014 \u9AD8\u5BC6\u5EA6\u80FD\u529B\u5C4B\u67B6\u6784\u56FE\u7F16\u8BD1\u5668\u4E0E\u72EC\u7ACB SVG \u89C6\u89C9\u6821\u9A8C\u5668",brandKicker:"v2.0.0 \xB7 \u96F6\u670D\u52A1\u7AEF",brandSub:"\u9AD8\u5BC6\u5EA6\u80FD\u529B\u5C4B\u67B6\u6784\u56FE\u7F16\u8BD1\u5668\u4E0E\u72EC\u7ACB SVG \u89C6\u89C9\u6821\u9A8C\u5668",themeFromSpec:"\u4E3B\u9898\uFF1A\u8DDF\u968F\u89C4\u8303",viewportDesktop:"\u684C\u9762 1080px",viewportPoster:"\u5927\u56FE 1440px",viewportMobile:"\u79FB\u52A8\u7AEF 375px",inputTabSpec:"\u80FD\u529B\u5C4B\u89C4\u8303 (YAML/JSON)",inputTabSvg:"\u72EC\u7ACB SVG \u6821\u9A8C\u5668",downloadYaml:"\u4E0B\u8F7D .yaml",resetBrokenSvg:"\u8F7D\u5165\u7F3A\u9677 AI SVG",specEditorNote:"\u6821\u9A8C\u542B\u5F20\u529B\u5C4B\u9876\u76EE\u6807\u30013\u20135 \u5C42\uFF08\u5927\u56FE\u6700\u591A 8 \u5C42\uFF09\u3001\u5B50\u57DF\u5206\u7EC4\u3001\u5C42\u95F4\u6D41\u5411\u6807\u6CE8\u4E0E\u5E95\u90E8\u652F\u67F1\u3002",rawSvgNote:"\u7C98\u8D34\u4EFB\u610F\u539F\u59CB SVG\uFF08AI \u751F\u6210\u6216\u624B\u7ED8\uFF09\u5373\u53EF\u5BA1\u8BA1\u6587\u5B57\u6EA2\u51FA\u3001\u76D2\u4F53\u78B0\u649E\u3001CSS \u62FC\u5199\u4E0E 375px \u53EF\u8BFB\u6027\u3002",rawSvgRepairHint:"\u4ECE\u5F53\u524D\u539F\u59CB SVG \u4E2D\u62A2\u6551\u7ED3\u6784\u4E0E\u6587\u6848\uFF0C\u4E00\u952E\u751F\u6210 0 \u9519\u8BEF\u53EF\u7F16\u8F91\u80FD\u529B\u5C4B YAML \u89C4\u8303\u3002",compareRepairHint:"\u5C06\u5DE6\u4FA7\u7F3A\u9677 AI SVG \u4E00\u952E\u8F6C\u4E3A\u53EF\u5B9E\u65F6\u7F16\u8F91\u7684 0 \u9519\u8BEF\u80FD\u529B\u5C4B YAML \u89C4\u8303\uFF1A",repairSvgBtn:"\u4E00\u952E\u8F6C\u4E3A\u53EF\u7F16\u8BD1 House YAML",repairToast:(t,e,i,n)=>`\u5DF2\u5C06\u7F3A\u9677 SVG \u8F6C\u4E3A\u6D01\u51C0\u80FD\u529B\u5C4B\u89C4\u8303\uFF1A${t} errors \u2192 ${e} errors\uFF08\u6062\u590D ${i} \u9879 \xB7 \u6807\u8BB0\u5F85\u8865 ${n} \u9879\uFF09`,customStructurePill:(t,e)=>`\u5DF2\u4FEE\u590D\u89C4\u8303 (${t} \u5C42 \xB7 ${e} \u6A21\u5757)`,tabPreview:"\u6E32\u67D3 SVG",tabCompare:"\u7F3A\u9677 SVG vs \u7F16\u8BD1\u8F93\u51FA",tabMermaid:"Mermaid \u6E90\u7801",tabDiagnostics:"\u6821\u9A8C JSON",zoomFitWidth:"\u9002\u5E94\u5BBD\u5EA6",zoomFitPage:"\u6574\u9875\u7F29\u89C8",zoom100:"100% \u539F\u5BF8",toggleOverlay:"\u95EE\u9898\u7EA2\u6846\u9AD8\u4EAE",overlayMobileHint:t=>`\u63D0\u793A\uFF1A\u4E3A\u907F\u514D\u906E\u6321\u6807\u7B7E\uFF0C\u753B\u5E03\u9ED8\u8BA4\u9690\u85CF ${t} \u6761\u79FB\u52A8\u7AEF\u5B57\u53F7\u6846\uFF1B\u70B9\u51FB\u4E0B\u65B9\u8BCA\u65AD\u5361\u7247\u5373\u53EF\u9AD8\u4EAE\u5B9A\u4F4D\u3002`,copySvg:"\u590D\u5236 SVG",copyMmd:"\u590D\u5236 .mmd",exportSvg:"\u5BFC\u51FA .svg",copied:"\u5DF2\u590D\u5236\uFF01",copyUnavailable:"\u65E0\u6CD5\u590D\u5236",compareBrokenTitle:"\u7F3A\u9677 AI \u751F\u6210 SVG",compareBrokenBadge:"\u672A\u6821\u9A8C",compareCleanTitle:"\u7F16\u8BD1\u6D01\u51C0\u80FD\u529B\u5C4B",compareCleanBadge:"0 \u9519\u8BEF",diagEmpty:"0 \u9519\u8BEF\uFF0C0 \u8B66\u544A \u2014 \u51E0\u4F55\u96F6\u6EA2\u51FA\u78B0\u649E\u3001<img> CSS \u5B89\u5168\u3001WCAG AA+ \u5BF9\u6BD4\u5EA6\u53CA\u79FB\u52A8\u7AEF\u53EF\u8BFB\u6027\u5747\u901A\u8FC7\u3002",fixPrefix:"\u4FEE\u590D\u5EFA\u8BAE\uFF1A",linePrefix:"\u7B2C",sevError:"\u9519\u8BEF",sevWarning:"\u8B66\u544A",sevInfo:"\u63D0\u793A",mermaidPlaceholder:"// \u8BF7\u5148\u4FEE\u590D\u89C4\u8303\u9519\u8BEF\u4EE5\u751F\u6210 Mermaid \u6E90\u7801",passLabel:"\u901A\u8FC7",needsFixLabel:"\u5F85\u4FEE\u590D",errorsLabel:t=>`${t} \u4E2A\u9519\u8BEF`,warningsLabel:t=>`${t} \u4E2A\u8B66\u544A`,dslSummary:(t,e)=>`DSL \u8BED\u4E49: ${t} \u9519\u8BEF / ${e} \u8B66\u544A`,parityOk:(t,e)=>`\u53CC\u8BED\u7ED3\u6784\u4E00\u81F4 (${t} \u5C42 \xB7 ${e} \u6A21\u5757)`,parityDrift:t=>`\u7ED3\u6784\u5B58\u5728\u504F\u5DEE (${t})`,compareBrokenPill:(t,e)=>`\u7F3A\u9677 AI SVG: ${t} \u4E2A\u9519\u8BEF, ${e} \u4E2A\u8B66\u544A`,compareCleanPill:(t,e)=>`\u7F16\u8BD1\u6D01\u51C0 SVG: ${t} \u4E2A\u9519\u8BEF, ${e} \u4E2A\u8B66\u544A`,compareRuler:(t,e,i)=>`\u5BF9\u6BD4\u6A21\u5F0F \xB7 \u7F3A\u9677\u56FE@375px \u6700\u5C0F\u5B57\u53F7: ${t}px vs \u7F16\u8BD1\u8F93\u51FA (${e==="mobile"?"\u79FB\u52A8\u7AEF":"\u684C\u9762"}) @375px: ${i}px`,rawLintPill:(t,e)=>`\u72EC\u7ACB SVG \u6821\u9A8C: ${t} \u4E2A\u9519\u8BEF, ${e} \u4E2A\u8B66\u544A`,canvasLabel:t=>`\u753B\u5E03 ${t}`,rawRuler:(t,e,i)=>`375px \u7F29\u653E\u500D\u7387: ${t}x \xB7 \u6700\u5C0F\u5B57\u53F7: ${e}px (\u7B49\u6548 ${i}px)`,mobileRuler:t=>`375px \u79FB\u52A8\u7AEF\u91CD\u6392 \xB7 1.00x \u539F\u5BF8 \xB7 \u6700\u5C0F\u7B49\u6548\u5B57\u53F7: ${t}px`,desktopRuler:(t,e,i)=>`\u684C\u9762\u6D77\u62A5 ${t}\xD7${e}px \xB7 (\u82E5\u4E0D\u914D\u5408\u79FB\u52A8\u7AEF\u91CD\u6392\uFF0C\u5728 375px \u5C4F\u5C06\u7F29\u81F3 ${i}px)`,parseErrPill:t=>`\u89C4\u8303\u89E3\u6790\u5931\u8D25 (${t})`,parseErrRuler:"\u8BF7\u5148\u4FEE\u590D YAML/JSON \u8BED\u6CD5\u9519\u8BEF\u4EE5\u7F16\u8BD1 SVG"}},M=t=>{let e=document.getElementById(t);if(!e)throw new Error(`Missing DOM element #${t}`);return e};function Ce(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ia(t){return t.replace(/^\s*<\?xml\b[^?]*\?>\s*/i,"")}function na(t,e,i=6){return Math.abs(t.x-e.x)<=i&&Math.abs(t.y-e.y)<=i&&Math.abs(t.width-e.width)<=i&&Math.abs(t.height-e.height)<=i}function qo(t,e,i=2){return t.x<e.x+e.width+i&&t.x+t.width+i>e.x&&t.y<e.y+e.height+i&&t.y+t.height+i>e.y}function vs(t,e,i){let n=e.map((u,f)=>({diag:u,idx:f})).filter(({diag:u})=>u.bounds&&u.bounds.width>0&&u.bounds.height>0),s=n.filter(({diag:u,idx:f})=>u.category!=="mobile"||i===f),o=n.filter(({diag:u,idx:f})=>u.category==="mobile"&&i!==f).length;if(!t||s.length===0)return{svg:"",hiddenMobileCount:o};let r=[];for(let{diag:u,idx:f}of s){let h=u.bounds,p=r.find(b=>na(b.bounds,h,6));p?(p.indices.push(f),u.severity==="error"&&(p.severity="error"),i===f&&(p.isSelected=!0),u.relatedBounds&&p.relatedBoundsList.push(u.relatedBounds)):r.push({bounds:{...h},indices:[f],severity:u.severity,isSelected:i===f,relatedBoundsList:u.relatedBounds?[u.relatedBounds]:[]})}let a=[],l=15,c=r.map(u=>{let f=u.bounds,h=u.indices.map(E=>E+1).join(","),p=Math.max(22,Math.ceil(h.length*6.5+10)),b=Math.max(0,Math.min(Math.max(0,t.width-p),f.x)),d=Math.max(0,f.y-l-2),y=[{x:b,y:d},{x:Math.min(Math.max(0,t.width-p),b+p+4),y:d},{x:b,y:Math.max(0,d-(l+3))},{x:b,y:Math.min(Math.max(0,t.height-l),f.y+f.height+3)},{x:Math.max(0,b-(p+4)),y:d}];for(let E=1;E<=8;E+=1)y.push({x:Math.min(Math.max(0,t.width-p),b+E*(p+4)),y:d}),y.push({x:Math.min(Math.max(0,t.width-p),b+E*(p+4)),y:Math.max(0,d-(l+3))}),y.push({x:b,y:Math.max(0,d-(E+1)*(l+3))});let T=y[0],g=!1;for(let E of y){let B={x:E.x,y:E.y,width:p,height:l};if(!a.some(C=>qo(C,B,2))){T=E,g=!0;break}}if(!g)e:for(let E=2;E<=Math.max(2,t.height-l);E+=l+3)for(let B=2;B<=Math.max(2,t.width-p);B+=p+4){let C={x:B,y:E,width:p,height:l};if(!a.some(_=>qo(_,C,2))){T={x:B,y:E};break e}}a.push({x:T.x,y:T.y,width:p,height:l});let x=u.severity==="error"?"#dc2626":"#d97706",m=u.severity==="error"?"rgba(220, 38, 38, 0.14)":"rgba(217, 119, 6, 0.14)",v=u.isSelected?3:1.75,w=u.indices.includes(i??-1)?i:u.indices[0],S=u.relatedBoundsList.map(E=>`<rect x="${E.x}" y="${E.y}" width="${E.width}" height="${E.height}" fill="none" stroke="${x}" stroke-width="1" stroke-dasharray="4 3" opacity="0.7"/>`).join(""),$=Math.hypot(T.x-b,T.y-d)>10?`<line x1="${T.x+p/2}" y1="${T.y+l/2}" x2="${f.x}" y2="${f.y}" stroke="${x}" stroke-width="1" stroke-dasharray="2 2" opacity="0.8"/>`:"";return`<g class="lint-overlay-item" data-diag-index="${w}">
        ${S}
        ${$}
        <rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" fill="${m}" stroke="${x}" stroke-width="${v}" rx="2"/>
        <rect x="${T.x}" y="${T.y}" width="${p}" height="${l}" rx="3" fill="${x}"/>
        <text x="${T.x+p/2}" y="${T.y+11}" fill="#ffffff" font-size="10" font-weight="700" font-family="ui-monospace, monospace" text-anchor="middle">${Ce(h)}</text>
      </g>`}).join(`
`);return{svg:`<svg class="lint-overlay-svg" viewBox="${t.x} ${t.y} ${t.width} ${t.height}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${c}</svg>`,hiddenMobileCount:o}}function Bn(t,e,i,n=!1){let s=ia(t),o;if(!i||i.width<=0||i.height<=0)o=`<div class="svg-layer-wrap">${s}${e}</div>`;else{let r=(i.width/i.height).toFixed(6);o=`<div class="svg-layer-wrap has-viewbox" style="${`--vb-w: ${i.width}; --vb-h: ${i.height}; --vb-ratio: ${r}; --vb-w-px: ${i.width}px;`}">${s}${e}</div>`}return n?`<div class="phone-bezel">${o}</div>`:o}function Rn(t,e,i){let n=ei[i];return t.length===0?`<div class="diag-empty">${Ce(n.diagEmpty)}</div>`:t.map((s,o)=>{let r=e===o?" active":"",a=s.line?i==="zh"?`\u7B2C ${s.line} \u884C`:`${n.linePrefix} ${s.line}`:s.element??"",l=s.severity==="error"?n.sevError:s.severity==="warning"?n.sevWarning:n.sevInfo;return`<button type="button" class="diag-card sev-${s.severity}${r}" data-diag-index="${o}">
        <div class="diag-top">
          <span class="diag-badge">${o+1} \xB7 ${l}</span>
          <code class="diag-code">${Ce(s.code)}</code>
          <span class="diag-meta">${Ce(s.category)}${a?` \xB7 ${Ce(a)}`:""}</span>
        </div>
        <div class="diag-msg">${Ce(s.message)}</div>
        <div class="diag-fix">${n.fixPrefix} ${Ce(s.repairHint)}</div>
      </button>`}).join("")}function Xo(t,e,i){let n=ei[i],s=e.textContent??"";navigator.clipboard?.writeText(t).then(()=>{e.textContent=n.copied,setTimeout(()=>{e.textContent=s},1300)},()=>{e.textContent=n.copyUnavailable,setTimeout(()=>{e.textContent=s},1300)})}function Jo(t,e,i){let n=new Blob([e],{type:i}),s=URL.createObjectURL(n),o=document.createElement("a");o.href=s,o.download=t,document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(s),1e3)}function Qo(t){try{let e=new URL(window.location.href);e.searchParams.set("lang",t),window.history.replaceState(null,"",e.toString())}catch{}}function Zo(){let t=new URLSearchParams(window.location.search),e=t.get("lang"),i=e==="zh"||e==="zh-CN"?"zh":"en",n=t.get("example"),s=n&&Zt(n)||vn[0],o={exampleId:s.id,locale:i,themeOverride:"spec",viewport:"desktop",zoomMode:"fit-width",inputTab:"spec",previewTab:"preview",showOverlay:!0,selectedDiagIndex:null,yamlText:i==="zh"?s.zhYaml:s.yaml,rawSvgText:wn},r=M("example-select"),a=M("theme-select"),l=M("spec-editor"),c=M("raw-svg-editor"),u=()=>{let m=ei[o.locale];r.innerHTML=vn.map(v=>{let w=o.locale==="zh"?v.zhLabel:v.label;return`<option value="${Ce(v.id)}">${Ce(w)}</option>`}).join(""),r.value=o.exampleId,a.innerHTML=`<option value="spec">${Ce(m.themeFromSpec)}</option>`+_t.map(v=>{let w=o.locale==="zh"?ta[v]:Bi[v].label;return`<option value="${v}">${Ce(w)}</option>`}).join(""),a.value=o.themeOverride};l.value=o.yamlText,c.value=o.rawSvgText;let f="",h="",p=s.id,b=0,d,y=m=>{let v=M("toast-banner");M("toast-text").textContent=m,v.hidden=!1,d!==void 0&&window.clearTimeout(d),d=window.setTimeout(()=>{v.hidden=!0},6500)},T=()=>{let m=ei[o.locale];document.documentElement.lang=o.locale==="zh"?"zh-CN":"en",document.title=m.pageTitle,M("brand-kicker").textContent=m.brandKicker,M("brand-sub").textContent=m.brandSub,M("viewport-desktop").textContent=m.viewportDesktop,M("viewport-mobile").textContent=m.viewportMobile,M("input-tab-spec").textContent=m.inputTabSpec,M("input-tab-svg").textContent=m.inputTabSvg,M("btn-download-yaml").textContent=m.downloadYaml,M("reset-broken-svg").textContent=m.resetBrokenSvg,M("spec-editor-note").textContent=m.specEditorNote,M("raw-svg-note").textContent=m.rawSvgNote,M("raw-svg-repair-hint").textContent=m.rawSvgRepairHint,M("compare-repair-hint").textContent=m.compareRepairHint,M("btn-repair-svg").textContent=m.repairSvgBtn,M("btn-repair-svg-compare").textContent=m.repairSvgBtn,M("tab-preview").textContent=m.tabPreview,M("tab-compare").textContent=m.tabCompare,M("tab-mermaid").textContent=m.tabMermaid,M("tab-diagnostics").textContent=m.tabDiagnostics,M("zoom-fit-width").textContent=m.zoomFitWidth,M("zoom-fit-page").textContent=m.zoomFitPage,M("zoom-100").textContent=m.zoom100,M("toggle-overlay").textContent=m.toggleOverlay,M("btn-copy-svg").textContent=m.copySvg,M("btn-copy-mmd").textContent=m.copyMmd,M("btn-download-svg").textContent=m.exportSvg,M("compare-broken-title").textContent=m.compareBrokenTitle,M("compare-broken-badge").textContent=m.compareBrokenBadge,M("compare-clean-title").textContent=m.compareCleanTitle,M("compare-clean-badge").textContent=m.compareCleanBadge,u()},g=()=>{T();let m=ei[o.locale],v=Zt(o.exampleId),w=!!v?.zhYaml,S=M("locale-en"),k=M("locale-zh");k.disabled=!w,S.classList.toggle("active",o.locale==="en"),k.classList.toggle("active",o.locale==="zh"&&w),M("viewport-desktop").classList.toggle("active",o.viewport==="desktop"),M("viewport-mobile").classList.toggle("active",o.viewport==="mobile"),M("zoom-fit-width").classList.toggle("active",o.zoomMode==="fit-width"),M("zoom-fit-page").classList.toggle("active",o.zoomMode==="fit-page"),M("zoom-100").classList.toggle("active",o.zoomMode==="100"),M("input-tab-spec").classList.toggle("active",o.inputTab==="spec"),M("input-tab-svg").classList.toggle("active",o.inputTab==="raw-svg"),M("spec-editor-wrap").hidden=o.inputTab!=="spec",M("raw-svg-wrap").hidden=o.inputTab!=="raw-svg",M("tab-preview").classList.toggle("active",o.previewTab==="preview"),M("tab-compare").classList.toggle("active",o.previewTab==="compare"),M("tab-mermaid").classList.toggle("active",o.previewTab==="mermaid"),M("tab-diagnostics").classList.toggle("active",o.previewTab==="diagnostics");let $=M("toggle-overlay");$.classList.toggle("active",o.showOverlay),$.setAttribute("aria-pressed",String(o.showOverlay));let E=gs(o.yamlText),B=E.spec?[...E.diagnostics,...xn(E.spec,E.rawFlags)]:[...E.diagnostics],C=E.spec,_="",F="",O=null,Y="";if(C)if(o.themeOverride!=="spec"&&(C={...C,theme:o.themeOverride}),p=C.id,_=Ws(C,{mode:o.viewport}).svg,F=Cs(C),O=Ai(_,{viewport:o.viewport,strict:!0,spec:C,rawFlags:E.rawFlags}),v?.zhYaml&&C.id===v.id){let Z=o.locale==="zh"?v.yaml:v.zhYaml,ae=gs(Z);if(ae.spec){let be=Sn(C,ae.spec);Y=be.equal?m.parityOk(be.summary.layersLeft,be.summary.modulesLeft):m.parityDrift(be.diagnostics.length)}}else{let Z=C.layers.reduce((ae,be)=>ae+Ye(be).length,0);Y=m.customStructurePill(C.layers.length,Z)}M("viewport-desktop").textContent=C?.density==="poster"?m.viewportPoster:m.viewportDesktop,f=_,h=F,b=O?.summary.errors??B.filter(G=>G.severity==="error").length;let I=Ai(o.rawSvgText,{viewport:"all"}),N=B.map(G=>({code:G.code,severity:G.severity,category:"semantic",message:G.message,element:G.path,...G.actual!==void 0?{actual:G.actual}:{},...G.expected!==void 0?{expected:G.expected}:{},repairHint:G.repairHint})),P=o.inputTab==="raw-svg"?I:O,W=M("status-strip"),z=M("scale-ruler"),U=B.filter(G=>G.severity==="error").length,X=B.filter(G=>G.severity==="warning").length;if(o.previewTab==="compare"){let G=O?.metrics.minEffectiveMobilePx??0,Z=I.metrics.minEffectiveMobilePx??0;W.innerHTML=`
        <span class="pill pill-error">${Ce(m.compareBrokenPill(I.summary.errors,I.summary.warnings))}</span>
        <span class="pill pill-ok">${Ce(m.compareCleanPill(O?.summary.errors??0,O?.summary.warnings??0))}</span>
        ${Y?`<span class="pill pill-neutral">${Ce(Y)}</span>`:""}
      `,z.textContent=m.compareRuler(Z,o.viewport,G)}else if(o.inputTab==="raw-svg"){let G=I.ok?"pill-ok":"pill-error",Z=I.metrics.viewBox?`${I.metrics.viewBox.width}\xD7${I.metrics.viewBox.height}`:"?";W.innerHTML=`
        <span class="pill ${G}">${Ce(m.rawLintPill(I.summary.errors,I.summary.warnings))}</span>
        <span class="pill pill-neutral">${Ce(m.canvasLabel(Z))}</span>
      `,z.textContent=m.rawRuler(I.metrics.mobileScaleFactor??"-",I.metrics.minFontSizePx??"-",I.metrics.minEffectiveMobilePx??"-")}else if(O&&C){let G=O.ok&&U===0;W.innerHTML=`
        <span class="pill ${G?"pill-ok":"pill-error"}">${G?m.passLabel:m.needsFixLabel} \xB7 ${m.errorsLabel(O.summary.errors)}, ${m.warningsLabel(O.summary.warnings)}</span>
        <span class="pill pill-neutral">${Ce(m.dslSummary(U,X))}</span>
        ${Y?`<span class="pill pill-neutral">${Ce(Y)}</span>`:""}
      `;let Z=O.metrics.viewBox,ae=C.density==="poster"?1440:1080;z.textContent=o.viewport==="mobile"?m.mobileRuler(O.metrics.minEffectiveMobilePx):m.desktopRuler(Z?.width??ae,Z?.height??0,O.metrics.minEffectiveMobilePx)}else W.innerHTML=`<span class="pill pill-error">${Ce(m.parseErrPill(U))}</span>`,z.textContent=m.parseErrRuler;let H=M("pane-preview"),ue=M("pane-compare"),Se=M("pane-mermaid"),le=M("pane-diagnostics");H.hidden=o.previewTab!=="preview",ue.hidden=o.previewTab!=="compare",Se.hidden=o.previewTab!=="mermaid",le.hidden=o.previewTab!=="diagnostics";let ge=o.zoomMode==="fit-width"?"zoom-fit-width":o.zoomMode==="fit-page"?"zoom-fit-page":"zoom-100";if(o.previewTab==="preview"){let G=M("svg-stage"),Z=M("preview-overlay-hint");if(o.inputTab==="raw-svg"){G.className=`svg-stage ${ge} viewport-desktop`;let ae=o.showOverlay?vs(I.metrics.viewBox,I.diagnostics,o.selectedDiagIndex):{svg:"",hiddenMobileCount:0};G.innerHTML=Bn(o.rawSvgText,ae.svg,I.metrics.viewBox,!1),Z.hidden=ae.hiddenMobileCount===0,ae.hiddenMobileCount>0&&(Z.textContent=m.overlayMobileHint(ae.hiddenMobileCount))}else if(_){G.className=`svg-stage ${ge} viewport-${o.viewport}`;let ae=o.showOverlay&&O?vs(O.metrics.viewBox,O.diagnostics,o.selectedDiagIndex):{svg:"",hiddenMobileCount:0};G.innerHTML=Bn(_,ae.svg,O?.metrics.viewBox??null,o.viewport==="mobile"),Z.hidden=ae.hiddenMobileCount===0,ae.hiddenMobileCount>0&&(Z.textContent=m.overlayMobileHint(ae.hiddenMobileCount))}else G.className="svg-stage",G.innerHTML=`<div class="compile-error-box">${Rn(N,null,o.locale)}</div>`,Z.hidden=!0;M("inline-diag-drawer").innerHTML=Rn(o.inputTab==="raw-svg"?I.diagnostics:O?.diagnostics??N,o.selectedDiagIndex,o.locale)}else if(o.previewTab==="compare"){let G=o.showOverlay?vs(I.metrics.viewBox,I.diagnostics,o.selectedDiagIndex):{svg:"",hiddenMobileCount:0};M("compare-broken-canvas").innerHTML=Bn(o.rawSvgText,G.svg,I.metrics.viewBox,!1);let Z=M("compare-clean-canvas");Z.classList.toggle("is-mobile",o.viewport==="mobile"),Z.innerHTML=Bn(_,"",O?.metrics.viewBox??null,o.viewport==="mobile");let ae=M("compare-overlay-hint");ae.hidden=G.hiddenMobileCount===0,G.hiddenMobileCount>0&&(ae.textContent=m.overlayMobileHint(G.hiddenMobileCount)),M("compare-broken-diags").innerHTML=Rn(I.diagnostics,o.selectedDiagIndex,o.locale)}else if(o.previewTab==="mermaid")M("mermaid-code").textContent=F||m.mermaidPlaceholder;else if(o.previewTab==="diagnostics"){let G=P??{ok:!1,summary:{errors:U,warnings:X,info:0},diagnostics:N};M("diag-json").textContent=JSON.stringify(G,null,2),M("diag-full-list").innerHTML=Rn(G.diagnostics,o.selectedDiagIndex,o.locale)}document.querySelectorAll("[data-diag-index]").forEach(G=>{G.addEventListener("click",()=>{let Z=Number(G.dataset.diagIndex);o.selectedDiagIndex=o.selectedDiagIndex===Z?null:Z,g()})})};r.addEventListener("change",()=>{let m=Zt(r.value);m&&(o.exampleId=m.id,o.selectedDiagIndex=null,o.locale==="zh"&&m.zhYaml?o.yamlText=m.zhYaml:(o.locale="en",o.yamlText=m.yaml),l.value=o.yamlText,g())}),a.addEventListener("change",()=>{o.themeOverride=a.value,g()}),M("locale-en").addEventListener("click",()=>{let m=Zt(o.exampleId);m&&(o.locale="en",o.yamlText=m.yaml,l.value=o.yamlText,Qo("en"),g())}),M("locale-zh").addEventListener("click",()=>{let m=Zt(o.exampleId);m?.zhYaml&&(o.locale="zh",o.yamlText=m.zhYaml,l.value=o.yamlText,Qo("zh"),g())}),M("viewport-desktop").addEventListener("click",()=>{o.viewport="desktop",g()}),M("viewport-mobile").addEventListener("click",()=>{o.viewport="mobile",g()}),M("zoom-fit-width").addEventListener("click",()=>{o.zoomMode="fit-width",g()}),M("zoom-fit-page").addEventListener("click",()=>{o.zoomMode="fit-page",g()}),M("zoom-100").addEventListener("click",()=>{o.zoomMode="100",g()}),M("input-tab-spec").addEventListener("click",()=>{o.inputTab="spec",o.selectedDiagIndex=null,g()}),M("input-tab-svg").addEventListener("click",()=>{o.inputTab="raw-svg",o.selectedDiagIndex=null,g()}),M("tab-preview").addEventListener("click",()=>{o.previewTab="preview",g()}),M("tab-compare").addEventListener("click",()=>{o.previewTab="compare",g()}),M("tab-mermaid").addEventListener("click",()=>{o.previewTab="mermaid",g()}),M("tab-diagnostics").addEventListener("click",()=>{o.previewTab="diagnostics",g()}),M("toggle-overlay").addEventListener("click",()=>{o.showOverlay=!o.showOverlay,g()}),l.addEventListener("input",()=>{o.yamlText=l.value,o.selectedDiagIndex=null,g()}),c.addEventListener("input",()=>{o.rawSvgText=c.value,o.selectedDiagIndex=null,g()}),M("reset-broken-svg").addEventListener("click",()=>{o.rawSvgText=wn,c.value=wn,o.selectedDiagIndex=null,g()});let x=()=>{let m=Ko(o.rawSvgText,o.themeOverride!=="spec"?{theme:o.themeOverride}:{});o.yamlText=m.yaml,l.value=m.yaml,o.inputTab="spec",o.previewTab="preview",o.selectedDiagIndex=null,g();let v=ei[o.locale];y(v.repairToast(m.repairSummary.beforeErrors,b,m.repairSummary.rescued.length,m.repairSummary.flagged.length))};M("btn-repair-svg").addEventListener("click",x),M("btn-repair-svg-compare").addEventListener("click",x),M("toast-close").addEventListener("click",()=>{M("toast-banner").hidden=!0,d!==void 0&&window.clearTimeout(d)}),M("btn-copy-svg").addEventListener("click",m=>{f&&Xo(f,m.currentTarget,o.locale)}),M("btn-download-svg").addEventListener("click",()=>{if(!f)return;let m=o.viewport==="mobile"?".mobile.svg":".svg";Jo(`${p}${m}`,f,"image/svg+xml")}),M("btn-copy-mmd").addEventListener("click",m=>{h&&Xo(h,m.currentTarget,o.locale)}),M("btn-download-yaml").addEventListener("click",()=>{Jo(`${p}.house.yaml`,o.yamlText,"text/yaml")}),g()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Zo):Zo();})();
