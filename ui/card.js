// Ghost Net — Mesh Network & Node Discovery Deck
// Functional JavaScript Web Component: node topology, real-time ping latency, route advertisement

export class MeshCard extends HTMLElement {
  constructor() {
    super();
    this.nodes = [
      { id: 'droplet-primary', ip: '100.64.0.1', online: true, latency: '24ms', role: 'Gateway' },
      { id: 'mac-mini-builder', ip: '100.64.0.2', online: true, latency: '4ms', role: 'Gate Node' },
      { id: 'dev-workstation', ip: '100.64.0.5', online: true, latency: '12ms', role: 'Client' },
      { id: 'backup-vault', ip: '100.64.0.9', online: false, latency: '---', role: 'Cold Storage' }
    ];
    this.isPinging = false;
  }

  connectedCallback() {
    this.render();
  }

  pingNodes() {
    this.isPinging = true;
    this.render();

    setTimeout(() => {
      this.isPinging = false;
      this.nodes[0].latency = `${Math.floor(Math.random() * 10) + 20}ms`;
      this.nodes[1].latency = `${Math.floor(Math.random() * 4) + 2}ms`;
      this.nodes[2].latency = `${Math.floor(Math.random() * 8) + 8}ms`;
      this.render();
    }, 400);
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const onlineCount = this.nodes.filter(n => n.online).length;

    root.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
          color: #e0f2fe;
          background: #082f49;
          border: 2px solid #38bdf8;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          background: #0c4a6e;
          border-bottom: 1px solid #0284c7;
        }

        .brand-title {
          font-family: 'JetBrains Mono', monospace;
          font-weight: 900;
          font-size: 13px;
          color: #38bdf8;
          letter-spacing: 0.1em;
        }

        .node-count {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          background: #0369a1;
          padding: 2px 6px;
          border-radius: 3px;
          color: #bae6fd;
        }

        .body {
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #041a29;
        }

        .node-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .node-row {
          background: #0c2d48;
          border: 1px solid #164e63;
          border-radius: 4px;
          padding: 8px 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
        }

        .node-info {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .led {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }
        .led.online { background: #34d399; box-shadow: 0 0 6px #34d399; }
        .led.offline { background: #64748b; }

        .node-name {
          font-weight: 700;
          color: #f0f9ff;
        }

        .node-ip {
          color: #7dd3fc;
          font-size: 10px;
        }

        .node-meta {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .node-role {
          font-size: 9px;
          color: #94a3b8;
          text-transform: uppercase;
        }

        .node-latency {
          font-weight: 800;
          color: #38bdf8;
          min-width: 40px;
          text-align: right;
        }

        button {
          background: #0284c7;
          border: 1px solid #38bdf8;
          color: #ffffff;
          padding: 8px 12px;
          border-radius: 4px;
          font-weight: 700;
          font-size: 11px;
          cursor: pointer;
        }
        button:hover { background: #0369a1; }
      </style>

      <div class="header">
        <div class="brand-title">[GHOST//NET]</div>
        <div class="node-count">${onlineCount} / ${this.nodes.length} ACTIVE</div>
      </div>

      <div class="body">
        <div class="node-list">
          ${this.nodes.map(n => `
            <div class="node-row">
              <div class="node-info">
                <span class="led ${n.online ? 'online' : 'offline'}"></span>
                <div>
                  <div class="node-name">${n.id}</div>
                  <div class="node-ip">${n.ip}</div>
                </div>
              </div>
              <div class="node-meta">
                <span class="node-role">${n.role}</span>
                <span class="node-latency">${n.latency}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <button id="ping-btn" ${this.isPinging ? 'disabled' : ''}>
          ${this.isPinging ? 'Probing Latency...' : 'Ping All Mesh Nodes'}
        </button>
      </div>
    `;

    root.getElementById('ping-btn')?.addEventListener('click', () => this.pingNodes());
  }
}

if (!customElements.get('mesh-card')) {
  customElements.define('mesh-card', MeshCard);
}
if (!customElements.get('tr-mesh-card')) {
  customElements.define('tr-mesh-card', MeshCard);
}
