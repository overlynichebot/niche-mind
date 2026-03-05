const Storage = {
  async getNodes() {
    const result = await chrome.storage.local.get('nodes');
    return result.nodes || [];
  },

  async getEdges() {
    const result = await chrome.storage.local.get('edges');
    return result.edges || [];
  },

  async addNode(node) {
    const nodes = await this.getNodes();
    const newNode = {
      id: 'node_' + Date.now(),
      createdAt: Date.now(),
      ...node
    };
    nodes.push(newNode);
    await chrome.storage.local.set({ nodes });
    return newNode;
  },

  async updateNode(id, updates) {
    const nodes = await this.getNodes();
    const idx = nodes.findIndex(n => n.id === id);
    if (idx !== -1) {
      nodes[idx] = { ...nodes[idx], ...updates };
      await chrome.storage.local.set({ nodes });
    }
  },

  async deleteNode(id) {
    let nodes = await this.getNodes();
    nodes = nodes.filter(n => n.id !== id);
    await chrome.storage.local.set({ nodes });
    
    // Clean up edges
    let edges = await this.getEdges();
    edges = edges.filter(e => e.source !== id && e.target !== id);
    await chrome.storage.local.set({ edges });
  },

  async addEdge(source, target) {
    const edges = await this.getEdges();
    // Check if edge already exists
    const exists = edges.some(e => 
      (e.source === source && e.target === target) ||
      (e.source === target && e.target === source)
    );
    if (exists) return null;
    
    const newEdge = {
      id: 'edge_' + Date.now(),
      source,
      target,
      createdAt: Date.now()
    };
    edges.push(newEdge);
    await chrome.storage.local.set({ edges });
    return newEdge;
  },

  async deleteEdge(id) {
    let edges = await this.getEdges();
    edges = edges.filter(e => e.id !== id);
    await chrome.storage.local.set({ edges });
  },

  async exportData() {
    const nodes = await this.getNodes();
    const edges = await this.getEdges();
    return { nodes, edges, exportedAt: Date.now() };
  },

  async importData(data) {
    if (data.nodes) await chrome.storage.local.set({ nodes: data.nodes });
    if (data.edges) await chrome.storage.local.set({ edges: data.edges });
  },

  async clearAll() {
    await chrome.storage.local.remove(['nodes', 'edges']);
  }
};
