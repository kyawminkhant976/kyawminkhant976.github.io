$(async function () {
  const client = window.createSupabaseClient?.();
  const products = [];
  let currentPage = 1;
  let zoom = 1;
  const pageSize = () => window.matchMedia('(max-width: 767px)').matches ? 4 : 3;
  const escapeHtml = (value) => $('<div>').text(value ?? '').html();

  function renderProducts(query = $('#collectionSearch').val() || '') {
    const normalizedQuery = query.toLowerCase();
    const filtered = products.filter((product) =>
      `${product.name} ${product.category} ${product.origin} ${product.material}`.toLowerCase().includes(normalizedQuery),
    );
    const count = Math.ceil(filtered.length / pageSize());
    currentPage = Math.min(currentPage, Math.max(count, 1));
    const pageProducts = filtered.slice((currentPage - 1) * pageSize(), currentPage * pageSize());
    $('#productGrid').html(pageProducts.map((product, index) => `
      <div class="col-6 col-lg-4"><article class="product-card">
        <div class="product-image detail-open" data-product="${escapeHtml(product.id)}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(product.name)}">
          <img src="${escapeHtml(product.images[0]?.url || '')}" alt="${escapeHtml(product.images[0]?.alt || product.name)}">
          <span>${String((currentPage - 1) * pageSize() + index + 1).padStart(2, '0')}</span>
        </div>
        <h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.origin)} · ${escapeHtml(product.material)}</p>
        <button class="btn btn-gold detail-open" data-product="${escapeHtml(product.id)}">View details</button>
      </article></div>`).join(''));
    $('#emptySearch').toggleClass('d-none', filtered.length > 0);
    $('#collectionPagination').html(count > 1 ? Array.from({ length: count }, (_, i) =>
      `<button type="button" class="page-button ${i + 1 === currentPage ? 'active' : ''}" data-page="${i + 1}" aria-label="Page ${i + 1}" aria-current="${i + 1 === currentPage ? 'page' : 'false'}">${i + 1}</button>`,
    ).join('') : '');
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
      const photos = await Promise.all((row.product_photos || []).sort((a, b) => a.sort_order - b.sort_order).map(async (photo) => {
        const { data: file } = await client.storage.from('jade-product-photos').download(photo.storage_path);
        return { id: photo.id, alt: photo.alt_text, url: file ? URL.createObjectURL(file) : '' };
      }));
      products.push({ ...row, images: photos });
    }
    renderProducts();
  }

  if (client) await loadSiteContent();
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
    $('#detailSlides').html(product.images.map((image, index) => `<div class="carousel-item ${index === 0 ? 'active' : ''}"><img src="${escapeHtml(image.url)}" alt="${escapeHtml(image.alt || `${product.name} photo ${index + 1}`)}"></div>`).join(''));
    zoom = 1;
    bootstrap.Carousel.getOrCreateInstance('#detailCarousel', { interval: false }).to(0);
    bootstrap.Modal.getOrCreateInstance('#detailModal').show();
  });
  $(document).on('keydown', '.product-image.detail-open', function (event) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.click(); }
  });
  $('#zoomIn').on('click', () => { zoom = Math.min(zoom + 0.25, 3); applyZoom(); });
  $('#zoomOut').on('click', () => { zoom = Math.max(zoom - 0.25, 1); applyZoom(); });
  $(document).on('click', '#detailSlides .carousel-item.active img', function () { zoom = zoom === 1 ? 2 : 1; applyZoom(); });
  $('#detailCarousel').on('slid.bs.carousel', () => { zoom = 1; applyZoom(); });
});
