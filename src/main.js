import './style.css';
import { speechService } from './speech.js';
import { parseCommand } from './nlp.js';
import { shoppingStore } from './store.js';

// --- State Variables ---
let currentLang = 'en';
let isListening = false;
let activeSubstitute = null;
let hintInterval = null;

// Language code map for Speech Recognition
const LANG_MAP = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  hi: 'hi-IN'
};

// Helpful voice hint cycles per language
const VOICE_HINTS = {
  en: [
    'Add 2 bottles of milk',
    'Find organic apples',
    'Remove paper towels',
    'Find toothpaste under $5',
    'Clear list',
    'I need chocolate cookies'
  ],
  es: [
    'Agregar leche',
    'Añadir 2 paquetes de manzanas',
    'Buscar manzana por menos de 4',
    'Quitar pan',
    'Limpiar lista'
  ],
  fr: [
    'Ajouter trois bouteilles de lait',
    'Chercher pommes à moins de 3',
    'Supprimer pain',
    'Vider la liste'
  ],
  hi: [
    'दो सेब जोड़ें',
    'दूध हटाएँ',
    '5 रुपये से कम में टूथपेस्ट ढूँढें',
    'सब हटाओ',
    'ek packet cookies'
  ]
};

const UI_TEXT = {
  en: {
    tapToStart: 'Tap the microphone to start',
    listening: 'Listening...',
    trySaying: 'Try saying: ',
    added: 'Added',
    removed: 'Removed',
    cleared: 'Cleared list',
    noSearchMatch: 'No items match your search',
    foundMatches: 'Found matches in catalog',
    substituteReason: 'alternative',
    micNotSupported: 'Speech recognition is not supported in this browser. Please use Google Chrome.'
  },
  es: {
    tapToStart: 'Toca el micrófono para comenzar',
    listening: 'Escuchando...',
    trySaying: 'Prueba a decir: ',
    added: 'Agregado',
    removed: 'Eliminado',
    cleared: 'Lista limpia',
    noSearchMatch: 'Ningún artículo coincide con tu búsqueda',
    foundMatches: 'Coincidencias encontradas en el catálogo',
    substituteReason: 'alternativa',
    micNotSupported: 'El reconocimiento de voz no es compatible con este navegador. Por favor use Google Chrome.'
  },
  fr: {
    tapToStart: 'Appuyez sur le micro pour commencer',
    listening: 'Écoute en cours...',
    trySaying: 'Essayez de dire: ',
    added: 'Ajouté',
    removed: 'Retiré',
    cleared: 'Liste vidée',
    noSearchMatch: 'Aucun article ne correspond à votre recherche',
    foundMatches: 'Correspondances trouvées dans le catalogue',
    substituteReason: 'alternative',
    micNotSupported: 'La reconnaissance vocale n\'est pas prise en charge par ce navigateur. Veuillez utiliser Google Chrome.'
  },
  hi: {
    tapToStart: 'शुरू करने के लिए माइक्रोफ़ोन दबाएँ',
    listening: 'सुन रहा हूँ...',
    trySaying: 'बोल कर देखें: ',
    added: 'जोड़ा गया',
    removed: 'हटाया गया',
    cleared: 'सूची साफ की गई',
    noSearchMatch: 'कोई सामान नहीं मिला',
    foundMatches: 'कैटलॉग में सामान मिले',
    substituteReason: 'विकल्प',
    micNotSupported: 'इस ब्राउज़र में आवाज़ पहचानना उपलब्ध नहीं है। कृपया Google Chrome का उपयोग करें।'
  }
};

// --- DOM Elements ---
const micTrigger = document.getElementById('mic-trigger');
const micIcon = document.getElementById('mic-icon');
const voicePanel = document.getElementById('voice-panel');
const voiceStatus = document.getElementById('voice-status');
const voiceTranscript = document.getElementById('voice-transcript');
const voiceLoader = document.getElementById('voice-loader');
const langSelector = document.getElementById('lang-selector');
const activeList = document.getElementById('active-list');
const emptyState = document.getElementById('empty-state');
const clearListBtn = document.getElementById('clear-list-btn');

// Discovery Tab navigation elements
const discoveryTabs = document.getElementById('discovery-tabs');
const tabHistory = document.getElementById('tab-history');
const tabSearch = document.getElementById('tab-search');
const seasonalSuggestionsList = document.getElementById('seasonal-suggestions-list');
const historySuggestionsList = document.getElementById('history-suggestions-list');
const searchResultsList = document.getElementById('search-results-list');
const currentSeasonLbl = document.getElementById('current-season');

// Substitutes elements
const substituteBox = document.getElementById('substitute-box');
const subSuggestedName = document.getElementById('sub-suggested-name');
const subOriginalName = document.getElementById('sub-original-name');
const subReason = document.getElementById('sub-reason');
const subAcceptBtn = document.getElementById('sub-accept-btn');

// Toast container
const toastContainer = document.getElementById('toast-container');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  // Initialize store and list rendering
  renderList();
  renderRecommendations();
  
  // Theme cycle setup
  const themeBtn = document.getElementById('theme-btn');
  const THEMES = ['default', 'cyberpunk', 'sunset', 'light'];
  const themeLabels = {
    default: 'Emerald Midnight',
    cyberpunk: 'Cyberpunk Rose',
    sunset: 'Volcanic Amber',
    light: 'Mint Light'
  };
  
  let currentTheme = localStorage.getItem('active_theme') || 'default';
  applyTheme(currentTheme);
  
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const currentIndex = THEMES.indexOf(currentTheme);
      const nextIndex = (currentIndex + 1) % THEMES.length;
      currentTheme = THEMES[nextIndex];
      applyTheme(currentTheme);
      localStorage.setItem('active_theme', currentTheme);
      showToast(`Theme: ${themeLabels[currentTheme]}`, 'success');
    });
  }

  function applyTheme(theme) {
    THEMES.forEach(t => {
      if (t !== 'default') {
        document.body.classList.remove(`theme-${t}`);
      }
    });
    if (theme !== 'default') {
      document.body.classList.add(`theme-${theme}`);
    }
  }
  
  // Rotate hints
  cycleHints();
  hintInterval = setInterval(cycleHints, 6000);
  
  // Event listeners
  micTrigger.addEventListener('click', toggleListening);
  clearListBtn.addEventListener('click', handleClearList);
  subAcceptBtn.addEventListener('click', acceptSubstitute);
  
  // Bind tab switching
  discoveryTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });
  
  // Set up language selector clicks
  langSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('.lang-btn');
    if (!btn || btn.classList.contains('active')) return;
    
    // Switch active lang style
    langSelector.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    currentLang = btn.dataset.lang;
    
    // Stop listening if language changes
    if (isListening) {
      stopListeningState();
    }
    
    // Reset and rotate hints immediately
    cycleHints();
    
    // Reset voice status text
    voiceStatus.textContent = UI_TEXT[currentLang].tapToStart;
    
    showToast(`Language set to ${btn.textContent}`, 'success');
  });

  // Subscribe to store updates
  shoppingStore.subscribe(({ list }) => {
    renderList();
    renderRecommendations();
  });
  
  // Display initial microphone support check
  if (!speechService.isSupported()) {
    showToast(UI_TEXT[currentLang].micNotSupported, 'error');
    voiceStatus.textContent = 'Speech not supported';
    voiceTranscript.textContent = 'Please use a desktop browser like Chrome.';
    micTrigger.disabled = true;
    micTrigger.style.opacity = 0.5;
  }
});

// --- Speech & Voice Flow Controls ---

function toggleListening() {
  if (isListening) {
    stopListeningState();
  } else {
    startListeningState();
  }
}

function startListeningState() {
  isListening = true;
  voicePanel.classList.add('listening');
  micIcon.className = 'fa-solid fa-square'; // Show a stop icon
  voiceStatus.textContent = UI_TEXT[currentLang].listening;
  voiceTranscript.textContent = '...';
  voiceTranscript.classList.add('interim');
  hideSubstituteBanner();
  
  // Hide loading state
  voiceLoader.style.display = 'none';

  speechService.start(LANG_MAP[currentLang], {
    onResult: (result) => {
      if (result.final) {
        processSpeechText(result.final);
      } else if (result.interim) {
        voiceTranscript.textContent = `"${result.interim}"`;
        voiceTranscript.classList.add('interim');
      }
    },
    onError: (errMsg) => {
      showToast(errMsg, 'error');
      stopListeningState();
    },
    onStart: () => {
      console.log('Speech recognition service active');
    },
    onEnd: () => {
      // Auto toggle mic UI if it stops naturally (e.g. browser times out)
      if (isListening) {
        stopListeningState();
      }
    }
  });
}

function stopListeningState() {
  isListening = false;
  voicePanel.classList.remove('listening');
  micIcon.className = 'fa-solid fa-microphone';
  voiceStatus.textContent = UI_TEXT[currentLang].tapToStart;
  
  speechService.stop();
  cycleHints();
}

/**
 * Handle voice processing state and command matching
 */
function processSpeechText(text) {
  // Show loader while parsing and executing
  voiceLoader.style.display = 'flex';
  voiceTranscript.textContent = `"${text}"`;
  voiceTranscript.classList.remove('interim');
  
  // Add a minor artificial delay for human feel / loading feedback
  setTimeout(() => {
    try {
      const command = parseCommand(text, currentLang);
      executeCommand(command);
    } catch (e) {
      console.error(e);
      showToast('Error processing command', 'error');
    } finally {
      voiceLoader.style.display = 'none';
      stopListeningState();
    }
  }, 750);
}

/**
 * Maps NLP intents to store operations
 */
function executeCommand(command) {
  console.log('Executing voice command:', command);
  const { intent, item, quantity, unit, priceLimit } = command;

  switch (intent) {
    case 'ADD':
      if (!item) return;
      const addResult = shoppingStore.addItem(item, quantity, unit);
      if (addResult) {
        const itemLabel = `${quantity} ${unit ? unit + ' ' : ''}${addResult.item.name}`;
        showToast(`${UI_TEXT[currentLang].added}: ${itemLabel}`, 'success');
        
        // Trigger smart substitute check
        checkSubstitute(addResult.item);
      }
      break;

    case 'REMOVE':
      if (!item) return;
      const removedItem = shoppingStore.removeItem(item);
      if (removedItem) {
        showToast(`${UI_TEXT[currentLang].removed}: ${removedItem.name}`, 'success');
      } else {
        showToast(`Could not find "${item}" in list`, 'error');
      }
      break;

    case 'SEARCH':
      if (!item) return;
      const results = shoppingStore.searchCatalog(item, priceLimit);
      if (results.length > 0) {
        showToast(`${UI_TEXT[currentLang].foundMatches} (${results.length})`, 'success');
        renderSearchResults(results);
      } else {
        const priceLabel = priceLimit ? ` under $${priceLimit}` : '';
        showToast(`${UI_TEXT[currentLang].noSearchMatch}: "${item}"${priceLabel}`, 'error');
        hideSearchResults();
      }
      break;

    case 'CLEAR':
      handleClearList();
      break;

    case 'HELP':
      // Open help instructions modal or toast
      showToast('Commands: Add [item], Remove [item], Find [item] under [price]', 'success');
      break;

    default:
      showToast('Unrecognized command pattern. Try adding items.', 'error');
      break;
  }
}

// --- Tab Switching Logic ---

function switchTab(tabId) {
  const buttons = discoveryTabs.querySelectorAll('.tab-btn');
  const panes = document.querySelectorAll('.tab-pane');
  
  buttons.forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  panes.forEach(pane => {
    if (pane.id === `pane-${tabId}`) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });
}

// --- UI Rendering Functions ---

/**
 * Render the main shopping list, grouped automatically by category
 */
function renderList() {
  const listItems = shoppingStore.list;
  
  if (listItems.length === 0) {
    emptyState.style.display = 'flex';
    activeList.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  activeList.style.display = 'block';
  activeList.innerHTML = '';

  // Group by category
  const groups = {};
  listItems.forEach(item => {
    if (!groups[item.category]) {
      groups[item.category] = [];
    }
    groups[item.category].push(item);
  });

  // Render each group category
  for (const [category, items] of Object.entries(groups)) {
    const groupSection = document.createElement('div');
    groupSection.className = 'list-group';
    
    // Group Header
    const groupHeader = document.createElement('div');
    groupHeader.className = 'group-header';
    groupHeader.innerHTML = `
      <span>${category}</span>
      <span class="group-badge">${items.length}</span>
    `;
    groupSection.appendChild(groupHeader);

    // Group items wrapper
    const itemsWrapper = document.createElement('div');
    itemsWrapper.className = 'shopping-items-list';

    items.forEach(item => {
      const tile = document.createElement('div');
      tile.className = `item-tile ${item.checked ? 'checked' : ''}`;
      tile.dataset.id = item.id;
      
      const qtyText = item.unit ? `${item.quantity} ${item.unit}` : `${item.quantity}`;

      tile.innerHTML = `
        <div class="item-left">
          <div class="checkbox-custom" role="checkbox" aria-checked="${item.checked}">
            <i class="fa-solid fa-check"></i>
          </div>
          <div class="item-name-wrap">
            <span class="item-name">${item.name}</span>
            <span class="item-qty-lbl">${qtyText}</span>
          </div>
        </div>
        <div class="item-right">
          <div class="qty-controls">
            <button class="qty-btn dec-qty-btn" title="Decrease quantity"><i class="fa-solid fa-minus"></i></button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn inc-qty-btn" title="Increase quantity"><i class="fa-solid fa-plus"></i></button>
          </div>
          <button class="delete-btn item-del-btn" title="Remove item"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      `;

      // Event bindings for tile controls
      tile.querySelector('.checkbox-custom').addEventListener('click', () => {
        shoppingStore.toggleItemChecked(item.id);
      });

      tile.querySelector('.inc-qty-btn').addEventListener('click', () => {
        shoppingStore.modifyItemQuantity(item.id, item.quantity + 1);
      });

      tile.querySelector('.dec-qty-btn').addEventListener('click', () => {
        if (item.quantity > 1) {
          shoppingStore.modifyItemQuantity(item.id, item.quantity - 1);
        } else {
          shoppingStore.removeItemById(item.id);
          showToast(`Removed: ${item.name}`, 'success');
        }
      });

      tile.querySelector('.item-del-btn').addEventListener('click', () => {
        shoppingStore.removeItemById(item.id);
        showToast(`Removed: ${item.name}`, 'success');
      });

      itemsWrapper.appendChild(tile);
    });

    groupSection.appendChild(itemsWrapper);
    activeList.appendChild(groupSection);
  }
}

/**
 * Render history recommendations & seasonal suggestions
 */
function renderRecommendations() {
  // 1. History based suggestions
  const historyRecs = shoppingStore.getHistoryRecommendations();
  if (historyRecs.length > 0) {
    tabHistory.style.display = 'block';
    historySuggestionsList.innerHTML = '';
    
    historyRecs.forEach(rec => {
      const div = document.createElement('div');
      div.className = 'suggestion-item';
      div.innerHTML = `
        <div class="suggest-info">
          <span class="suggest-name">${rec.name}</span>
          <span class="suggest-reason">${rec.reason}</span>
        </div>
        <button class="add-prod-btn" title="Add item"><i class="fa-solid fa-plus"></i></button>
      `;
      
      div.querySelector('.add-prod-btn').addEventListener('click', () => {
        shoppingStore.addItem(rec.name);
        showToast(`${UI_TEXT[currentLang].added}: ${rec.name}`, 'success');
      });
      
      historySuggestionsList.appendChild(div);
    });
  } else {
    tabHistory.style.display = 'none';
    // If we are currently viewing history, switch back to seasonal
    const activeTabBtn = discoveryTabs.querySelector('.tab-btn.active');
    if (activeTabBtn && activeTabBtn.dataset.tab === 'history') {
      switchTab('seasonal');
    }
  }

  // 2. Seasonal suggestions
  const seasonalData = shoppingStore.getSeasonalRecommendations();
  if (currentSeasonLbl) currentSeasonLbl.textContent = seasonalData.season;
  seasonalSuggestionsList.innerHTML = '';
  
  seasonalData.items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'suggestion-item';
    div.innerHTML = `
      <div class="suggest-info">
        <span class="suggest-name">${item.name}</span>
        <span class="suggest-reason">Fresh in ${seasonalData.season} • $${item.price}</span>
      </div>
      <button class="add-prod-btn" title="Add item"><i class="fa-solid fa-plus"></i></button>
    `;
    
    div.querySelector('.add-prod-btn').addEventListener('click', () => {
      shoppingStore.addItem(item.name);
      showToast(`${UI_TEXT[currentLang].added}: ${item.name}`, 'success');
    });
    
    seasonalSuggestionsList.appendChild(div);
  });
}

/**
 * Render search results catalog panel inside Tab Search
 */
function renderSearchResults(results) {
  tabSearch.style.display = 'block';
  searchResultsList.innerHTML = '';
  
  // Create a sub-header inside search pane with a close button
  const headerDiv = document.createElement('div');
  headerDiv.className = 'group-header';
  headerDiv.style.marginBottom = '1rem';
  headerDiv.innerHTML = `
    <span>Matches Found (${results.length})</span>
    <button class="clear-btn" id="close-search-btn" style="padding: 2px 8px; border-radius: 4px; font-size: 0.75rem;"><i class="fa-solid fa-xmark"></i> Dismiss</button>
  `;
  searchResultsList.appendChild(headerDiv);
  headerDiv.querySelector('#close-search-btn').addEventListener('click', hideSearchResults);
  
  results.forEach(product => {
    const div = document.createElement('div');
    div.className = 'product-tile';
    div.innerHTML = `
      <div class="prod-details">
        <span class="prod-name">${product.name}</span>
        <span class="prod-meta">${product.brand} • ${product.size} • ${product.category}</span>
        <span class="prod-price">$${product.price.toFixed(2)}</span>
      </div>
      <button class="add-prod-btn" title="Add to list"><i class="fa-solid fa-plus"></i></button>
    `;
    
    div.querySelector('.add-prod-btn').addEventListener('click', () => {
      shoppingStore.addItem(product.name);
      showToast(`${UI_TEXT[currentLang].added}: ${product.name}`, 'success');
    });
    
    searchResultsList.appendChild(div);
  });

  // Switch to Search tab
  switchTab('search');

  // Smooth scroll into view
  document.getElementById('discovery-hub').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideSearchResults() {
  tabSearch.style.display = 'none';
  switchTab('seasonal');
}

// --- Substitutes Handlers ---

function checkSubstitute(item) {
  const sub = shoppingStore.getSubstitute(item.name);
  if (sub) {
    activeSubstitute = {
      originalId: item.id,
      originalName: item.name,
      suggestedName: sub.name,
      reason: sub.reason
    };
    
    // Display the banner
    subOriginalName.textContent = item.name;
    subSuggestedName.textContent = sub.name;
    subReason.textContent = sub.reason;
    substituteBox.style.display = 'block';
  } else {
    hideSubstituteBanner();
  }
}

function acceptSubstitute() {
  if (!activeSubstitute) return;
  const { originalId, originalName, suggestedName } = activeSubstitute;
  
  // Remove old item
  shoppingStore.removeItemById(originalId);
  // Add substitute
  shoppingStore.addItem(suggestedName);
  
  showToast(`Swapped "${originalName}" for "${suggestedName}"`, 'success');
  hideSubstituteBanner();
}

function hideSubstituteBanner() {
  substituteBox.style.display = 'none';
  activeSubstitute = null;
}

// --- General List Handlers ---

function handleClearList() {
  if (shoppingStore.list.length > 0) {
    shoppingStore.clearList();
    showToast(UI_TEXT[currentLang].cleared, 'success');
    hideSubstituteBanner();
  }
}

// --- Helper Functions ---

function cycleHints() {
  const list = VOICE_HINTS[currentLang] || VOICE_HINTS.en;
  const randomHint = list[Math.floor(Math.random() * list.length)];
  voiceTranscript.textContent = `"${UI_TEXT[currentLang].trySaying}${randomHint}"`;
  voiceTranscript.classList.remove('interim');
}

/**
 * Toast feedback notification
 */
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const icon = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
  toast.innerHTML = `<i class="${icon}"></i> <span>${message}</span>`;
  
  toastContainer.appendChild(toast);
  
  // Remove after animation completes
  setTimeout(() => {
    toast.remove();
  }, 3000);
}
