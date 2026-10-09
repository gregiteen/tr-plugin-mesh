// Mesh Constellation — Bespoke Integration Console
// Real functional Web Component connected via host.run to underlying CLI

export class MeshCard extends HTMLElement {
  constructor() {
    super();
    this.status = 'READY';
    this.output = '';
    this.busyCmd = null;
    this.lastData = null;
  }

  connectedCallback() {
    this.render();
    if (this.host && typeof this.host.run === 'function') {
      this.execute('nodes', []);
    }
  }

  async execute(subcommand, args = []) {
    if (!this.host) {
      this.output = 'Host interface unavailable in current context';
      this.render();
      return;
    }

    this.busyCmd = subcommand;
    this.status = 'BUSY';
    this.render();

    try {
      const res = await this.host.run(subcommand, args);
      this.lastData = res;
      this.status = 'ONLINE';
      this.output = typeof res === 'string' ? res : JSON.stringify(res, null, 2);
    } catch (err) {
      this.status = 'ERROR';
      this.output = err.message || 'Operation failed';
    } finally {
      this.busyCmd = null;
      this.render();
    }
  }

  render() {
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    const styles = "\n      :host {\n        display: block;\n        font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"JetBrains Mono\", monospace;\n        color: #f8fafc;\n        background: radial-gradient(circle at 50% 50%, #082f49 0%, #030712 90%);\n        border: 2px solid #06b6d4;\n        border-radius: 12px;\n        overflow: hidden;\n        box-shadow: 0 8px 30px rgba(6, 182, 212, 0.25);\n      }\n      .mesh-top {\n        display: flex;\n        justify-content: space-between;\n        align-items: center;\n        padding: 10px 14px;\n        background: rgba(0, 0, 0, 0.5);\n        border-bottom: 2px solid #06b6d4;\n      }\n      .mesh-brand {\n        display: flex;\n        align-items: center;\n        gap: 8px;\n      }\n      .mesh-brand h3 {\n        margin: 0;\n        font-size: 13px;\n        font-weight: 900;\n        color: #06b6d4;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .nodes-deck {\n        display: grid;\n        grid-template-columns: repeat(3, 1fr);\n        gap: 6px;\n        padding: 12px 14px;\n      }\n      .node-cell {\n        background: rgba(0, 0, 0, 0.6);\n        border: 1px solid #06b6d444;\n        border-radius: 6px;\n        padding: 8px 4px;\n        text-align: center;\n      }\n      .node-cell .icon { font-size: 12px; color: #10b981; }\n      .node-cell .name { font-size: 10px; font-weight: 800; color: #f8fafc; font-family: 'JetBrains Mono', monospace; margin: 2px 0; }\n      .node-cell .ip { font-size: 8px; color: #06b6d4; font-family: 'JetBrains Mono', monospace; }\n      .mesh-actions {\n        display: flex;\n        gap: 6px;\n        padding: 8px 14px;\n        background: rgba(0, 0, 0, 0.5);\n        border-top: 1px solid #06b6d433;\n      }\n      .btn-mesh {\n        flex: 1;\n        background: #06b6d422;\n        border: 1px solid #06b6d466;\n        border-radius: 4px;\n        color: #06b6d4;\n        font-size: 9px;\n        font-weight: 800;\n        padding: 6px 8px;\n        cursor: pointer;\n        font-family: 'JetBrains Mono', monospace;\n      }\n      .btn-mesh:hover {\n        background: #06b6d4;\n        color: #030712;\n      }\n      .mesh-stream {\n        padding: 8px 14px;\n        background: #01040a;\n        font-family: 'JetBrains Mono', monospace;\n        font-size: 10px;\n        color: #67e8f9;\n        max-height: 80px;\n        overflow-y: auto;\n        white-space: pre-wrap;\n      }\n    ";
    const body = ((self) => `
      <div class="mesh-top">
        <div class="mesh-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2">
            <circle cx="12" cy="12" r="2"/>
            <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/>
          </svg>
          <h3>[MESH//CONSTELLATION]</h3>
        </div>
        <span style="font-size: 9px; color: #10b981; font-weight: 800;">ENCLAVE MESH</span>
      </div>
      <div class="nodes-deck">
        <div class="node-cell">
          <div class="name">LOCAL-MAC</div>
          <div class="ip">100.64.0.1</div>
        </div>
        <div class="node-cell">
          <div class="name">CLOUD-DROP</div>
          <div class="ip">100.64.0.2</div>
        </div>
        <div class="node-cell">
          <div class="name">MINI-NODE</div>
          <div class="ip">100.64.0.3</div>
        </div>
      </div>
      <div class="mesh-actions">
        <button class="btn-mesh" data-cmd="nodes">DISCOVER NODES</button>
        <button class="btn-mesh" data-cmd="status">STATUS</button>
      </div>
      <div class="mesh-stream">${self.output || 'Mesh node constellation synchronized.'}</div>
    `)(this);
    root.innerHTML = '<style>' + styles + '</style>' + body;

    
      root.querySelectorAll('.btn-mesh').forEach(btn => {
        btn.addEventListener('click', () => {
          this.execute(btn.getAttribute('data-cmd'), []);
        });
      });
    
  }
}

if (!customElements.get('mesh-card')) {
  customElements.define('mesh-card', MeshCard);
}
