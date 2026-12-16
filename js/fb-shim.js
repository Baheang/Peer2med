/* Stand-in for the claude.ai storage API (window.claude.use) when the app runs on its own website.
   Progress, reports and user-added events sync through Firestore under families/<family code>/data,
   one document per path, stored as a JSON string. The portfolio calendar ships as data/events.json. */
(function(){
  if (window.claude || /(^|\.)claude\.(ai|com)$|claudeusercontent/.test(location.hostname)) return;
  var FAM_KEY = 'peer-med-fam';
  var PFX = String(window.FB_CODE_PREFIX || 'PHUM').toUpperCase();
  var CODE_RE = new RegExp('^' + PFX + '-[A-Z0-9]{5}-[A-Z0-9]{5}$');
  var code = ''; try { code = (localStorage.getItem(FAM_KEY) || '').toUpperCase(); } catch (e) {}
  if (!CODE_RE.test(code)) code = ''; // a code from another Firebase project cannot sync here
  var hasFB = !!window.FB_CONFIG;
  window.FBSHIM = {
    code: code, on: hasFB, prefix: PFX,
    setCode: function(c){ c = String(c || '').toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (!CODE_RE.test(c)) return false; try { localStorage.setItem(FAM_KEY, c); } catch (e) { return false; } location.reload(); return true; },
    clear: function(){ try { localStorage.removeItem(FAM_KEY); } catch (e) {} location.reload(); },
    newCode: function(){ var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = PFX + '-'; var r = new Uint32Array(10); crypto.getRandomValues(r); for (var i = 0; i < 10; i++) { if (i === 5) s += '-'; s += A[r[i] % A.length]; } return s; }
  };
  var FB_VER = '10.14.1';
  function loadJS(src){ return new Promise(function(ok, no){ var el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = function(){ no(new Error('load ' + src)); }; document.head.appendChild(el); }); }
  var ready = null;
  function init(){
    if (!code || !hasFB) return Promise.reject(new Error('no family code'));
    if (ready) return ready;
    ready = (async function(){
      var u = function(n){ return 'https://cdn.jsdelivr.net/npm/firebase@' + FB_VER + '/firebase-' + n + '-compat.js'; };
      if (!window.firebase) await loadJS(u('app'));
      if (!firebase.auth) await loadJS(u('auth'));
      if (!firebase.firestore) await loadJS(u('firestore'));
      if (!firebase.apps.length){ firebase.initializeApp(window.FB_CONFIG); firebase.firestore().settings({ ignoreUndefinedProperties: true, experimentalForceLongPolling: true, experimentalAutoDetectLongPolling: false, merge: true }); }
      if (!firebase.auth().currentUser) await firebase.auth().signInAnonymously();
      return firebase.firestore().collection('families/' + code + '/data');
    })();
    ready.catch(function(e){ console.error('firebase', e && (e.code || e.message)); });
    return ready;
  }
  var enc = function(p){ return String(p).replace(/\//g, '__'); };
  var parse = function(ds){ try { return JSON.parse(ds.data().j); } catch (e) { return {}; } };
  var staticEv = null;
  function loadStatic(){ return staticEv || (staticEv = fetch('data/events.json', {cache: 'no-cache'}).then(function(r){ return r.json(); }).catch(function(){ return {events: [], meta: null}; })); }
  var rid = function(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };

  function fdoc(path){
    return {
      onSnapshot: function(cb, err){
        var un = null, dead = false;
        init().then(function(col){ if (dead) return; un = col.doc(enc(path)).onSnapshot(function(ds){
          cb({ exists: ds.exists, data: function(){ return ds.exists ? parse(ds) : undefined; }, metadata: { hasPendingWrites: ds.metadata.hasPendingWrites, fromCache: ds.metadata.fromCache } });
        }, function(e){ err && err(e); }); }).catch(function(e){ err && err(e); });
        return function(){ dead = true; un && un(); };
      },
      get: function(){ return init().then(function(col){ return col.doc(enc(path)).get(); }).then(function(ds){ return { exists: ds.exists, data: function(){ return ds.exists ? parse(ds) : undefined; } }; }); },
      set: function(o){ return init().then(function(col){ return col.doc(enc(path)).set({ j: JSON.stringify(o), at: Date.now() }); }); },
      delete: function(){ return init().then(function(col){ return col.doc(enc(path)).delete(); }); }
    };
  }
  // listen to the whole family collection once, fan out by prefix
  var subs = [], live = null, liveDocs = [];
  function listenAll(){
    if (live) return; live = true;
    init().then(function(col){ col.onSnapshot(function(qs){ liveDocs = qs.docs.map(function(d){ return { id: d.id, v: parse(d) }; }); subs.forEach(function(f){ f(); }); }, function(){}); }).catch(function(){});
  }
  function fcol(name){
    var pre = name + '__';
    return {
      onSnapshot: function(cb, err){
        var emit = function(){
          var st = name === 'events' ? (staticEv && staticEv._list) || [] : [];
          var map = {}; st.forEach(function(e){ map[e.id] = e; });
          liveDocs.forEach(function(d){ if (d.id.indexOf(pre) === 0){ var id = d.id.slice(pre.length); map[id] = Object.assign({ id: id }, d.v); } });
          var docs = Object.keys(map).map(function(k){ var x = map[k]; return { id: k, data: function(){ var o = Object.assign({}, x); delete o.id; return o; } }; });
          cb({ docs: docs, size: docs.length, metadata: { fromCache: false } });
        };
        subs.push(emit);
        (name === 'events' ? loadStatic().then(function(j){ staticEv._list = j.events || []; }) : Promise.resolve()).then(emit);
        if (code && hasFB) listenAll();
        return function(){ subs = subs.filter(function(f){ return f !== emit; }); };
      },
      doc: function(id){ return fdoc(name + '/' + (id || rid())); }
    };
  }
  var db = {
    doc: function(path){
      if (path === 'meta/sync') return { onSnapshot: function(cb){ loadStatic().then(function(j){ cb({ exists: !!j.meta, data: function(){ return j.meta; } }); }); return function(){}; } };
      if (/^data\/users\/[^/]+\/progress$/.test(path)) return fdoc('progress');
      return fdoc(path);
    },
    collection: fcol
  };
  window.claude = {
    use: function(name){
      if (name === 'db') return Promise.resolve(db);
      if (name === 'user') return Promise.resolve(code && hasFB ? { id: function(){ return Promise.resolve('family'); }, can: function(){ return Promise.resolve(false); } } : null);
      return Promise.resolve(null); // tts, assets: not available outside claude.ai
    },
    standalone: true
  };
})();
