/**
 * Meshlink Control — Distributed Node Mesh & Secure Fabric
 * Bespoke Animated Web Component Card Face with Live Node Ping Visualizer.
 *
 * Zero emojis, authentic commercial brand identity, touch-first ergonomics (>=44px).
 */

export class MeshlinkControlCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'Ready';
    this.executing = false;
  }

  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.initMeshAnimation();
  }

  async execute(action, args = []) {
    const out = this.shadowRoot.querySelector('#card-out');
    const badge = this.shadowRoot.querySelector('#status-badge');
    if (out) out.textContent = `[MESHLINK FABRIC] Routing ${action.toUpperCase()}...`;
    if (badge) badge.textContent = 'POLLING';
    this.executing = true;

    try {
      const res = await this.host?.run(action, args);
      let text = '';
      if (typeof res === 'object') {
        text = res.output || JSON.stringify(res, null, 2);
      } else {
        text = String(res || 'Execution completed without output.');
      }
      if (out) out.textContent = text.trim();
      if (badge) badge.textContent = 'SYNCHRONIZED';
    } catch (err) {
      if (out) out.textContent = `[MESHLINK FAULT] ${err.message}`;
      if (badge) badge.textContent = 'UNREACHABLE';
    } finally {
      this.executing = false;
    }
  }

  initMeshAnimation() {
    const canvas = this.shadowRoot.querySelector('#mesh-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const peers = [
      { x: 40, y: 32, label: 'LOCAL' },
      { x: 125, y: 18, label: 'DROPLET' },
      { x: 215, y: 46, label: 'GATEWAY' },
      { x: 300, y: 25, label: 'EDGE' }
    ];

    let pulseT = 0;
    const draw = () => {
      if (!this.isConnected) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Interconnect links
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.22)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < peers.length; i++) {
        for (let j = i + 1; j < peers.length; j++) {
          ctx.beginPath();
          ctx.moveTo(peers[i].x, peers[i].y);
          ctx.lineTo(peers[j].x, peers[j].y);
          ctx.stroke();
        }
      }

      // Traveling ping packets
      const p1 = peers[0];
      const p2 = peers[1];
      const pingX = p1.x + (p2.x - p1.x) * (pulseT % 1);
      const pingY = p1.y + (p2.y - p1.y) * (pulseT % 1);
      ctx.fillStyle = this.executing ? '#2dd4bf' : '#14b8a6';
      ctx.shadowColor = '#2dd4bf';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pingX, pingY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Node hubs
      for (const p of peers) {
        ctx.fillStyle = '#042f2e';
        ctx.strokeStyle = '#14b8a6';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#99f6e4';
        ctx.font = '8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.label, p.x, p.y + 16);
      }

      pulseT += this.executing ? 0.04 : 0.015;
      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          background: #041413;
          color: #ccfbf1;
          border-radius: 8px;
          border: 1px solid rgba(20, 184, 166, 0.35);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
          padding: 18px;
          box-sizing: border-box;
          overflow: hidden;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 14px;
        }
        .brand-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .title {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #99f6e4;
          margin: 0;
        }
        .subtitle {
          font-size: 11px;
          color: #14b8a6;
          letter-spacing: 0.02em;
          margin: 0;
        }
        .badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #2dd4bf;
          background: rgba(20, 184, 166, 0.12);
          border: 1px solid rgba(20, 184, 166, 0.3);
          border-radius: 4px;
          padding: 4px 8px;
        }
        .visual-display {
          position: relative;
          background: #020b0b;
          border: 1px solid rgba(20, 184, 166, 0.2);
          border-radius: 6px;
          margin-bottom: 14px;
          overflow: hidden;
        }
        canvas {
          display: block;
          width: 100%;
          height: 64px;
        }
        .telemetry-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 10px;
          background: rgba(255, 255, 255, 0.03);
          border-top: 1px solid rgba(20, 184, 166, 0.15);
          font-family: monospace;
          font-size: 11px;
          color: #5eead4;
        }
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-bottom: 12px;
        }
        .touch-btn {
          min-height: 44px;
          min-width: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(20, 184, 166, 0.08);
          border: 1px solid rgba(20, 184, 166, 0.25);
          color: #99f6e4;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          border-radius: 6px;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
          padding: 6px 8px;
          text-align: center;
        }
        .touch-btn:hover {
          background: rgba(20, 184, 166, 0.18);
          border-color: rgba(20, 184, 166, 0.5);
        }
        .touch-btn:active {
          transform: translateY(1px);
        }
        .output-box {
          background: #010606;
          border: 1px solid rgba(20, 184, 166, 0.2);
          border-radius: 6px;
          padding: 8px 10px;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11px;
          line-height: 1.45;
          color: #2dd4bf;
          min-height: 48px;
          max-height: 85px;
          overflow-y: auto;
          white-space: pre-wrap;
          word-break: break-word;
        }
      </style>

      <div class="header">
        <div class="brand-meta">
          <h2 class="title">Meshlink Control</h2>
          <p class="subtitle">Distributed Node Mesh & Secure Fabric</p>
        </div>
        <div id="status-badge" class="badge">READY</div>
      </div>

      <div class="visual-display">
        <canvas id="mesh-canvas" width="340" height="64"></canvas>
        <div class="telemetry-row">
          <span>Topology: Peer Mesh</span>
          <span>Security: WireGuard Tunnel</span>
        </div>
      </div>

      <div class="actions-grid">
        <button id="btn-status" class="touch-btn" type="button">Status</button>
        <button id="btn-nodes" class="touch-btn" type="button">Peer Nodes</button>
        <button id="btn-probe" class="touch-btn" type="button">Probe</button>
      </div>

      <div id="card-out" class="output-box">Meshlink network interface active. Ready for mesh routing.</div>
    `;

    this.shadowRoot.querySelector('#btn-status')?.addEventListener('click', () => {
      this.execute('status');
    });
    this.shadowRoot.querySelector('#btn-nodes')?.addEventListener('click', () => {
      this.execute('nodes');
    });
    this.shadowRoot.querySelector('#btn-probe')?.addEventListener('click', () => {
      this.execute('probe');
    });
  }
}

if (!customElements.get('tr-mesh-card')) {
  customElements.define('tr-mesh-card', MeshlinkControlCard);
}
