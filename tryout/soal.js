// Tryout mengambil soal dari bank soal ketiga praktikum (muat ketiga soal.js itu lebih dulu).
// Indeks: jaringan saraf mulai 0, organ visus mulai 1000, kulit mulai 2000, supaya riwayat tetap cocok kalau bank soal bertambah.
const SOAL_TRYOUT=[];
const BAGIAN_TRYOUT=[['Jaringan saraf','saraf',SOAL_SARAF,0],['Organ visus dan palpebra','visus',SOAL_VISUS,1000],['Kulit dan aurikula','kulit',SOAL_KULIT,2000]];
// Dipanggil bank.js setelah bank soal siap.
const susunTryout=()=>{
SOAL_TRYOUT.length=0;SOAL_TRYOUT.paket=BAGIAN_TRYOUT.reduce((n,b)=>n+Math.min(10,b[2].length),0);
// Jawaban isian jaringan saraf dibuat harus utuh, sama seperti kuis lainnya.
const UTUH={'Sel Purkinje':['sel purkinje','neuron purkinje'],'Korpuskulum Meissner':['korpuskulum meissner','korpuskel meissner','badan meissner'],
'Korpuskulum Vater Pacini':['korpuskulum vater pacini','badan vater pacini','korpuskel vater pacini','korpuskulum pacini','korpuskel pacini','badan pacini'],
'Ganglion otonom (simpatis)':['ganglion otonom','ganglion simpatis','ganglion simpatikum','ganglion otonom simpatis','ganglion otonom simpatikum','ganglion autonom']};
for(const [,d,B,mulai] of BAGIAN_TRYOUT)B.forEach((q,i)=>SOAL_TRYOUT[mulai+i]={...q,i:/^https?:/.test(q.i)?q.i:`../${d}/${q.i}`,k:q.k&&(d==='saraf'&&UTUH[q.s]||q.k),q:q.q+(d==='saraf'&&q.k&&/^Korpuskulum/.test(q.s)?' Tulis nama lengkapnya.':'')});
};
