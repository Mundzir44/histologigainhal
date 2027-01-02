// Riwayat percobaan tiap kuis. Tersimpan hanya di browser pengguna (localStorage).
// Satu catatan: {id, t, total, n, salah}. n = jumlah soal yang dikerjakan, salah = indeks soal yang masih salah.
const Riwayat={
  baca(k){try{const a=JSON.parse(localStorage.getItem(k+'-riwayat'));return Array.isArray(a)?a:[]}catch(e){return[]}},
  tulis(k,a){try{localStorage.setItem(k+'-riwayat',JSON.stringify(a))}catch(e){}},
  // id percobaan yang sudah dihapus, supaya tidak tercatat lagi saat kuis dibuka
  buang(k){try{return JSON.parse(localStorage.getItem(k+'-buang'))||[]}catch(e){return[]}},
  hapus(k){try{localStorage.setItem(k+'-buang',JSON.stringify(this.buang(k).concat(this.baca(k).map(x=>x.id))))}catch(e){}this.tulis(k,[])},
  tombolHapus(el,kunci,selesai){el.addEventListener('click',e=>{const b=e.target.closest('[data-hapus]');if(!b)return;
    if(b.dataset.hapus==='1'){b.dataset.hapus='2';b.textContent='Yakin? Klik lagi untuk menghapus';return}this.hapus(kunci(b));selesai()})},
  catat(k,run,total,salah){
    if(this.buang(k).includes(run.id))return;
    const a=this.baca(k),i=a.findIndex(x=>x.id===run.id),r={id:run.id,t:i<0?Date.now():a[i].t,total,n:run.n,salah};
    i<0?a.push(r):a[i]=r;this.tulis(k,a)},
  // dir = folder foto, nama = nama kuis (dipakai di halaman Statistik)
  gambar(el,k,Q,dir='',nama=''){
    const a=this.baca(k),tgl=t=>new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    if(!a.length){el.innerHTML=`<p class="nama">${nama}</p><h2>Belum ada percobaan</h2><p>Jawab semua ${Q.paket||Q.length} soal sampai selesai, lalu hasilnya muncul di sini.</p>${dir?`<div class="row"><a class="tbl go" href="${dir}">Kerjakan kuis</a></div>`:''}`;return}
    const p=a[0].salah.length,z=a[a.length-1].salah.length,d=p-z,baik=Math.min(...a.map(x=>x.salah.length));
    const judul=a.length<2?`Percobaan 1: salah ${p} dari ${a[0].total} soal`:d>0?`Dari salah ${p} menjadi salah ${z}`:d<0?`Dari salah ${p} naik menjadi salah ${z}`:`Tetap salah ${z}`;
    const ket=a.length<2?(p?'Kerjakan lagi untuk melihat perubahannya.':'Semua benar pada percobaan pertama.'):`Percobaan 1 dibandingkan percobaan ${a.length}. Hasil terbaikmu: salah ${baik}.`;
    const max=Math.max(1,...a.map(x=>x.salah.length)),awal=Math.max(0,a.length-12);
    const hit={};a.forEach(x=>x.salah.forEach(i=>hit[i]=(hit[i]||0)+1));
    const sering=Object.entries(hit).filter(([i])=>Q[i]).sort((x,y)=>y[1]-x[1]||x[0]-y[0]).slice(0,6);
    el.innerHTML=`${nama?`<p class="nama">${nama}</p>`:''}<h2>${judul}</h2><p>${ket}</p><h3>Jumlah jawaban salah per percobaan</h3>
<ol class="bar">${a.slice(awal).map((x,i)=>`<li><div><b>Percobaan ${awal+i+1}</b><small>${tgl(x.t)}<br>${x.n<x.total?`Mengulang ${x.n} soal yang salah`:`Semua ${x.total} soal`}</small></div><div class="t"><i style="width:${x.salah.length/max*100}%"></i></div><span><b>${x.salah.length} salah</b><small>${x.total-x.salah.length}/${x.total} benar</small></span></li>`).join('')}</ol>
${awal?`<p><small>Menampilkan 12 percobaan terakhir dari ${a.length}.</small></p>`:''}
${sering.length?`<h3>Soal yang paling sering salah</h3><ul class="sering">${sering.map(([i,n])=>`<li><img src="${foto(dir,Q[i].i)}" alt="" loading="lazy"><div><b>${esc(Q[i].s)}</b><small>${esc(Q[i].q)}</small><small>Salah di ${n} dari ${a.length} percobaan</small></div></li>`).join('')}</ul>`:''}
<div class="row"><button type="button" data-hapus="1" data-kunci="${k}">Hapus riwayat</button></div>`}
};
