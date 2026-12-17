import * as THREE from 'three';
import { engine } from '../core/engine.js';
import { sfx, setWeatherAudio } from '../core/audio.js';

export const ISLAND_WEATHER_POOLS = {
  tantu: ['Nắng', 'Sương mù', 'Mưa'],
  thanhvan: ['Sương mù', 'Nắng', 'Mưa'],
  kiemtien: ['Nắng', 'Bão', 'Sấm sét'],
  hoadiem: ['Nắng', 'Bão', 'Sấm sét'],
  bangphach: ['Tuyết', 'Sương mù', 'Bão'],
  longcung: ['Mưa', 'Sương mù', 'Sấm sét'],
  mavuc: ['Sấm sét', 'Bão', 'Sương mù'],
  thiencung: ['Nắng', 'Sương mù', 'Sấm sét']
};

export function getTimePhase(dayTime = 0.25) {
  const t = ((dayTime % 1) + 1) % 1;
  if (t < 0.2) return { key: 'sang', name: 'Sáng', icon: '🌅' };
  if (t < 0.45) return { key: 'trua', name: 'Trưa', icon: '☀️' };
  if (t < 0.68) return { key: 'chieu', name: 'Chiều', icon: '🌇' };
  return { key: 'dem', name: 'Đêm', icon: '🌙' };
}

export function weatherIcon(w) {
  switch (w) {
    case 'Nắng': return '☀️';
    case 'Mưa': return '🌧️';
    case 'Sương mù': return '🌫️';
    case 'Tuyết': return '❄️';
    case 'Bão': return '🌪️';
    case 'Sấm sét': return '⛈️';
    default: return '🌤️';
  }
}

class WeatherManager {
  constructor() {
    this.currentWeather = 'Nắng';
    this.islandKey = 'tantu';
    this.particles = null;
    this._changeTimer = 40;
    this._thunderTimer = 8;
    this._flash = 0;
  }

  init() {
    if (this.particles) return;
    const count = 420;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 65;
      pos[i * 3 + 1] = Math.random() * 30;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 65;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0x99ccff, size: 0.24, transparent: true, opacity: 0.72, depthWrite: false });
    this.particles = new THREE.Points(geo, mat);
    this.particles.visible = false;
    engine.scene.add(this.particles);
  }

  setIsland(key) {
    this.islandKey = key;
    const pool = ISLAND_WEATHER_POOLS[key] || ['Nắng'];
    this.setWeather(pool[0]);
    this._changeTimer = 45;
  }

  setWeather(name) {
    this.currentWeather = name;
    setWeatherAudio(name);
    if (!this.particles) return;
    const mat = this.particles.material;
    if (name === 'Mưa' || name === 'Bão' || name === 'Sấm sét') {
      this.particles.visible = true;
      mat.color.setHex(0x9ac8ff);
      mat.size = name === 'Bão' ? 0.32 : 0.22;
    } else if (name === 'Tuyết') {
      this.particles.visible = true;
      mat.color.setHex(0xffffff);
      mat.size = 0.34;
    } else {
      this.particles.visible = false;
    }
  }

  update(dt, playerPos, baseFogD = 0.0026) {
    if (!this.particles) this.init();

    this._changeTimer -= dt;
    if (this._changeTimer <= 0) {
      this._changeTimer = 45 + Math.random() * 30;
      const pool = ISLAND_WEATHER_POOLS[this.islandKey] || ['Nắng'];
      this.setWeather(pool[Math.floor(Math.random() * pool.length)]);
    }

    // Fog modulation
    if (engine.scene?.fog) {
      const mult = this.currentWeather === 'Sương mù' ? 2.6
        : (this.currentWeather === 'Bão' || this.currentWeather === 'Tuyết') ? 1.8
        : this.currentWeather === 'Mưa' ? 1.35 : 1.0;
      engine.scene.fog.density = baseFogD * mult;
    }

    // Lightning flash
    if (this.currentWeather === 'Sấm sét' || this.currentWeather === 'Bão') {
      this._thunderTimer -= dt;
      if (this._thunderTimer <= 0) {
        this._thunderTimer = 6 + Math.random() * 11;
        this._flash = 1.5;
        sfx('thunder');
      }
    }
    if (this._flash > 0 && engine.sun) {
      engine.sun.intensity += this._flash;
      this._flash = Math.max(0, this._flash - dt * 5);
    }

    // Particle fall
    if (this.particles.visible && playerPos) {
      this.particles.position.set(playerPos.x, playerPos.y, playerPos.z);
      const pos = this.particles.geometry.attributes.position;
      const fall = this.currentWeather === 'Tuyết' ? 4.2 : this.currentWeather === 'Bão' ? 28 : 18;
      const drift = this.currentWeather === 'Bão' ? 7 : this.currentWeather === 'Tuyết' ? 1.4 : 0.8;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i) + drift * dt;
        let y = pos.getY(i) - fall * dt;
        if (y < -2) y = 28;
        if (x > 32) x = -32;
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
    }
  }
}

export const weather = new WeatherManager();
