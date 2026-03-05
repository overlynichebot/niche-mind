// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab + '-tab').classList.remove('hidden');
  });
});

// Open mindmap
document.getElementById('openMindmap').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('mindmap.html') });
});

// Add todo
document.getElementById('addTodo').addEventListener('click', async () => {
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  if (!text) return;
  
  await Storage.addNode({
    type: 'todo',
    content: text,
    done: false
  });
  
  input.value = '';
  loadRecent();
});

// Add link
document.getElementById('addLink').addEventListener('click', async () => {
  const titleInput = document.getElementById('linkTitle');
  const urlInput = document.getElementById('linkUrl');
  const url = urlInput.value.trim();
  if (!url) return;
  
  await Storage.addNode({
    type: 'link',
    content: titleInput.value.trim() || url,
    url: url
  });
  
  titleInput.value = '';
  urlInput.value = '';
  loadRecent();
});

// Save current page
document.getElementById('saveCurrentPage').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    await Storage.addNode({
      type: 'link',
      content: tab.title || tab.url,
      url: tab.url
    });
    loadRecent();
  }
});

// Add note
document.getElementById('addNote').addEventListener('click', async () => {
  const input = document.getElementById('noteInput');
  const text = input.value.trim();
  if (!text) return;
  
  await Storage.addNode({
    type: 'note',
    content: text
  });
  
  input.value = '';
  loadRecent();
});

// Load recent items
async function loadRecent() {
  const nodes = await Storage.getNodes();
  const recent = nodes.slice(-5).reverse();
  const list = document.getElementById('recentList');
  
  list.innerHTML = recent.map(node => `
    <li>
      <span class="type-icon type-${node.type}"></span>
      <span class="content">${escapeHtml(node.content.substring(0, 40))}${node.content.length > 40 ? '...' : ''}</span>
    </li>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Load on open
loadRecent();

// Enter key handlers
document.getElementById('todoInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') document.getElementById('addTodo').click();
});
