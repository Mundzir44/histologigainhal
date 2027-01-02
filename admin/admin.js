// Halaman admin: kelola bank soal. Satu baris data: {id, praktikum, urutan, aktif, isi}.
// isi sama dengan format soal.js: i foto, q pertanyaan, o pilihan atau k jawaban isian, s jawaban benar, e pembahasan, a panah, r rentang.
// Pembatasan hak akses yang sebenarnya ada di database (supabase/setup.sql), bukan di halaman ini.
{
const $=i=>document.getElementById(i),P=Object.keys(Bank.nama);
const bawaan=()=>P.flatMap(p=>Bank.isi[p].map(({id,...isi},i)=>({id,praktikum:p,urutan:i+1,aktif:true,isi})));
const dirFoto=(p,i)=>foto(`../${p}/`,i);
const diunggah=i=>/^(https?:|data:)/.test(i);

// ---------- Penyimpanan: Supabase, atau mode coba di memori kalau config.js masih kosong ----------
let sb,coba=[];
const cekGalat=({data,error})=>{if(error)throw error;return data};
const Daring={
  async daftar(){return cekGalat(await sb.from('soal').select('id,praktikum,urutan,aktif,isi').order('urutan').order('id'))},
  async simpan(d){const r=cekGalat(await sb.from('soal').upsert(d.map(x=>({...x,diubah:new Date().toISOString()}))).select('id'));if(r.length!==d.length)throw Error('Perubahan ditolak database.')},
  async hapus(id){if(!cekGalat(await sb.from('soal').delete().eq('id',id).select('id')).length)throw Error('Soal tidak terhapus.')},
  async unggah(b,p){const n=`${p}/${crypto.randomUUID()}.jpg`;cekGalat(await sb.storage.from('foto').upload(n,b,{contentType:'image/jpeg',cacheControl:'31536000'}));return sb.storage.from('foto').getPublicUrl(n).data.publicUrl},
  async buang(url){const n=url.split('/object/public/foto/')[1];if(n)await sb.storage.from('foto').remove([decodeURIComponent(n)])}
};
const Coba={
  async daftar(){return structuredClone(coba).sort((a,b)=>a.urutan-b.urutan)},
  async simpan(d){for(const x of d){const i=coba.findIndex(y=>y.id===x.id);i<0?coba.push(x):coba[i]=x}},
  async hapus(id){coba=coba.filter(x=>x.id!==id)},
  unggah:b=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)}),
  async buang(){}
};
let Simpanan=Coba;

// ---------- Daftar soal ----------
let data=[],tab='saraf',e=null,kotor=false;
const pesan=(el,t='',k='')=>{$(el).textContent=t;$(el).className='pesan '+k};
const galat=x=>/fetch|network/i.test(x?.message)?'Tidak bisa terhubung ke database. Periksa internetmu, lalu cek di dashboard Supabase apakah project sedang dijeda.':/JWT|session/i.test(x?.message)?'Sesi masuk sudah habis. Muat ulang halaman lalu masuk lagi.':/row-level|permission/i.test(x?.message)?'Akun ini tidak punya izin admin.':'Gagal: '+(x?.message||'penyebab tidak diketahui');
const tampil=n=>{for(const x of ['masuk','kelola','edit'])$(x).hidden=x!==n;scrollTo(0,0)};
const milik=p=>data.filter(x=>x.praktikum===p);
async function muat(){data=await Simpanan.daftar();gambar()}
function gambar(){
  $('tab').innerHTML=P.map(p=>`<button data-p="${p}" aria-pressed="${p===tab}">${Bank.nama[p]} (${milik(p).length})</button>`).join('');
  const kosong=!data.length;$('impor').hidden=!kosong;$('alat').hidden=kosong;
  $('ti').textContent=`Pindahkan ${bawaan().length} soal yang sudah ada di web ke database supaya bisa diedit di sini. Fotonya tetap memakai file yang sekarang.`;
  const c=$('cari').value.trim().toLowerCase(),L=milik(tab).map((x,i)=>[x,i]).filter(([x])=>!c||[x.isi.q,x.isi.s,x.isi.e].join(' ').toLowerCase().includes(c));
  $('daftar').innerHTML=L.map(([x,i])=>`<li><img src="${dirFoto(x.praktikum,x.isi.i)}" alt="" loading="lazy"><div><b>${i+1}. ${esc(x.isi.q)}</b><small>Jawaban: ${esc(x.isi.s)}</small><small>${x.isi.o?'Pilihan ganda':'Isian singkat'}${x.aktif?'':', <span class="draf">disembunyikan</span>'}</small></div><div class="baris"><button data-edit="${esc(x.id)}" aria-label="Edit soal ${i+1}">Edit</button><button data-hapus="${esc(x.id)}" aria-label="Hapus soal ${i+1}">Hapus</button></div></li>`).join('')
    ||(kosong?'':`<li style="display:block">${c?'Tidak ada soal yang cocok.':'Belum ada soal di praktikum ini.'}</li>`);
}
$('tab').onclick=ev=>{const b=ev.target.closest('[data-p]');if(b){tab=b.dataset.p;$('cari').value='';pesan('pk');gambar()}};
$('cari').oninput=()=>{pesan('pk');gambar()};
$('tambah').onclick=()=>buka(null);
$('bi').onclick=async()=>{const b=$('bi');b.disabled=true;pesan('pk','Memindahkan soal...');try{const d=bawaan();await Simpanan.simpan(d);await muat();pesan('pk',`${d.length} soal sudah dipindahkan.`,'r')}catch(x){pesan('pk',galat(x),'w')}b.disabled=false};
// Foto unggahan dihapus dari penyimpanan kalau sudah tidak dipakai soal mana pun.
const rapikan=async i=>{if(diunggah(i)&&!data.some(x=>x.isi.i===i))try{await Simpanan.buang(i)}catch(x){console.warn(x)}};
$('daftar').onclick=async ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.edit)return buka(data.find(x=>x.id===b.dataset.edit));
  if(!b.dataset.yakin){b.dataset.yakin=1;b.textContent='Yakin hapus?';setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.yakin;b.textContent='Hapus'}},5000);return}
  b.disabled=true;const x=data.find(y=>y.id===b.dataset.hapus);
  try{await Simpanan.hapus(x.id);await muat();await rapikan(x.isi.i);pesan('pk','Soal sudah dihapus.','r')}catch(z){b.disabled=false;pesan('pk',galat(z),'w')}
};

// ---------- Panah ----------
const svg=(h,p)=>`<svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><polygon points="${p}" fill="#ffe500" stroke="#120a1b" stroke-width=".6" stroke-linejoin="round"/></svg>`;
const titik=(x,y,t,T)=>T.map(([d,s])=>`${x+d*Math.cos(t)-s*Math.sin(t)},${y+d*Math.sin(t)+s*Math.cos(t)}`).join(' ');
const panah=(a,h)=>svg(h,titik(a[0],a[1]*h/100,a.length>3?Math.atan2((a[3]-a[1])*h/100,a[2]-a[0]):a[2]*Math.PI/180,[[0,0],[5,-2.7],[4.4,-.9],[17,-.9],[17,.9],[4.4,.9],[5,2.7]]));
const rentang=(a,h)=>{const u=a[2]-a[0],v=(a[3]-a[1])*h/100,L=Math.hypot(u,v),z=Math.min(4,L*.36),b=z-.5;return svg(h,titik(a[0],a[1]*h/100,Math.atan2(v,u),[[0,0],[z,-2.4],[b,-.8],[L-b,-.8],[L-z,-2.4],[L,0],[L-z,2.4],[L-b,.8],[b,.8],[z,2.4]]))};
const tanda=()=>document.querySelector('[name=tanda]:checked').value,jenis=()=>document.querySelector('[name=jenis]:checked').value;
const pilih=(n,v)=>document.querySelector(`[name=${n}][value="${v}"]`).checked=true;
function lukis(){
  $('pic').querySelector('svg')?.remove();const im=$('pic').querySelector('img'),t=tanda(),m=e.tanda[t];
  $('pic').classList.toggle('tandai',!!t&&!!im);
  $('kt').textContent=!t?'':t==='a'?'Tekan struktur yang dimaksud, lalu geser ke arah datangnya panah. Ulangi untuk memindahkan.':'Tekan satu tepi lapisan, lalu geser sampai tepi seberangnya. Ulangi untuk memindahkan.';
  if(im?.naturalWidth&&m)im.insertAdjacentHTML('afterend',(t==='a'?panah:rentang)(m,100*im.naturalHeight/im.naturalWidth));
}
function pasang(src){$('pic').innerHTML=src?`<img src="${src}" alt="Foto preparat untuk soal ini" draggable="false">`:'<p>Belum ada foto. Unggah foto baru atau pakai foto yang ada.</p>';const im=$('pic').querySelector('img');if(im){im.onload=lukis;im.onerror=()=>$('pic').innerHTML='<p>Foto tidak bisa dimuat. Pilih foto lain.</p>'}lukis()}
let awal=null;
const posisi=ev=>{const r=$('pic').querySelector('img').getBoundingClientRect(),j=(v,m)=>Math.round(Math.max(0,Math.min(100,v/m*100))*10)/10;return[j(ev.clientX-r.left,r.width),j(ev.clientY-r.top,r.height)]};
$('pic').onpointerdown=ev=>{if(!tanda()||!$('pic').querySelector('img'))return;ev.preventDefault();$('pic').setPointerCapture(ev.pointerId);awal=posisi(ev)};
$('pic').onpointermove=ev=>{if(!awal)return;const z=posisi(ev);if(Math.hypot(z[0]-awal[0],z[1]-awal[1])<2)return;e.tanda[tanda()]=[...awal,...z];kotor=true;lukis()};
// Ketuk tanpa menggeser: panah datang dari kanan atas.
$('pic').onpointerup=ev=>{if(!awal)return;const z=posisi(ev);if(tanda()==='a'&&Math.hypot(z[0]-awal[0],z[1]-awal[1])<2){e.tanda.a=[...awal,-45];kotor=true;lukis()}awal=null};
$('pic').onpointercancel=()=>awal=null;
document.querySelectorAll('[name=tanda]').forEach(x=>x.onchange=lukis);

// ---------- Form soal ----------
const jenisnya=()=>{$('po').hidden=jenis()!=='o';$('pi').hidden=jenis()!=='k'};
document.querySelectorAll('[name=jenis]').forEach(x=>x.onchange=jenisnya);
$('opsi').innerHTML=[0,1,2,3].map(i=>`<div class="pil"><input type="radio" name="benar" value="${i}" aria-label="Pilihan ${'ABCD'[i]} benar"><b aria-hidden="true">${'ABCD'[i]}</b><input type="text" id="o${i}" maxlength="160" aria-label="Pilihan ${'ABCD'[i]}"></div>`).join('');
function buka(x){
  const q=x?.isi||{},L=milik(tab);
  e={x,foto:q.i||'',blob:null,tanda:{a:q.a,r:q.r}};
  $('je').textContent=`${x?'Edit':'Tambah'} soal: ${Bank.nama[tab]}`;
  pilih('tanda',q.a?'a':q.r?'r':'');pilih('jenis',q.k?'k':'o');jenisnya();
  $('fq').value=q.q||'';$('fe').value=q.e||'';$('fs').value=q.k?q.s:'';$('fk').value=(q.k||[]).filter(k=>k.toLowerCase()!==q.s.toLowerCase()).join('\n');
  for(let i=0;i<4;i++)$('o'+i).value=q.o?.[i]||'';
  document.querySelectorAll('[name=benar]').forEach((r,i)=>r.checked=!!q.o&&q.o[i]===q.s);
  $('fn').value=x?L.indexOf(x)+1:L.length+1;$('fn').max=x?L.length:L.length+1;$('fa').checked=x?x.aktif:true;
  $('file').value='';$('galeri').hidden=true;$('bg').setAttribute('aria-expanded',false);pesan('pe');
  pasang(e.foto&&dirFoto(tab,e.foto));tampil('edit');kotor=false;
}
$('edit').addEventListener('input',()=>{kotor=true;pesan('pe')});
$('bg').onclick=()=>{const g=$('galeri'),F=[...new Set([...milik(tab).map(x=>x.isi.i),...Bank.isi[tab].map(q=>q.i)])];g.hidden=!g.hidden;$('bg').setAttribute('aria-expanded',!g.hidden);
  g.innerHTML=F.map((f,i)=>`<button type="button" data-f="${esc(f)}" aria-pressed="${f===e.foto}" aria-label="Foto ${i+1}"><img src="${dirFoto(tab,f)}" alt="" loading="lazy"></button>`).join('')};
const gantiFoto=()=>{e.tanda={};pilih('tanda','');kotor=true;pesan('pe')};
$('galeri').onclick=ev=>{const b=ev.target.closest('[data-f]');if(!b)return;e.foto=b.dataset.f;e.blob=null;gantiFoto();$('galeri').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));pasang(dirFoto(tab,e.foto))};
// Foto diperkecil ke lebar maksimal 1600 piksel supaya hemat kuota dan cepat dibuka.
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;
  try{const b=await createImageBitmap(f),s=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));gantiFoto();e.blob=blob;e.foto='';pasang(c.toDataURL('image/jpeg',.86))}
  catch(x){pesan('pe','Foto tidak bisa dibaca. Pakai file JPG, PNG, atau WebP.','w')}$('file').value=''};
function susun(){
  const q=$('fq').value.trim(),t=tanda(),isi={};
  if(!e.foto&&!e.blob)throw'Pilih foto preparatnya dulu.';
  if(t&&!e.tanda[t])throw'Tanda belum digambar. Tekan dan geser di foto, atau pilih Tanpa tanda.';
  if(!q)throw'Tulis pertanyaannya dulu.';
  Object.assign(isi,{i:e.foto,q,e:$('fe').value.trim()});
  if(t)isi[t]=e.tanda[t];
  if(jenis()==='o'){
    const b=document.querySelector('[name=benar]:checked'),s=b&&$('o'+b.value).value.trim(),o=[0,1,2,3].map(i=>$('o'+i).value.trim()).filter(Boolean);
    if(o.length<2)throw'Isi minimal dua pilihan jawaban.';
    if(new Set(o.map(x=>x.toLowerCase())).size<o.length)throw'Ada pilihan jawaban yang sama.';
    if(!s)throw'Tandai pilihan yang benar.';
    Object.assign(isi,{o,s});
  }else{
    const s=$('fs').value.trim();if(!s)throw'Tulis jawaban yang benar.';
    if(!/[a-z]/i.test(s))throw'Jawaban isian harus berisi huruf. Untuk jawaban angka, pakai pilihan ganda.';
    const k=new Map([s,...$('fk').value.split('\n')].map(x=>x.trim()).filter(Boolean).map(x=>[x.toLowerCase(),x.toLowerCase()]));
    Object.assign(isi,{k:[...k.keys()],s});if(e.x?.isi.no)isi.no=e.x.isi.no;
  }
  return isi;
}
// Nomor urut disimpan sebagai angka di antara dua tetangganya, jadi soal lain tidak perlu diubah.
function urutan(){const L=milik(tab),n=Math.max(1,Math.min(+$('fn').value||L.length+1,L.length+1));if(e.x&&L.indexOf(e.x)===n-1)return e.x.urutan;
  const M=L.filter(x=>x!==e.x),a=M[n-2]?.urutan,b=M[n-1]?.urutan;return a===undefined?(b===undefined?1:b-1):b===undefined?a+1:(a+b)/2}
$('edit').querySelector('form').onsubmit=async ev=>{ev.preventDefault();let isi;try{isi=susun()}catch(x){return pesan('pe',typeof x==='string'?x:galat(x),'w')}
  const b=$('simpan'),lama=e.x?.isi.i;b.disabled=true;b.textContent='Menyimpan...';
  try{if(e.blob){isi.i=e.foto=await Simpanan.unggah(e.blob,tab);e.blob=null}
    await Simpanan.simpan([{id:e.x?.id||crypto.randomUUID(),praktikum:tab,urutan:urutan(),aktif:$('fa').checked,isi}]);
    kotor=false;await muat();if(lama&&lama!==isi.i)await rapikan(lama);tampil('kelola');pesan('pk','Soal sudah disimpan.','r')}
  catch(x){pesan('pe',galat(x),'w')}b.disabled=false;b.textContent='Simpan soal'};
$('batal').onclick=()=>{if(!kotor||confirm('Perubahan belum disimpan. Tetap keluar?')){kotor=false;tampil('kelola');pesan('pk')}};
addEventListener('beforeunload',ev=>{if(kotor)ev.preventDefault()});

// ---------- Masuk ----------
async function masuk(){
  const {data:ya,error}=await sb.rpc('adalah_admin');
  if(error)throw error;
  if(!ya){await sb.auth.signOut();throw Error('Akun ini belum terdaftar sebagai admin. Lihat langkah 3 di README.')}
  $('keluar').hidden=false;await muat();tampil('kelola');
}
const galatMasuk=x=>/invalid login/i.test(x?.message)?'Email atau kata sandi salah.':/belum terdaftar/.test(x?.message)?x.message:galat(x);
$('masuk').onsubmit=async ev=>{ev.preventDefault();const b=$('masuk').querySelector('button');b.disabled=true;pesan('pm');
  try{cekGalat(await sb.auth.signInWithPassword({email:$('email').value.trim(),password:$('sandi').value}));await masuk()}catch(x){pesan('pm',galatMasuk(x),'w')}$('sandi').value='';b.disabled=false};
$('keluar').onclick=async()=>{if(kotor&&!confirm('Perubahan belum disimpan. Tetap keluar?'))return;kotor=false;await sb.auth.signOut();location.reload()};

Bank.siap.then(async()=>{
  const info=t=>{$('info').textContent=t;$('info').hidden=false};
  if(KONFIG.kunci&&Bank.rahasia(KONFIG.kunci))return info('config.js berisi kunci rahasia. Hapus kunci itu sekarang, buat kunci rahasia baru di Supabase, lalu pakai publishable key.');
  if(!Bank.aktif()){coba=bawaan();info('Mode coba: database belum disambungkan. Silakan coba semua tombolnya, tetapi perubahan hilang saat halaman ditutup dan tidak terlihat oleh pengguna.');await muat();return tampil('kelola')}
  Simpanan=Daring;sb=supabase.createClient(KONFIG.url.replace(/\/+$/,''),KONFIG.kunci);
  const {data:{session}}=await sb.auth.getSession();
  if(session)try{return await masuk()}catch(x){pesan('pm',galatMasuk(x),'w')}
  tampil('masuk');
});
}
