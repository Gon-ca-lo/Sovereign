  // ======================== //
 // === OPEN & LOAD DATA === //
// ======================== //

async function openModalLeft(btnId, title = 'ModalLeft') {
  const modalLeft = document.getElementById('modalLeft');
  if (!modalLeft) return;

  // auto-derive json filename from btn ID
  // e.g.: research-btn → research.json
  const jsonFile = btnId.replace(/-btn$/, '');

  // reset data
  document.querySelector('.modalLeft-title').textContent = 'Loading...';
  document.getElementById('modalLeft-sidebar').style.display = 'none';
  document.getElementById('modalLeft-footer').style.display = 'none';
  document.getElementById('modalLeft-content').innerHTML = '<p class="loading">Loading...</p>';

  modalLeft.classList.add('active');

  try {
    const response = await fetch(`data/${jsonFile}`);
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${jsonFile}`);

    const data = await response.json();

    window.currentModalLeftData = data; //update data with active cat

    // title
    document.querySelector('.modalLeft-title').textContent = data.title || title;

    // sidebar
    const sidebar = document.getElementById('modalLeft-sidebar');
    const catsList = document.getElementById('modalLeft-cats');
    catsList.innerHTML = '';

    if (data.showSidebar && data.categories?.length > 0) {
      sidebar.style.display = 'block';

      data.categories.forEach(cat => {
        const li = document.createElement('li');
        li.className = 'category-item' + (cat.active ? ' active' : '');
        li.textContent = cat.label;
        li.dataset.category = cat.id;
        catsList.appendChild(li);
      });
    } else {
      sidebar.style.display = 'none';
    }

    // footer toggles
    const footer = document.getElementById('modalLeft-footer');
    footer.innerHTML = '';

    if (data.footerToggles?.length > 0) {
      footer.style.display = 'flex';
      data.footerToggles.forEach(tog => {
        const btn = document.createElement('button');
        btn.className = 'toggle-btn' + (tog.active ? ' active' : '');
        btn.textContent = tog.label;
        footer.appendChild(btn);
      });
    } else {
      footer.style.display = 'none';
    }

    // load initial content (active cat or first one)
    const contentArea = document.getElementById('modalLeft-content');
    const activeCat = data.categories?.find(c => c.active) || data.categories?.[0];

    if (activeCat) {
      if (activeCat.content.placeholder) {
        contentArea.innerHTML = `<p class="placeholder">${activeCat.content.text}</p>`;
      } 
      else if (activeCat.content.subcategories) {
        let html = '';
        activeCat.content.subcategories.forEach(sub => {
          html += `
            <div class="subcategory">
              <h4>${sub.title}</h4>
              <p>${sub.items.join(' • ') || 'No items yet'}</p>
            </div>
          `;
        });
        contentArea.innerHTML = html;
      } 
      // handle metrics structure (btn-name.json)
      else if (activeCat.content.metrics) {
        let html = '<div class="metrics-grid">';
        activeCat.content.metrics.forEach(metric => {
          html += `
            <div class="metric-card">
              <h4>${metric.title}</h4>
              ${metric.visual ? `<div class="visual-placeholder">${metric.visual}</div>` : ''}
              <p class="stats">${metric.stats || ''}</p>
              <p class="issues"><strong>Issues:</strong> ${metric.issues || 'None reported'}</p>
              ${metric.decisionBtn ? `<button class="cta-btn">${metric.decisionBtn}</button>` : ''}
            </div>
          `;
        });
        html += '</div>';
        contentArea.innerHTML = html;
      } 
      else {
        contentArea.innerHTML = '<p>No content available</p>';
      }
    } else {
      contentArea.innerHTML = '<p class="placeholder">No categories defined</p>';
    }

  } catch (err) {
    console.error('ModalLeft load error:', err);
    document.getElementById('modalLeft-content').innerHTML = '<p>Error loading content</p>';
  }
}

// bind click to ALL relevant buttons
document.querySelectorAll(
  '#character-btn, #faction-btn, ' +
  '#research-btn, #production-btn, #resources-btn, #politics-btn, ' +
  '#diplomacy-btn, #security-btn, #underworld-btn, #expeditions-btn, #decisions-btn, ' +
  '#mods-btn, #settings-btn, #help-btn, ' +
  '#inbox-btn, #news-btn, #store-btn'
  // Add any future IDs/classes here, separated by comma
).forEach(btn => {
  btn.addEventListener('click', () => {
    const btnId = btn.id;
    const cleanId = btnId.replace(/-btn$/, ''); // remove -btn suffix if present

    // auto-derive JSON file name
    const jsonFile = `${cleanId}.json`;

    // use button title or cleaned ID as fallback title
    const displayTitle = btn.title || cleanId.charAt(0).toUpperCase() + cleanId.slice(1);

    openModalLeft(jsonFile, displayTitle);
  });
});





  // ============= //
 // === CLOSE === //
// ============= //

// X = close
document.getElementById('modalLeft-close').addEventListener('click', (event) => {
  const modalLeft = document.getElementById('modalLeft');
  if (modalLeft) {
    modalLeft.classList.remove('active');
    console.log("ModalLeft closed via close button:", event.type, event.target.className);
  }
});

// click outside = close


// ESC = close
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' || event.key === 'Esc') {
    const modalLeft = document.querySelector('#modalLeft.active');
    if (modalLeft) {
      modalLeft.classList.remove('active');
      console.log("ModalLeft closed via ESC key:", event.type, event.key);
    }
  }
});





  // ============ //
 // === BTNs === //
// ============ //

// help btn
document.getElementById('modalLeft-help')?.addEventListener('click', () => {
  alert('Help / tooltip / modalLeft info coming soon');
});

// cats & subcats
document.getElementById('modalLeft').addEventListener('click', (event) => {
  const item = event.target.closest('.category-item');
  if (!item) return;

  // Get category ID from data attribute
  const categoryId = item.dataset.category;
  if (!categoryId) return;

  // Highlight clicked item
  const allItems = document.querySelectorAll('#modalLeft-cats .category-item');
  allItems.forEach(li => li.classList.remove('active'));
  item.classList.add('active');

  // Find the category data (from the currently loaded JSON)
  // We assume 'data' is still in scope or stored globally — see Step 2
  if (!window.currentModalLeftData) return; // safety

  const category = window.currentModalLeftData.categories.find(c => c.id === categoryId);
  if (!category) {
    document.getElementById('modalLeft-content').innerHTML = '<p>Category not found</p>';
    return;
  }

  // Render content (reuse your existing rendering logic)
  const contentArea = document.getElementById('modalLeft-content');
  contentArea.innerHTML = ''; // clear previous

  if (category.content.placeholder) {
    contentArea.innerHTML = `<p class="placeholder">${category.content.text}</p>`;
  } 
  else if (category.content.subcategories) {
    let html = '';
    category.content.subcategories.forEach(sub => {
      html += `
        <div class="subcategory">
          <h4>${sub.title}</h4>
          <p>${sub.items.join(' • ') || 'No items yet'}</p>
        </div>
      `;
    });
    contentArea.innerHTML = html;
  } 
  else if (category.content.metrics) {
    let html = '<div class="metrics-grid">';
    category.content.metrics.forEach(metric => {
      html += `
        <div class="metric-card">
          <h4>${metric.title}</h4>
          ${metric.visual ? `<div class="visual-placeholder">${metric.visual}</div>` : ''}
          <p class="stats">${metric.stats || ''}</p>
          <p class="issues"><strong>Issues:</strong> ${metric.issues || 'None reported'}</p>
          ${metric.decisionBtn ? `<button class="cta-btn">${metric.decisionBtn}</button>` : ''}
        </div>
      `;
    });
    html += '</div>';
    contentArea.innerHTML = html;
  } 
  else {
    contentArea.innerHTML = '<p>No content available for this category</p>';
  }
});