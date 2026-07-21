// === VARIABEL ===
var st='menu', skor=0, nyawa=3, lv=1, l2o=false, tBenar=0, jSoal=0;
var musikVol=70, suaraVol=80, waktuSoal=15;
var soalArr=[], cBlk=null, cQ=null, sudahJw=false;
var noSoal=0, timer, sisaWaktu, dijeda=false;

// === AUDIO BARU (Membaca file MP3) ===
function snd(t){
    var audio;
    if(t=='benar') audio = document.getElementById('audBenar');
    else if(t=='salah') audio = document.getElementById('audSalah');
    else if(t=='klik') audio = document.getElementById('audKlik');
    else if(t=='kalah') audio = document.getElementById('audKalah');
    else if(t=='menang') audio = document.getElementById('audMenang');
    
    if(audio){
        audio.currentTime = 0; // Mundurkan audio ke detik 0 supaya bisa diputar ulang cepat
        audio.volume = suaraVol / 100; // Sesuaikan dengan pengaturan volume
        audio.play();
    }
}

function mStart(){
    var musik = document.getElementById('audMusik');
    musik.volume = musikVol / 100;
    musik.play();
}

function mStop(){
    var musik = document.getElementById('audMusik');
    musik.pause();
    musik.currentTime = 0;
}

// === SOAL ===
function acak(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=b[i];b[i]=b[j];b[j]=t;}return b;}
function buatSoal(tp){
var a,b,h,tx,kt;
if(tp==1){if(Math.random()>0.5){a=~~(Math.random()*20)+1;b=~~(Math.random()*20)+1;h=a+b;tx=a+' + '+b+' = ?';kt='Penjumlahan';}else{a=~~(Math.random()*20)+1;b=~~(Math.random()*a)+1;h=a-b;tx=a+' - '+b+' = ?';kt='Pengurangan';}}
else{if(Math.random()>0.5){a=~~(Math.random()*9)+2;b=~~(Math.random()*9)+2;h=a*b;tx=a+' x '+b+' = ?';kt='Perkalian';}else{b=~~(Math.random()*9)+2;h=~~(Math.random()*9)+1;a=b*h;tx=a+' : '+b+' = ?';kt='Pembagian';}}
var op=[h];while(op.length<4){var f=h+~~(Math.random()*10)-5;if(f!=h&&f>=0&&op.indexOf(f)==-1)op.push(f);}
return{tx:tx,jaw:h,ops:acak(op),kt:kt};
}

// === NAVIGASI ===
function pindah(id){
snd('klik');
var h=document.querySelectorAll('.halaman');
for(var i=0;i<h.length;i++) h[i].classList.remove('aktif');
document.getElementById(id).classList.add('aktif');
if(id=='kuis') mStart(); else mStop();
}

function goPage(id){
snd('klik');
var ovs=document.querySelectorAll('.overlay');
for(var i=0;i<ovs.length;i++) ovs[i].classList.remove('show');
if(id) document.getElementById(id).classList.add('show');
}

// === GAME LOGIC ===
function mulai(n){
if(n==2&&!l2o) return;
snd('klik');
lv=n; skor=0; nyawa=3; noSoal=0; tBenar=0; sudahJw=false;
if(n==1) soalArr = generateSoal(1); else soalArr = generateSoal(2);
tampilSoal();
pindah('kuis');
}

function generateSoal(tp){ var arr=[]; for(var i=0;i<10;i++) arr.push(buatSoal(tp)); return arr; }

function tampilSoal(){
if(noSoal>=soalArr.length){ tampilHasil(); return; }
sudahJw=true;
var q=soalArr[noSoal];
var hati=''; for(var i=0;i<nyawa;i++) hati+='❤️';
document.getElementById('nyawa').textContent=hati;
document.getElementById('skor').textContent=skor;
document.getElementById('nosoal').textContent=(noSoal+1)+'/10';
document.getElementById('soallabel').textContent='Soal '+(noSoal+1)+' dari 10';
document.getElementById('soalisi').textContent=q.tx;
document.getElementById('soalket').textContent=q.kt;
var btn=document.querySelectorAll('.ops-btn');
for(var i=0;i<btn.length;i++){
    btn[i].textContent=q.ops[i];
    btn[i].className='ops-btn';
    btn[i].disabled=false;
}
mulaiTimer();
}

function mulaiTimer(){
sisaWaktu=parseInt(waktuSoal);
updateTimer();
jalankanTimer();
}

function jalankanTimer(){
clearInterval(timer);
timer=setInterval(function(){
    sisaWaktu-=0.1;
    if(sisaWaktu<=3&&sisaWaktu>0) snd('klik'); // Ganti suara tik-tik jadi suara klik sementara
    if(sisaWaktu<=0){sisaWaktu=0;clearInterval(timer);waktuHabis();}
    updateTimer();
},100);
}

function updateTimer(){
var bar=document.getElementById('timerbar');
var pct=(sisaWaktu/parseInt(waktuSoal))*100;
bar.style.width=pct+'%';
bar.className='timer-fill';
if(pct<=20) bar.classList.add('danger');
else if(pct<=40) bar.classList.add('warn');
}

function waktuHabis(){
if(!sudahJw) return;
sudahJw=false;
nyawa--; snd('salah');
var btn=document.querySelectorAll('.ops-btn');
var q=soalArr[noSoal];
for(var i=0;i<btn.length;i++){
    btn[i].disabled=true;
    if(q.ops[i]==q.jaw) btn[i].classList.add('true');
}
var hati=''; for(var i=0;i<nyawa;i++) hati+='❤️';
document.getElementById('nyawa').textContent=hati;
tampilPopup('⏰','Waktu Habis!','Jawaban benar: '+q.jaw);
}

function jawab(idx){
if(!sudahJw) return;
sudahJw=false;
clearInterval(timer);
var q=soalArr[noSoal];
var btn=document.querySelectorAll('.ops-btn');
for(var i=0;i<btn.length;i++) btn[i].disabled=true;

if(q.ops[idx]==q.jaw){
    btn[idx].classList.add('true');
    skor+=10; tBenar++; snd('benar');
    document.getElementById('skor').textContent=skor;
    setTimeout(function(){ noSoal++; tampilSoal(); },700);
} else {
    btn[idx].classList.add('false');
    for(var i=0;i<btn.length;i++){ if(q.ops[i]==q.jaw) btn[i].classList.add('true'); }
    nyawa--; snd('salah');
    var hati=''; for(var i=0;i<nyawa;i++) hati+='❤️';
    document.getElementById('nyawa').textContent=hati;
    if(nyawa<=0){ setTimeout(function(){ tampilHasil(); },800); }
    else { tampilPopup('❌','Salah!','Jawaban benar: '+q.jaw); }
}
}

function lanjut(){
sembunyikanPopup();
noSoal++;
tampilSoal();
}

// === JEDA & KELUAR SAAT KUIS ===
function jeda(){
if(dijeda) return;
dijeda=true;
snd('klik');
clearInterval(timer);
document.getElementById('audMusik').pause();
document.getElementById('jedaSkor').textContent=skor;
document.getElementById('overlayJeda').classList.add('show');
}

function lanjutkanGame(){
dijeda=false;
snd('klik');
document.getElementById('overlayJeda').classList.remove('show');
var musik=document.getElementById('audMusik');
musik.play();
jalankanTimer();
}

function konfirmasiKeluarKuis(){
snd('klik');
if(!dijeda){
    dijeda=true;
    clearInterval(timer);
    document.getElementById('audMusik').pause();
}
document.getElementById('overlayJeda').classList.remove('show');
document.getElementById('overlayKonfirmasi').classList.add('show');
}

function konfirmYa(){
snd('klik');
document.getElementById('overlayKonfirmasi').classList.remove('show');
dijeda=false;
clearInterval(timer);
mStop();
pindah('menu');
}

function konfirmBatal(){
snd('klik');
document.getElementById('overlayKonfirmasi').classList.remove('show');
dijeda=true;
document.getElementById('jedaSkor').textContent=skor;
document.getElementById('overlayJeda').classList.add('show');
}

function tampilPopup(icon,judul,isi){
document.getElementById('picon').textContent=icon;
document.getElementById('pjudul').textContent=judul;
document.getElementById('pisi').textContent=isi;
document.querySelectorAll('.overlay')[0].classList.add('show');
}

function sembunyikanPopup(){ document.querySelectorAll('.overlay')[0].classList.remove('show'); }

function tampilHasil(){
clearInterval(timer); mStop();
var lulus=skor>=70;
if(nyawa<=0){
    document.getElementById('hicon').textContent='💔';
    document.getElementById('hjudul').textContent='Nyawa Habis!';
    document.getElementById('hpesan').textContent='Riko kehabisan nyawa... Jangan menyerah, coba lagi ya!';
    snd('kalah');
} else if(lulus){
    document.getElementById('hicon').textContent='🎉';
    document.getElementById('hjudul').textContent='Selamat!';
    document.getElementById('hpesan').textContent='Hebat! Riko sangat senang dengan bantuanmu!';
    snd('menang');
    if(lv==1){
        l2o=true;
        var c=document.getElementById('lvl2'); c.classList.remove('lock');
        c.querySelector('.lv-desc').textContent='10 soal perkalian & pembagian';
    }
} else {
    document.getElementById('hicon').textContent='😅';
    document.getElementById('hjudul').textContent='Belum Lulus';
    document.getElementById('hpesan').textContent='Skormu belum 70. Ayo coba lagi!';
    snd('kalah');
}
document.getElementById('hskor').textContent=skor;
document.getElementById('hskor').className='res-score '+(lulus?'res-pass':'res-fail');
document.getElementById('hdetail1').textContent='Jawaban benar: '+tBenar+'/10';
document.getElementById('hdetail2').textContent='Nyawa tersisa: '+Math.max(nyawa,0);
pindah('hasil');
}

function keluar(){
snd('klik');
if(confirm('Yakin mau keluar dari game?')){
    mStop();
    document.querySelectorAll('.halaman').forEach(function(h){h.classList.remove('aktif');});
    document.querySelector('.isi').innerHTML='<div style="text-align:center;"><div style="font-size:60px;margin-bottom:15px;">👋</div><div style="font-size:20px;font-weight:bold;color:#2d3748;">Terima Kasih!</div><div style="font-size:13px;color:#a0aec0;margin-top:10px;">Tutup tab browser ini untuk keluar</div></div>';
}
}