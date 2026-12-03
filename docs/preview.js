/*
 * 橙色大肥球 — 网页预览
 * 一个 WebGL 画布，两只模型并排：左边呼吸（常开待机），右边摆动（跟拍跳舞）。
 * 动作逻辑移植自 https://iamzeneks.github.io/DarioMusicMasturbationCup.github.io/
 * （groove 预设：bounce / sway / squash 三弹簧 + 每拍冲量）
 *
 * 加载策略：先让第一只出画面，再在后台加载第二只，首屏不用等两个模型都解析完。
 */
(function () {
  'use strict';

  var MODEL_DIR = 'model/' + encodeURIComponent('橙色大肥球') + '/';
  var MODEL_URL = MODEL_DIR + encodeURIComponent('橙色大肥球.model3.json');

  var INTENSITY = 0.06 + 1.00 * 1.24;   // 参考页强度 100
  var HIP = 0.08 + 0.90 * 1.15;         // 参考页臀部 90
  var REBOUND = 0.64;

  var BREATH = 0, DANCE = 1;

  function makeState(mode) {
    return {
      mode: mode,
      bounce: 0, bounceV: 0, sway: 0, swayV: 0, squash: 0, squashV: 0,
      headLean: 0, nod: 0, beatAt: Math.random() * 500, index: 0,
      breath: Math.random() * 6, breath2: Math.random() * 6
    };
  }

  function kick(st) {
    var strength = 0.75;
    st.index += 1;
    var accent = st.index % 4 === 0 ? 1.16 : 1;
    var jitter = 0.94 + Math.random() * 0.12;
    var dir = Math.floor(st.index / 2) % 2 === 0 ? 1 : -1;
    st.bounceV += (1.9 + strength * 2.3) * accent * jitter * INTENSITY;
    st.swayV += dir * (1.35 + strength * 2.15) * accent * HIP * jitter * INTENSITY;
    st.squashV += (1.6 + strength * 1.9) * INTENSITY;
    st.nod = 1;
  }

  var BOUNCE_K = 94 + (66 - 94) * REBOUND, BOUNCE_D = 11.5 + (4.8 - 11.5) * REBOUND;
  var SWAY_K = 58 + (38 - 58) * REBOUND, SWAY_D = 8.4 + (3.6 - 8.4) * REBOUND;
  var SQUASH_K = 98 + (68 - 98) * REBOUND, SQUASH_D = 10.5 + (4.4 - 10.5) * REBOUND;

  function step(st, dt) {
    var dancing = st.mode === DANCE;
    if (dancing) {
      st.beatAt += dt * 1000;
      while (st.beatAt >= 500) { st.beatAt -= 500; kick(st); }   // 120 BPM
    }
    var energy = dancing ? 0.85 : 0.32;
    var swayTarget = dancing
      ? Math.sin(performance.now() * 0.0017) * 0.034 * HIP * energy
      : 0;

    var sub = Math.max(1, Math.ceil(dt / 0.02));
    var h = dt / sub;
    for (var i = 0; i < sub; i++) {
      st.bounceV += (-st.bounce * BOUNCE_K - st.bounceV * BOUNCE_D) * h;
      st.bounce += st.bounceV * h;
      st.swayV += ((swayTarget - st.sway) * SWAY_K - st.swayV * SWAY_D) * h;
      st.sway += st.swayV * h;
      st.squashV += (-st.squash * SQUASH_K - st.squashV * SQUASH_D) * h;
      st.squash += st.squashV * h;
    }
    st.bounce = Math.max(-0.9, Math.min(0.9, st.bounce));
    st.sway = Math.max(-1.25, Math.min(1.25, st.sway));
    st.squash = Math.max(-0.9, Math.min(0.9, st.squash));
    st.headLean += (-st.sway - st.headLean) * Math.min(1, dt * 5.5);
    st.nod = Math.max(0, st.nod - dt * 3.2);

    st.breath += 2 * Math.PI * 0.17 * dt;
    st.breath2 += 2 * Math.PI * 0.11 * dt;
  }

  function apply(m, st) {
    var core = m.internalModel.coreModel;
    var br = 0.5 + 0.5 * Math.sin(st.breath);
    var br2 = 0.5 + 0.5 * Math.sin(st.breath2 + 1.1);
    var bSway = Math.sin(st.breath) * 15;
    var dSway = st.sway * HIP;

    function set(id, v) {
      try {
        var i = core.getParameterIndex(id);
        if (i < 0) return;
        var lo = core.getParameterMinimumValue(i), hi = core.getParameterMaximumValue(i);
        core.setParameterValueById(id, v < lo ? lo : (v > hi ? hi : v));
      } catch (e) { /* parameter not in this rig */ }
    }

    if (st.mode === DANCE) {
      set('Param', st.squash * 0.42);
      set('Param2', dSway * 4.4 + bSway * 0.02);
      set('ParamAngleZ', bSway * 0.22 - dSway * 2.6 + st.headLean * 4.2);
      set('ParamAngleY', -st.nod * 6);
      set('ParamBodyAngleX', dSway * 20);
      set('ParamBodyAngleY', st.bounce * 8 - st.nod * 4);
      set('ParamBodyAngleZ', -dSway * 10 + bSway * 0.14);
      set('ParamBreath', 0.25 + 0.6 * br);
      m.scale.set(m.__baseScale * (1 + st.squash * 0.045),
                  m.__baseScale * (1 - st.squash * 0.062));
      m.position.y = m.__baseY;
    } else {
      set('Param', 0);
      set('Param2', bSway * 0.02);
      set('ParamAngleX', bSway * 0.30);
      set('ParamAngleZ', bSway * 0.22);
      set('ParamBodyAngleX', bSway * 0.18);
      set('ParamBodyAngleZ', bSway * 0.14);
      set('ParamBreath', 0.25 + 0.6 * br);
      m.scale.set(m.__baseScale * (1 + 0.046 * br), m.__baseScale * (1 - 0.036 * br));
      m.position.y = m.__baseY - br2 * 5.5;
    }
  }

  function start() {
    var strip = document.getElementById('stage-strip');
    if (!strip || !window.PIXI || !PIXI.live2d) return;

    var cells = [].slice.call(strip.querySelectorAll('.stage'));
    if (cells.length < 2) return;

    var app = new PIXI.Application({
      backgroundAlpha: 0,
      antialias: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      autoDensity: true,
      width: strip.clientWidth,
      height: strip.clientHeight
    });
    app.view.className = 'pet-canvas';
    strip.appendChild(app.view);

    var models = [null, null];
    var states = [makeState(BREATH), makeState(DANCE)];

    function layout() {
      var stripRect = strip.getBoundingClientRect();
      app.renderer.resize(strip.clientWidth, strip.clientHeight);
      for (var i = 0; i < models.length; i++) {
        var m = models[i];
        if (!m) continue;
        var cell = cells[i].getBoundingClientRect();
        var cw = cell.width, ch = cell.height;
        var s = Math.min(cw / m.internalModel.originalWidth,
                         ch / m.internalModel.originalHeight) * 0.90;
        m.__baseScale = s;
        m.__baseY = cell.top - stripRect.top + ch - 8;
        m.scale.set(s);
        m.position.set(cell.left - stripRect.left + cw / 2, m.__baseY);
      }
    }

    function loadModel(index) {
      return PIXI.live2d.Live2DModel.from(MODEL_URL, { autoInteract: false }).then(function (m) {
        m.anchor.set(0.5, 1);
        app.stage.addChild(m);
        models[index] = m;
        m.internalModel.on('beforeModelUpdate', function () { apply(m, states[index]); });
        cells[index].classList.add('is-loaded');
        layout();
        return m;
      });
    }

    // 第一只先出画面，第二只等第一只挂上去之后再排队
    loadModel(0).then(function () {
      strip.classList.add('is-ready');
      window.__readyAt = Math.round(performance.now());
      window.addEventListener('resize', layout);
      if (window.ResizeObserver) new ResizeObserver(layout).observe(strip);

      var last = performance.now();
      app.ticker.add(function () {
        var now = performance.now();
        var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
        last = now;
        step(states[0], dt);
        step(states[1], dt);
      });

      setTimeout(function () {
        loadModel(1).then(function () {
          window.__readyBothAt = Math.round(performance.now());
        }).catch(function () { /* 第二只失败不影响首屏 */ });
      }, 120);
    }).catch(function (err) {
      strip.classList.add('is-error');
      var p = document.createElement('p');
      p.className = 'stage-error';
      p.textContent = '模型加载失败：' + (err && err.message ? err.message : err);
      strip.appendChild(p);
    });
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
