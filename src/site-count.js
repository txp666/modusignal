// Anonymous counters for the public Modusignal sites. No cookies or full referral URLs.
(() => {
  if (window.top !== window.self || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const host = location.hostname;
  if (!/^(?:(?:fluentqt|pagebridge|hart|serial)\.)?modusignal\.cn$/.test(host)) return;

  function track() {
    const ref = document.referrer && new URL(document.referrer).hostname;
    const from = ["baidu","bing","google","github","bilibili","zhihu","chatgpt"].find(name =>
      ref === name+".com" || ref.endsWith("."+name+".com"));
    let source = !ref ? "direct" : ref === host ? "internal" : from || "other";
    const now = Date.now();
    let entry = source !== "internal";
    try {
      const last = JSON.parse(sessionStorage.getItem("site-visit"));
      if (last?.expires > now && (!ref || ref === host)) {
        source = last.source;
        entry = false;
      } else entry = true;
      sessionStorage.setItem("site-visit",JSON.stringify({source,expires:now+1800000}));
    } catch {}
    function send(event,item) {
      const params = new URLSearchParams({event,item,source});
      fetch("https://hmi.modusignal.cn/_sites?" + params, {
        method:"POST", credentials:"omit", referrerPolicy:"origin", keepalive:true
      }).catch(()=>{});
    }
    const page = location.pathname.replace(/index\.html$/,"");
    const category = /^\/(docs|wiki)\/[a-z0-9-]+\/$/.test(page) ? page :
      page.startsWith("/api/") ? "/api/" : page === "/" ? "/" : "/other/";
    send(entry ? "entry" : "view",category);
    document.addEventListener("click", e => {
      const link = e.target.closest?.("a[href]");
      if (!link || !e.isTrusted) return;
      const url = new URL(link.href);
      if (!/\.(?:zip|dmg|deb|exe|msi|tar\.gz|appimage)$/i.test(url.pathname)) return;
      if (url.hostname==="github.com" && url.pathname.includes("/releases/download/")) send("github_click","installer");
      else if (url.hostname===host || url.hostname==="download.modusignal.cn" || url.hostname.endsWith(".myqcloud.com")) send("primary_click","installer");
    });
  }
  if (document.prerendering) document.addEventListener("prerenderingchange",track,{once:true});
  else track();
})();
