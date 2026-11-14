var match = navigator.userAgent.match(/PlayStation 4[\/ ]([0-9]+\.[0-9]+)/);
var params = new URLSearchParams(location.search);
var forced = params.get('force') === '1';
var is1402 = !!match && match[1] === '14.02';
var supported = is1402 || forced;
var runningPage = /exploit\.html$/.test(location.pathname);
var payload = './includes/payloads/HEN/goldhen_v2.4b18.14.bin';

function isPayloadElf() { return false; }

function jailbreakSuccess() {
  document.body.classList.remove('fail');
  document.body.classList.add('done');
  var st = document.getElementById('state');
  if (st) {
    st.innerHTML = '<span class="ok" style="font-size:24px; font-weight:800;">🎉 TEBRİKLER! İŞLEM TAMAMLANDI!</span>'
      + '<br><br>'
      + '<span style="font-size:16px; color:#f8fafc; line-height:1.6;">Sol üst köşede <b>SARI RENKLİ "GoldHEN"</b> bildirimini gördükten sonra kumandanızın <b>[ PS ]</b> tuşuna basarak ana menüye dönebilir ve oyunlarınıza girebilirsiniz.</span>';
  }
  sessionStorage.removeItem('payload_path');
}

function fail(text) {
  document.body.classList.add('fail');
  var st = document.getElementById('state');
  if (st) {
    st.innerHTML = '<span class="bad" style="font-size:20px; font-weight:800;">❌ İŞLEM TAMAMLANAMADI</span>'
      + '<br><br>'
      + '<span style="font-size:15px; color:#f87171;">' + text + '</span>'
      + '<br><br>'
      + '<span style="font-size:13px; color:#94a3b8;">Tarayıcıyı kapatıp açınız veya konsolu yeniden başlatıp tekrar deneyiniz.</span>';
  }
}

if (runningPage) {
  var armed = sessionStorage.getItem('ps4-1402-armed') === 'yes' || sessionStorage.getItem('black1402-armed') === 'yes' || forced;
  sessionStorage.removeItem('ps4-1402-armed');
  sessionStorage.removeItem('black1402-armed');

  if (!supported || !armed) {
    location.replace('index.html');
  } else {
    sessionStorage.setItem('payload_path', payload);
    window.addEventListener('error', function () {
      fail('İşlem sırasında beklenmeyen bir hata oluştu. Cihazı yeniden başlatıp tekrar deneyiniz.');
    });
    window.addEventListener('unhandledrejection', function () {
      fail('İşlem sırasında beklenmeyen bir hata oluştu. Cihazı yeniden başlatıp tekrar deneyiniz.');
    });

    var script = document.createElement('script');
    script.type = 'module';
    script.src = './src/slopkit-afterglow/jb.js';
    script.onerror = function () {
      fail('Gerekli kırma dosyaları yüklenemedi. Bağlantıyı veya hafızayı kontrol ediniz.');
    };
    document.body.appendChild(script);
  }
} else {
  // index.html logic
  var startBtn = document.getElementById('start');
  var deviceEl = document.getElementById('device');
  var stateEl = document.getElementById('state');
  var countdownSub = document.getElementById('btnCountdownSub');
  var cacheStatusEl = document.getElementById('cache-status');

  if (is1402) {
    if (stateEl) stateEl.innerHTML = 'PS4 v14.02 <span class="ok" style="font-size:18px;">(Tespit Edildi)</span>';
    if (deviceEl) deviceEl.innerHTML = 'Konsol Sürümü: <b>PS4 v14.02</b> &middot; <span class="ok">Otomatik Kırma Hazır</span>';
  } else if (forced) {
    if (stateEl) stateEl.innerHTML = 'PS4 v14.02 <span class="warn" style="font-size:18px;">(Zorlama Modu)</span>';
    if (deviceEl) deviceEl.innerHTML = 'Mod: <b>Manuel Test / Zorlama</b> &middot; <span class="warn">Çalıştırma Aktif</span>';
  } else {
    if (stateEl) stateEl.textContent = 'Cihaz Tespiti: PS4 14.02';
    if (deviceEl) deviceEl.innerHTML = 'Tarayıcı: <b>PC / Mobil</b> &middot; PS4 v14.02 üzerinden açtığınızda otomatik algılanır';
  }

  function launchExploit() {
    if (startBtn) startBtn.disabled = true;
    sessionStorage.setItem('ps4-1402-armed', 'yes');
    location.href = 'exploit.html' + (forced ? '?force=1' : '');
  }

  if (startBtn) {
    startBtn.onclick = function () {
      cancelTimer();
      launchExploit();
    };
    startBtn.focus();
  }

  var countdown = 4;
  var timer = null;

  function cancelTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      if (countdownSub) {
        countdownSub.textContent = 'Kırmayı başlatmak için [ X ] tuşuna veya butona tıklayın.';
      }
    }
  }

  if (is1402) {
    if (countdownSub) {
      countdownSub.textContent = countdown + ' saniye içinde otomatik başlatılıyor... (Durdurmak için bir tuşa basın)';
    }
    timer = setInterval(function () {
      countdown--;
      if (countdown > 0) {
        if (countdownSub) {
          countdownSub.textContent = countdown + ' saniye içinde otomatik başlatılıyor... (Durdurmak için bir tuşa basın)';
        }
      } else {
        clearInterval(timer);
        if (countdownSub) {
          countdownSub.textContent = 'Kırma işlemi başlatılıyor, lütfen bekleyin...';
        }
        launchExploit();
      }
    }, 1000);
  } else {
    if (countdownSub) {
      countdownSub.textContent = 'Başlatmak için butona tıklayın veya kumandadan [ X ] tuşuna basın.';
    }
  }

  window.addEventListener('keydown', function (e) {
    var code = e.keyCode || e.which;
    if (code === 13 || code === 32) {
      e.preventDefault();
      cancelTimer();
      launchExploit();
    } else if (code >= 37 && code <= 40) {
      cancelTimer();
    }
  }, false);

  window.addEventListener('mousedown', function () {
    cancelTimer();
  }, false);

  // AppCache olayları
  var cache = window.applicationCache;
  if (!cache) {
    if (cacheStatusEl) {
      cacheStatusEl.textContent = 'Menü hazır';
      cacheStatusEl.className = 'cacheok';
    }
  } else {
    function setReady() {
      if (cacheStatusEl) {
        cacheStatusEl.textContent = 'Çevrimdışı hafıza hazır — İnternetsiz kullanılabilir';
        cacheStatusEl.className = 'cacheok';
      }
    }
    cache.addEventListener('checking', function () {
      if (cacheStatusEl) cacheStatusEl.textContent = 'Çevrimdışı hafıza kontrol ediliyor…';
    }, false);
    cache.addEventListener('downloading', function () {
      if (cacheStatusEl) cacheStatusEl.textContent = 'Çevrimdışı kullanım için dosyalar kaydediliyor…';
    }, false);
    cache.addEventListener('progress', function (e) {
      if (cacheStatusEl && e.total) {
        cacheStatusEl.textContent = 'Önbelleğe alınıyor: %' + Math.round(e.loaded / e.total * 100);
      }
    }, false);
    cache.addEventListener('cached', setReady, false);
    cache.addEventListener('noupdate', setReady, false);
    cache.addEventListener('updateready', function () {
      try { cache.swapCache(); } catch (e) {}
      if (cacheStatusEl) cacheStatusEl.textContent = 'Önbellek güncellendi';
      location.reload();
    }, false);
    cache.addEventListener('error', function () {
      if (cacheStatusEl) {
        cacheStatusEl.textContent = 'Hafızadaki önbellek hazır — Çevrimdışı kullanılabilir';
        cacheStatusEl.className = 'cacheok';
      }
    }, false);
    if (cache.status === 1) setReady();
  }
}
