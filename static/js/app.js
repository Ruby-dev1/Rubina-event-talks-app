document.addEventListener('DOMContentLoaded', () => {
  // UI Elements
  const refreshBtn = document.getElementById('refresh-btn');
  const spinner = document.getElementById('spinner');
  const searchInput = document.getElementById('search-input');
  const filterChipsContainer = document.getElementById('filter-chips');
  const statusContainer = document.getElementById('status-container');
  const releaseGrid = document.getElementById('release-grid');
  
  // Tweet Bar Elements
  const tweetBar = document.getElementById('tweet-bar');
  const selectedPreview = document.getElementById('selected-preview');
  const cancelSelectionBtn = document.getElementById('cancel-selection');
  const tweetBtn = document.getElementById('tweet-btn');

  let releaseUpdates = []; // Stored structured updates
  let selectedUpdateText = '';
  let selectedUpdateLink = '';
  let activeFilter = 'all';

  // Fetch Release Notes
  async function fetchReleaseNotes() {
    showLoading(true);
    showStatus(null);
    clearSelection();
    
    try {
      const response = await fetch('/api/release-notes');
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch release notes.');
      }
      
      // Store and parse updates
      releaseUpdates = processFeedEntries(data.entries);
      renderUpdates();
    } catch (err) {
      showStatus(err.message, 'error');
      releaseGrid.innerHTML = '';
    } finally {
      showLoading(false);
    }
  }

  // Parse HTML entries into structured sub-updates
  function processFeedEntries(entries) {
    const processed = [];
    
    entries.forEach((entry, entryIndex) => {
      // Create a temporary element to parse HTML
      const parserDiv = document.createElement('div');
      parserDiv.innerHTML = entry.content;
      
      const children = Array.from(parserDiv.childNodes);
      let currentSection = null;
      const entrySections = [];

      children.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.tagName === 'H3') {
            if (currentSection) {
              entrySections.push(currentSection);
            }
            currentSection = {
              type: node.textContent.trim(),
              htmlContent: '',
              textContent: ''
            };
          } else {
            if (currentSection) {
              currentSection.htmlContent += node.outerHTML;
              currentSection.textContent += node.textContent + ' ';
            } else {
              // Sometimes feed content starts directly with p without h3 header
              currentSection = {
                type: 'Update',
                htmlContent: node.outerHTML,
                textContent: node.textContent + ' '
              };
            }
          }
        }
      });
      
      if (currentSection) {
        entrySections.push(currentSection);
      }

      // If no sections were parsed, treat entire block as one update
      if (entrySections.length === 0 && entry.content.trim()) {
        entrySections.push({
          type: 'Update',
          htmlContent: entry.content,
          textContent: parserDiv.textContent
        });
      }

      entrySections.forEach((section, secIndex) => {
        processed.push({
          id: `update-${entryIndex}-${secIndex}`,
          date: entry.title,
          link: entry.link,
          type: section.type, // Feature, Announcement, Issue etc.
          html: section.htmlContent,
          rawText: section.textContent.replace(/\s+/g, ' ').trim()
        });
      });
    });

    return processed;
  }

  // Render processed updates with search & filter applied
  function renderUpdates() {
    const searchQuery = searchInput.value.toLowerCase().trim();
    
    // Filter updates
    const filtered = releaseUpdates.filter(update => {
      const matchesFilter = activeFilter === 'all' || 
        (activeFilter === 'Issue' && (update.type === 'Issue' || update.type === 'Deprecation')) ||
        update.type === activeFilter;
        
      const matchesSearch = !searchQuery || 
        update.date.toLowerCase().includes(searchQuery) ||
        update.type.toLowerCase().includes(searchQuery) ||
        update.rawText.toLowerCase().includes(searchQuery);
        
      return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
      releaseGrid.innerHTML = `
        <div class="status-container error" style="background: rgba(255,255,255,0.02); border-color: var(--border-color); color: var(--text-secondary); text-align: center;">
          No release updates found matching your criteria.
        </div>
      `;
      return;
    }

    // Build the updates list
    releaseGrid.innerHTML = filtered.map(update => {
      const typeClass = update.type.toLowerCase();
      return `
        <div class="release-card" data-id="${update.id}" id="${update.id}">
          <div class="card-header">
            <span class="card-date">${update.date}</span>
            <div class="select-indicator"></div>
          </div>
          <div class="update-section ${typeClass}">
            <h3>${update.type}</h3>
            <div>${update.html}</div>
          </div>
        </div>
      `;
    }).join('');

    // Attach click events
    document.querySelectorAll('.release-card').forEach(card => {
      card.addEventListener('click', () => {
        const updateId = card.getAttribute('data-id');
        const update = releaseUpdates.find(u => u.id === updateId);
        if (update) {
          selectUpdate(update, card);
        }
      });
    });
  }

  // Handle Card Selection
  function selectUpdate(update, cardElement) {
    const isAlreadySelected = cardElement.classList.contains('selected');
    
    // Clear all previous selections
    document.querySelectorAll('.release-card').forEach(c => c.classList.remove('selected'));
    
    if (isAlreadySelected) {
      clearSelection();
    } else {
      cardElement.classList.add('selected');
      selectedUpdateText = `BigQuery ${update.type} (${update.date}): ${update.rawText}`;
      selectedUpdateLink = update.link;
      
      // Limit tweet preview characters
      selectedPreview.textContent = `[${update.type}] ${update.rawText}`;
      
      // Show action bar
      tweetBar.classList.remove('hidden');
    }
  }

  function clearSelection() {
    document.querySelectorAll('.release-card').forEach(c => c.classList.remove('selected'));
    tweetBar.classList.add('hidden');
    selectedUpdateText = '';
    selectedUpdateLink = '';
  }

  // Tweet Handler
  function handleTweet() {
    if (!selectedUpdateText) return;
    
    // Construct tweet text (keeping under Twitter character limit)
    let text = selectedUpdateText;
    const maxLen = 240; // Allow room for link
    if (text.length > maxLen) {
      text = text.substring(0, maxLen) + '...';
    }
    
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(selectedUpdateLink)}&hashtags=BigQuery,GoogleCloud`;
    window.open(tweetUrl, '_blank', 'width=550,height=420');
  }

  // UI Helpers
  function showLoading(isLoading) {
    if (isLoading) {
      spinner.classList.remove('hidden');
      refreshBtn.disabled = true;
      refreshBtn.querySelector('.btn-text').textContent = 'Loading...';
    } else {
      spinner.classList.add('hidden');
      refreshBtn.disabled = false;
      refreshBtn.querySelector('.btn-text').textContent = 'Refresh Feed';
    }
  }

  function showStatus(message, type = 'info') {
    if (!message) {
      statusContainer.className = 'status-container hidden';
      statusContainer.textContent = '';
      return;
    }
    
    statusContainer.className = `status-container ${type}`;
    statusContainer.textContent = message;
  }

  // Filter Event Listeners
  filterChipsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('chip')) {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      e.target.classList.add('active');
      activeFilter = e.target.getAttribute('data-type');
      renderUpdates();
      clearSelection();
    }
  });

  // Search Event Listener
  searchInput.addEventListener('input', () => {
    renderUpdates();
    clearSelection();
  });

  // Setup Event Listeners
  refreshBtn.addEventListener('click', fetchReleaseNotes);
  cancelSelectionBtn.addEventListener('click', clearSelection);
  tweetBtn.addEventListener('click', handleTweet);

  // Initial Fetch on load
  fetchReleaseNotes();
});
