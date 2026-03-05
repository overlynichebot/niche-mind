let cy = null;
let selectedNodes = [];

// Color scheme for node types - softer, Notion-like colors
const typeColors = {
  todo: '#fd7e14',   // soft orange
  link: '#4dabf7',   // soft blue
  note: '#51cf66',   // soft green
  idea: '#be4bdb'    // soft purple
};

const typeBgColors = {
  todo: '#fff4e6',   // light orange bg
  link: '#e7f5ff',   // light blue bg
  note: '#ebfbee',   // light green bg
  idea: '#f8f0fc'    // light purple bg
};

const typeIcons = {
  todo: '☐',
  link: '🔗',
  note: '📝',
  idea: '💡'
};

// Initialize the graph
async function initGraph() {
  const nodes = await Storage.getNodes();
  const edges = await Storage.getEdges();

  const cyNodes = nodes.map(n => ({
    data: {
      id: n.id,
      label: n.content.length > 20 ? n.content.substring(0, 20) + '...' : n.content,
      fullContent: n.content,
      type: n.type,
      url: n.url,
      done: n.done,
      raw: n
    }
  }));

  const cyEdges = edges.map(e => ({
    data: {
      id: e.id,
      source: e.source,
      target: e.target
    }
  }));

  cy = cytoscape({
    container: document.getElementById('graph'),
    elements: [...cyNodes, ...cyEdges],
    style: [
      {
        selector: 'node',
        style: {
          'background-color': ele => typeBgColors[ele.data('type')] || '#f7f6f3',
          'border-color': ele => typeColors[ele.data('type')] || '#2eaadc',
          'border-width': 1.5,
          'label': 'data(label)',
          'color': '#37352f',
          'font-size': '13px',
          'text-valign': 'center',
          'text-halign': 'center',
          'width': 'label',
          'height': 'label',
          'padding': '12px',
          'shape': 'round-rectangle',
          'text-wrap': 'wrap',
          'text-max-width': '140px',
          'font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
        }
      },
      {
        selector: 'node:selected',
        style: {
          'border-width': 2,
          'border-color': '#2eaadc',
          'shadow-blur': 8,
          'shadow-color': 'rgba(46, 170, 220, 0.3)',
          'shadow-offset-y': 2
        }
      },
      {
        selector: 'edge',
        style: {
          'width': 1.5,
          'line-color': '#d3d1cb',
          'target-arrow-color': '#d3d1cb',
          'target-arrow-shape': 'triangle',
          'curve-style': 'bezier',
          'arrow-scale': 0.8
        }
      },
      {
        selector: 'edge:selected',
        style: {
          'line-color': '#2eaadc',
          'target-arrow-color': '#2eaadc'
        }
      }
    ],
    layout: {
      name: 'cose',
      padding: 50,
      nodeRepulsion: 8000,
      idealEdgeLength: 100,
      animate: true
    },
    minZoom: 0.1,
    maxZoom: 3,
    wheelSensitivity: 0.3
  });

  // Click handler for connect mode
  cy.on('tap', 'node', async (evt) => {
    const node = evt.target;
    
    if (document.getElementById('connectMode').checked) {
      selectedNodes.push(node);
      
      if (selectedNodes.length === 2) {
        const [n1, n2] = selectedNodes;
        if (n1.id() !== n2.id()) {
          await Storage.addEdge(n1.id(), n2.id());
          cy.add({
            data: {
              id: 'edge_' + Date.now(),
              source: n1.id(),
              target: n2.id()
            }
          });
        }
        selectedNodes = [];
        cy.nodes().removeClass('highlight');
      } else {
        node.addClass('highlight');
      }
    } else {
      showNodeDetails(node.data());
    }
  });

  // Click on background to deselect
  cy.on('tap', (evt) => {
    if (evt.target === cy) {
      hideNodeDetails();
      selectedNodes = [];
      document.getElementById('connectMode').checked = false;
    }
  });

  // Double click to open links
  cy.on('dbltap', 'node', (evt) => {
    const data = evt.target.data();
    if (data.url) {
      window.open(data.url, '_blank');
    }
  });

  updateStats();
}

// Show node details in sidebar
function showNodeDetails(data) {
  const section = document.getElementById('selectedSection');
  const info = document.getElementById('selectedInfo');
  
  section.classList.remove('hidden');
  
  let html = `
    <div class="type">${typeIcons[data.type]} ${data.type}</div>
    <div class="content">${escapeHtml(data.fullContent)}</div>
  `;
  
  if (data.url) {
    html += `<a href="${data.url}" target="_blank" class="url">${data.url.substring(0, 50)}${data.url.length > 50 ? '...' : ''}</a>`;
  }
  
  info.innerHTML = html;
  info.dataset.nodeId = data.id;
}

function hideNodeDetails() {
  document.getElementById('selectedSection').classList.add('hidden');
}

// Add new node
async function addNode() {
  const type = document.getElementById('nodeType').value;
  const content = document.getElementById('nodeContent').value.trim();
  const url = document.getElementById('nodeUrl').value.trim();
  
  if (!content) return;
  
  const nodeData = { type, content };
  if (type === 'link' && url) nodeData.url = url;
  
  const newNode = await Storage.addNode(nodeData);
  
  cy.add({
    data: {
      id: newNode.id,
      label: content.length > 20 ? content.substring(0, 20) + '...' : content,
      fullContent: content,
      type: type,
      url: url,
      raw: newNode
    },
    position: { x: cy.width() / 2, y: cy.height() / 2 }
  });
  
  // Clear inputs
  document.getElementById('nodeContent').value = '';
  document.getElementById('nodeUrl').value = '';
  
  updateStats();
  
  // Run layout to position new node
  cy.layout({
    name: 'cose',
    padding: 50,
    animate: true,
    fit: false
  }).run();
}

// Delete selected node
document.getElementById('deleteNodeBtn').addEventListener('click', async () => {
  const info = document.getElementById('selectedInfo');
  const nodeId = info.dataset.nodeId;
  
  if (!nodeId) return;
  
  await Storage.deleteNode(nodeId);
  cy.getElementById(nodeId).remove();
  
  hideNodeDetails();
  updateStats();
});

// Type selector change
document.getElementById('nodeType').addEventListener('change', (e) => {
  const urlInput = document.getElementById('nodeUrl');
  if (e.target.value === 'link') {
    urlInput.classList.remove('hidden');
  } else {
    urlInput.classList.add('hidden');
  }
});

// Add node button
document.getElementById('addNodeBtn').addEventListener('click', addNode);

// Enter key on inputs
document.getElementById('nodeContent').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addNode();
});

// Fit view
document.getElementById('fitBtn').addEventListener('click', () => {
  cy.fit(cy.elements, 50);
});

// Export data
document.getElementById('exportBtn').addEventListener('click', async () => {
  const data = await Storage.exportData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `nichemind-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
});

// Import data
document.getElementById('importBtn').addEventListener('click', () => {
  document.getElementById('importFile').click();
});

document.getElementById('importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  const text = await file.text();
  try {
    const data = JSON.parse(text);
    await Storage.importData(data);
    
    // Reload graph
    cy.elements().remove();
    await initGraph();
  } catch (err) {
    alert('Invalid backup file');
  }
});

function updateStats() {
  const nodes = cy.nodes().length;
  const edges = cy.edges().length;
  document.getElementById('nodeCount').textContent = `${nodes} item${nodes !== 1 ? 's' : ''}`;
  document.getElementById('edgeCount').textContent = `${edges} link${edges !== 1 ? 's' : ''}`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize on load
initGraph();
