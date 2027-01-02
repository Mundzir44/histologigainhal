// Mengambil bank soal dari Supabase. Urutan cadangan kalau gagal: salinan terakhir di browser, lalu soal bawaan (soal.js).
// Muat setelah config.js dan soal.js, lalu jalankan kuis di dalam Bank.siap.then(...).
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
// i: nama foto bawaan (tanpa .jpg) atau alamat https foto yang diunggah admin
const foto=(dir,i)=>/^(https?:\/\/|data:image\/)/.test(i)?esc(i):dir+i+'.jpg';
const Bank={
  nama:{saraf:'Jaringan saraf',visus:'Organ visus dan palpebra',kulit:'Kulit dan aurikula'},
  isi:{},
  // Kunci rahasia tidak boleh dipakai di halaman publik.
  rahasia(k){if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch(e){return false}},
  aktif(){return !!(KONFIG.url&&KONFIG.kunci)&&!this.rahasia(KONFIG.kunci)},
  baca(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
  tulis(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
  async ambil(){
    if(!this.aktif())return null;
    try{
      const r=await fetch(KONFIG.url.replace(/\/+$/,'')+'/rest/v1/soal?select=id,praktikum,isi&aktif=eq.true&order=urutan,id',{headers:{apikey:KONFIG.kunci},signal:AbortSignal.timeout(6000)});
      if(!r.ok)throw r.status;
      const d=(await r.json()).filter(x=>x.isi?.q&&x.isi.s&&x.isi.i&&(x.isi.o||x.isi.k));
      if(d.length)this.tulis('histo-bank',d);
      return d;
    }catch(e){console.warn('Bank soal tidak terjangkau, memakai cadangan.',e);return this.baca('histo-bank')}
  },
  // Riwayat di browser memakai nomor posisi soal. Kalau admin menambah atau menghapus soal, posisinya digeser di sini.
  sesuaikan(p,mulai){
    const Q=this.isi[p],k='histo-urutan-'+p,lama=this.baca(k)||this.bawaan[p],baru=Q.map(q=>q.id);
    if(JSON.stringify(lama)===JSON.stringify(baru))return;
    const ke=i=>baru.indexOf(lama[i]);
    const riwayat=(key,f)=>{const a=this.baca(key+'-riwayat');if(Array.isArray(a)){a.forEach(x=>x.salah=x.salah.map(f));this.tulis(key+'-riwayat',a)}};
    const pindah=(o,f)=>Object.fromEntries(Object.entries(o||{}).map(([i,v])=>[f(+i),v]).filter(([i])=>i>=0));
    // Soal yang sudah dihapus diberi nomor negatif: tetap terhitung di skor lama, tetapi tidak ditampilkan.
    const geser=(awal)=>i=>i<awal||i>=awal+1000?i:ke(i-awal)<0?-i-1:awal+ke(i-awal);
    const key=`kuis-histo-${p}-1`,f=geser(0),S=this.baca(key);
    riwayat(key,f);
    if(S?.end)this.tulis(key,null);
    else if(S){
      const kini=S.P?S.P[S.n]:S.n,penuh=S.run?.n===lama.length;
      S.A=pindah(S.A,f);S.D=pindah(S.D,f);
      if(S.P){const P=S.P.map(f).filter(i=>i>=0);S.P=P.concat(baru.map((_,i)=>i).filter(i=>!P.includes(i)))}
      const n=f(kini);S.n=n<0?0:S.P?S.P.indexOf(n):n;
      if(penuh)S.run.n=baru.length;
      this.tulis(key,S);
    }
    const kt='kuis-histo-tryout-1',g=geser(mulai),T=this.baca(kt);
    riwayat(kt,g);
    if(T?.P){const P=T.P.map(g);if(P.some(i=>i<0))this.tulis(kt,null);else this.tulis(kt,{...T,P,T:pindah(T.T,g),A:pindah(T.A,g)})}
    this.tulis(k,baru);
  },
  async mulai(){
    if(typeof SOAL_SARAF!=='undefined')this.isi.saraf=SOAL_SARAF;
    if(typeof SOAL_VISUS!=='undefined')this.isi.visus=SOAL_VISUS;
    if(typeof SOAL_KULIT!=='undefined')this.isi.kulit=SOAL_KULIT;
    this.bawaan={};
    for(const p in this.isi)this.bawaan[p]=this.isi[p].map((q,i)=>q.id=`${p}-${i}`);
    if(this.mentah)return;
    const d=await this.ambil()||[];
    for(const p in this.isi){
      const r=d.filter(x=>x.praktikum===p);
      if(r.length)this.isi[p].splice(0,Infinity,...r.map(x=>({...x.isi,id:x.id})));
      try{this.sesuaikan(p,{saraf:0,visus:1000,kulit:2000}[p])}catch(e){console.warn(e)}
    }
    if(typeof susunTryout==='function')susunTryout();
  }
};
// Halaman admin memakai <script data-mentah src="bank.js"> supaya soal bawaan tidak diganti.
Bank.mentah='mentah' in document.currentScript.dataset;
Bank.siap=Bank.mulai();
