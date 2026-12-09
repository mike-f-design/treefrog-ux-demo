/* Video frame sample – see ux-videoframes.css. Values per Vimeo ID, measured from each video's own frame:
   [screen aspect ratio, iframe width %, iframe height %, left %, top %] */
(function () {
  var V = {"1197410570":[1.664,103.952,106.757,-1.949,-3.423],"1225216175":[1.664,103.952,106.757,-1.949,-3.423],"1225281712":[1.664,103.952,106.757,-1.949,-3.423],"1227369849":[1.664,103.952,106.757,-1.949,-3.423],"1227369850":[1.664,103.952,106.757,-1.949,-3.423],"1227369972":[1.664,103.952,106.757,-1.949,-3.423],"1237538874":[1.664,103.952,106.757,-1.949,-3.423],"1241331857":[1.664,103.952,106.757,-1.949,-3.423],"1241332025":[1.664,103.952,106.757,-1.949,-3.423],"1243770512":[1.664,103.952,106.757,-1.949,-3.423],"1245493537":[1.6108,107.383,106.757,-3.579,-3.423],"1250316447":[1.664,103.952,106.757,-1.949,-3.423],"1250325619":[1.643,107.805,109.317,-3.818,-5.72],"1252021634":[1.664,103.952,106.757,-1.949,-3.423],"1225222826":[0.6531,119.85,117.407,-9.863,-8.724],"1225222827":[0.6531,119.85,117.407,-9.863,-8.724],"1225259253":[0.6531,119.85,117.407,-9.863,-8.724],"1225259254":[0.6531,119.85,117.407,-9.863,-8.724],"1227369986":[0.6531,119.85,117.407,-9.863,-8.724],"1227370009":[0.6531,119.85,117.407,-9.863,-8.724],"1237538875":[0.6531,119.85,117.407,-9.863,-8.724],"1237538876":[0.6531,119.85,117.407,-9.863,-8.724],"1241331547":[0.6531,119.85,117.407,-9.863,-8.724],"1241331549":[0.6531,119.85,117.407,-9.863,-8.724],"1241331723":[0.6531,119.85,117.407,-9.863,-8.724],"1241331725":[0.6531,119.85,117.407,-9.863,-8.724],"1241332024":[0.6531,119.85,117.407,-9.863,-8.724],"1241332027":[0.6531,119.85,117.407,-9.863,-8.724],"1245493533":[0.6531,119.85,117.407,-9.863,-8.724],"1245493534":[0.6531,119.85,117.407,-9.863,-8.724],"1250362678":[0.6531,119.85,117.407,-9.863,-8.724],"1250362681":[0.6531,119.85,117.407,-9.863,-8.724],"1229505816":[1.6731,115.802,119.576,-7.961,-9.788],"1229540317":[1.6731,115.802,119.576,-7.961,-9.788],"1241331546":[1.6731,115.802,119.576,-7.961,-9.788],"1241331722":[1.6731,115.802,119.576,-7.961,-9.788],"1243770626":[1.6731,115.802,119.576,-7.961,-9.788],"1250362680":[1.6731,115.802,119.576,-7.961,-9.788],"1252021640":[1.6731,115.802,119.576,-7.961,-9.788],"1241331856":[0.5093,107.383,103.532,-3.691,-1.737],"1241331860":[0.5093,107.383,103.532,-3.691,-1.737],"1243770625":[0.508,134.078,122.597,-17.039,-11.245],"1243770627":[0.508,134.078,122.597,-17.039,-11.245],"1250317229":[0.5121,106.845,103.591,-3.339,-1.795],"1250317230":[0.5121,106.845,103.591,-3.339,-1.795]};
  var FILL = 0.86; // share of the box the device may take
  function fit(dev, box, r) {
    var bw = box.clientWidth, bh = box.clientHeight || bw / r;
    var w = Math.min(bw * FILL, bh * FILL * r);
    var b = Math.max(3, Math.min(6, Math.round(Math.min(w, w / r) * 0.025)));
    dev.style.width = w + 'px'; dev.style.height = (w / r) + 'px';
    dev.style.borderWidth = b + 'px'; dev.style.borderRadius = (b * 2.7) + 'px';
  }
  document.querySelectorAll('iframe[data-tf-vimeo], iframe[src*="player.vimeo.com"]').forEach(function (f) {
    var m = (f.getAttribute('data-tf-vimeo') || f.src || '').match(/video\/(\d+)/);
    if (!m || !V[m[1]]) return;
    var v = V[m[1]], box = f.parentElement, dev = document.createElement('div');
    dev.className = 'ux-device';
    dev.style.setProperty('--w', v[1] + '%'); dev.style.setProperty('--h', v[2] + '%');
    dev.style.setProperty('--x', v[3] + '%'); dev.style.setProperty('--y', v[4] + '%');
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.insertBefore(dev, f);
    // Still image inside the frame when Vimeo is blocked (cookies declined), unless the box already has its own poster
    if (!box.classList.contains('ux-poster')) {
      var img = document.createElement('img');
      img.className = 'ux-device-poster'; img.alt = ''; img.loading = 'lazy';
      img.src = '/treefrog-ux-demo/assets/images/ux-video-posters/thumb-' + m[1] + '.jpg';
      dev.appendChild(img);
    }
    dev.appendChild(f);
    var sync = function () { box.classList.toggle('ux-has-device', !f.hidden || !box.classList.contains('ux-poster')); fit(dev, box, v[0]); };
    new MutationObserver(sync).observe(f, { attributes: true, attributeFilter: ['hidden', 'src'] });
    new ResizeObserver(sync).observe(box);
    sync();
  });
})();
