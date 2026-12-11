$(async function () {
  const client = window.createSupabaseClient?.();
  const products = [];
  let currentPage = 1;
  let zoom = 1;
  let activeGallery = null;
  const photoCache = new Map();
  let wantedPhotoPaths = new Set();
  const fallbackPhoto = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#20342b"/><path d="M400 155c-130 0-225 110-225 220 0 82 61 135 143 135 49 0 74-22 82-48 8 26 33 48 82 48 82 0 143-53 143-135 0-110-95-220-225-220Z" fill="#4c806a"/><path d="M400 198v238" stroke="#c0a56c" stroke-width="8" opacity=".8"/></svg>')}`;
  const pageSize = () => window.matchMedia('(max-width: 767px)').matches ? 4 : 3;
  const escapeHtml = (value) => $('<div>').text(value ?? '').html();
  const signedUrlLifetime = 300;
  const signedUrlRefreshWindow = 30;

  function renderProducts(query = $('#collectionSearch').val() || '') {
    const normalizedQuery = query.toLowerCase();
    const filtered = products.filter((product) =>
      `${product.name} ${product.category} ${product.origin} ${product.material}`.toLowerCase().includes(normalizedQuery),
    );
    const count = Math.ceil(filtered.length / pageSize());
    currentPage = Math.min(currentPage, Math.max(count, 1));
    const pageProducts = filtered.slice((currentPage - 1) * pageSize(), currentPage * pageSize());
    const pagePhotoPaths = new Set(pageProducts.map((product) => product.product_photos?.[0]?.storage_path).filter(Boolean));
    wantedPhotoPaths = new Set([...pagePhotoPaths, ...(activeGallery?.map((photo) => photo.storage_path) || [])]);
    $('#productGrid').html(pageProducts.map((product, index) => `
      <div class="col-6 col-lg-4"><article class="product-card">
        <div class="product-image detail-open" data-product="${escapeHtml(product.id)}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(product.name)}">
          <img class="product-photo" src="${fallbackPhoto}" data-photo="${escapeHtml(product.product_photos?.[0]?.storage_path || '')}" alt="${escapeHtml(product.product_photos?.[0]?.alt_text || product.name)}" loading="lazy" decoding="async">
          <span>${String((currentPage - 1) * pageSize() + index + 1).padStart(2, '0')}</span>
        </div>
        <h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.origin)} · ${escapeHtml(product.material)}</p>
        <button class="btn btn-gold detail-open" data-product="${escapeHtml(product.id)}">View details</button>
      </article></div>`).join(''));
    wirePhotoFallbacks(document.querySelector('#productGrid'));
    $('#emptySearch').toggleClass('d-none', filtered.length > 0);
    $('#collectionPagination').html(count > 1 ? Array.from({ length: count }, (_, i) =>
      `<button type="button" class="page-button ${i + 1 === currentPage ? 'active' : ''}" data-page="${i + 1}" aria-label="Page ${i + 1}" aria-current="${i + 1 === currentPage ? 'page' : 'false'}">${i + 1}</button>`,
    ).join('') : '');
    observeProductPhotos();
    releaseUnusedPhotos();
  }

  async function getPhotoUrl(path) {
    if (!path) return null;
    const cached = photoCache.get(path);
    if (cached && cached.expiresAt > Date.now() + signedUrlRefreshWindow * 1000) return cached.promise;
    const entry = { expiresAt: 0, promise: null };
    entry.promise = client.storage.from('jade-product-photos').createSignedUrl(path, signedUrlLifetime).then(({ data, error }) => {
      if (error || !data?.signedUrl) throw error || new Error('Signed URL creation returned no URL.');
      if (!wantedPhotoPaths.has(path)) {
        if (photoCache.get(path) === entry) photoCache.delete(path);
        return null;
      }
      entry.expiresAt = Date.now() + signedUrlLifetime * 1000;
      return data.signedUrl;
    }).catch((error) => {
      if (photoCache.get(path) === entry) photoCache.delete(path);
      console.warn('Unable to load product photo:', path, error.message);
      return null;
    });
    photoCache.set(path, entry);
    return entry.promise;
  }

  async function loadImageElement(image) {
    const path = image.dataset.photo;
    if (!path || image.dataset.loading === 'true') return;
    image.dataset.loading = 'true';
    const url = await getPhotoUrl(path);
    image.dataset.loading = 'false';
    if (url && image.isConnected && image.dataset.photo === path) image.src = url;
  }

  let photoObserver;
  function observeProductPhotos() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('#productGrid img.product-photo').forEach((image) => loadImageElement(image));
      return;
    }
    photoObserver?.disconnect();
    photoObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        loadImageElement(entry.target);
      });
    }, { rootMargin: '180px 0px', threshold: 0.01 });
    document.querySelectorAll('#productGrid img.product-photo[data-photo]').forEach((image) => photoObserver.observe(image));
  }

  function wirePhotoFallbacks(root) {
    root.querySelectorAll('img.product-photo').forEach((image) => {
      image.addEventListener('error', () => {
        image.onerror = null;
        image.src = fallbackPhoto;
      }, { once: true });
    });
  }

  function releaseUnusedPhotos() {
    for (const [path, entry] of photoCache) {
      if (wantedPhotoPaths.has(path)) continue;
      photoCache.delete(path);
    }
  }

  async function loadGalleryPhotos(photos) {
    await Promise.all(photos.map(async (photo, index) => {
      const url = await getPhotoUrl(photo.storage_path);
      const image = document.querySelector(`#detailSlides img[data-photo-index="${index}"]`);
      if (url && image && activeGallery === photos) image.src = url;
    }));
  }

  function initializeHeroVideo() {
    const video = document.querySelector('.hero-video');
    if (!video || window.matchMedia('(max-width: 767px)').matches || navigator.connection?.saveData) return;
    const start = () => {
      const source = video.querySelector('source[data-src]');
      if (!source) return;
      source.src = source.dataset.src;
      source.removeAttribute('data-src');
      video.preload = 'metadata';
      video.load();
      video.play().catch(() => {});
    };
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 2500 });
    else window.setTimeout(start, 1200);
  }

  function updateContactLink(selector, value, href) {
    const element = document.querySelector(selector);
    if (!element || !value) return;
    element.textContent = value;
    if (href) element.href = href;
    if (element.matches('.copy-contact')) element.dataset.copy = value;
  }

  async function loadSiteContent() {
    const { data, error } = await client.from('site_content').select('*').eq('id', 'main').maybeSingle();
    if (error || !data) return;
    const about = document.querySelector('#about .about-copy');
    if (about) {
      about.querySelector('h2').textContent = data.about_heading;
      about.querySelector('.about-text').textContent = data.about_text;
    }
    document.querySelector('.contact-intro').textContent = data.contact_intro;
    document.querySelector('.consultation h3').textContent = data.consultation_heading;
    document.querySelector('.consultation p').textContent = data.consultation_text;
    const details = document.querySelectorAll('.contact-list article');
    updateContactLink('.contact-list article:nth-child(1) a', data.phone, data.phone_uri);
    updateContactLink('.contact-list article:nth-child(2) .copy-contact', data.wechat);
    updateContactLink('.contact-list article:nth-child(3) .copy-contact', data.email);
    if (details[3] && data.address) details[3].querySelector('p').textContent = data.address;
    updateContactLink('footer .phone-link', data.phone, data.phone_uri);
    updateContactLink('footer .copy-contact[data-copy="aungsoemin88"]', data.wechat);
    updateContactLink('footer .copy-contact[data-copy="rheoshorts@gmail.com"]', data.email);
  }

  async function loadProducts() {
    if (!client) {
      $('#emptySearch').removeClass('d-none').text('Collection is unavailable until the Supabase project is configured.');
      return;
    }
    const { data, error } = await client.from('products').select('id,name,description,category,origin,material,quality,sort_order,product_photos(id,storage_path,alt_text,sort_order)').eq('is_published', true).order('sort_order').order('sort_order', { referencedTable: 'product_photos' });
    if (error) {
      $('#emptySearch').removeClass('d-none').text('The collection could not be loaded. Please try again later.');
      console.error('Unable to load published products:', error.message);
      return;
    }
    for (const row of data || []) {
      row.product_photos = (row.product_photos || []).sort((a, b) => a.sort_order - b.sort_order);
      products.push(row);
    }
    renderProducts();
  }

  if (client) loadSiteContent();
  initializeHeroVideo();
  await loadProducts();
  $('#collectionSearch').on('input', function () { currentPage = 1; renderProducts($(this).val()); });
  $('#collectionPagination').on('click', '.page-button', function () { currentPage = Number($(this).data('page')); renderProducts(); });
  $(window).on('resize', () => renderProducts());

  $(document).on('click', '.phone-link', function (event) {
    if (!window.confirm(`Do you want to call ${this.textContent.trim()}?`)) event.preventDefault();
  });
  $(document).on('click', '.copy-contact', async function () {
    const value = this.dataset.copy;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      const originalText = this.textContent;
      this.textContent = 'Copied!';
      window.setTimeout(() => { this.textContent = originalText; }, 1500);
    } catch { window.prompt('Copy this contact detail:', value); }
  });

  function applyZoom() { $('#detailSlides .carousel-item.active img').css('transform', `scale(${zoom})`); }
  $(document).on('click', '.detail-open', function () {
    const product = products.find((item) => item.id === this.dataset.product);
    if (!product) return;
    $('#modalTitle').text(product.name);
    $('#modalDescription').text(product.description);
    $('#modalOrigin').text(product.origin);
    $('#modalMaterial').text(product.material);
    $('#modalQuality').text(product.quality);
    activeGallery = product.product_photos || [];
    activeGallery.forEach((photo) => wantedPhotoPaths.add(photo.storage_path));
    releaseUnusedPhotos();
    $('#detailSlides').html(activeGallery.map((photo, index) => `<div class="carousel-item ${index === 0 ? 'active' : ''}"><img src="${fallbackPhoto}" data-photo-index="${index}" alt="${escapeHtml(photo.alt_text || `${product.name} photo ${index + 1}`)}" decoding="async"></div>`).join(''));
    document.querySelectorAll('#detailSlides img').forEach((image) => image.addEventListener('error', () => { image.onerror = null; image.src = fallbackPhoto; }, { once: true }));
    zoom = 1;
    bootstrap.Carousel.getOrCreateInstance('#detailCarousel', { interval: false }).to(0);
    bootstrap.Modal.getOrCreateInstance('#detailModal').show();
    loadGalleryPhotos(activeGallery);
  });
  $(document).on('keydown', '.product-image.detail-open', function (event) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.click(); }
  });
  $('#zoomIn').on('click', () => { zoom = Math.min(zoom + 0.25, 3); applyZoom(); });
  $('#zoomOut').on('click', () => { zoom = Math.max(zoom - 0.25, 1); applyZoom(); });
  $(document).on('click', '#detailSlides .carousel-item.active img', function () { zoom = zoom === 1 ? 2 : 1; applyZoom(); });
  $('#detailCarousel').on('slid.bs.carousel', () => { zoom = 1; applyZoom(); });
  $('#detailModal').on('hidden.bs.modal', () => {
    activeGallery = null;
    renderProducts();
  });
});
