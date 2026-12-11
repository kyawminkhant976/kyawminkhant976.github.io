$(async function () {
  const db = window.createSupabaseClient?.();
  const bucket = 'jade-product-photos';
  const modal = bootstrap.Modal.getOrCreateInstance('#productEditor');
  let photos = [];
  let uploads = [];
  let productRows = [];
  const $login = $('#adminLogin');
  const $dashboard = $('#adminDashboard');
  const message = (text, isError = false) => $('#adminMessage').text(text).toggleClass('text-danger', isError);
  const escape = (value) => $('<div>').text(value ?? '').html();

  if (!db) {
    $('#loginMessage').text('Supabase is not configured. Add the project URL and publishable key in GitHub repository variables, then deploy.');
    $('#loginForm button').prop('disabled', true);
    return;
  }

  function setForm(form, values) {
    for (const [key, value] of Object.entries(values)) {
      const field = form.elements.namedItem(key);
      if (!field) continue;
      if (field.type === 'checkbox') field.checked = Boolean(value);
      else field.value = value ?? '';
    }
  }

  function formValues(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  async function checkAdmin() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return showLogin();
    const { data, error } = await db.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
    if (error || !data) {
      await db.auth.signOut();
      showLogin();
      $('#loginMessage').text('This account is not authorized to administer the site.');
      return;
    }
    $login.addClass('d-none');
    $dashboard.removeClass('d-none');
    await Promise.all([loadProducts(), loadSiteContent()]);
  }

  function showLogin() { $login.removeClass('d-none'); $dashboard.addClass('d-none'); }

  async function loadProducts() {
    const { data, error } = await db.from('products').select('*,product_photos(*)').order('sort_order').order('sort_order', { referencedTable: 'product_photos' });
    if (error) return message(`Could not load products: ${error.message}`, true);
    productRows = data || [];
    $('#productList').html(productRows.map((product) => `
      <article class="admin-product"><div><strong>${escape(product.name)}</strong><span>${product.is_published ? 'Published' : 'Unpublished'} · ${(product.product_photos || []).length} photos</span></div>
      <div class="admin-product-actions"><button type="button" class="btn btn-sm btn-outline-light edit-product" data-id="${product.id}">Edit</button>
      <button type="button" class="btn btn-sm btn-outline-light toggle-product" data-id="${product.id}" data-published="${product.is_published}">${product.is_published ? 'Unpublish' : 'Publish'}</button>
      <button type="button" class="btn btn-sm btn-outline-danger delete-product" data-id="${product.id}">Delete</button></div></article>`).join('') || '<p>No products yet. Add your first product.</p>');
  }

  async function loadSiteContent() {
    const { data, error } = await db.from('site_content').select('*').eq('id', 'main').single();
    if (error) return message(`Could not load About/contact content: ${error.message}`, true);
    setForm(document.querySelector('#contentForm'), data);
  }

  function drawPhotos() {
    $('#photoList').html(photos.map((photo, index) => `
      <div class="admin-photo" data-index="${index}"><img src="${escape(photo.preview)}" alt=""><span>${escape(photo.alt_text || photo.file?.name || `Photo ${index + 1}`)}</span>
        <button type="button" class="photo-up" aria-label="Move photo up" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="photo-down" aria-label="Move photo down" ${index === photos.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="photo-remove" aria-label="Remove photo">×</button></div>`).join(''));
  }

  function openEditor(product = null) {
    const form = document.querySelector('#productForm');
    form.reset();
    setForm(form, product || { sort_order: productRows.length * 10, is_published: false });
    photos = (product?.product_photos || []).sort((a, b) => a.sort_order - b.sort_order).map((photo) => ({
      ...photo,
      preview: db.storage.from(bucket).getPublicUrl(photo.storage_path).data.publicUrl,
      existing: true,
    }));
    // Private bucket objects are previewed using authorized downloads.
    photos = awaitPhotoPreview(photos);
    uploads = [];
    drawPhotos();
    modal.show();
  }

  function awaitPhotoPreview(list) {
    list.forEach(async (photo) => {
      const { data } = await db.storage.from(bucket).download(photo.storage_path);
      if (data) { photo.preview = URL.createObjectURL(data); drawPhotos(); }
    });
    return list;
  }

  $('#loginForm').on('submit', async function (event) {
    event.preventDefault();
    const values = formValues(this);
    const { error } = await db.auth.signInWithPassword({ email: values.email, password: values.password });
    if (error) $('#loginMessage').text(error.message);
    else { $('#loginMessage').text(''); await checkAdmin(); }
  });
  $('#signOut').on('click', async () => { await db.auth.signOut(); showLogin(); });
  db.auth.onAuthStateChange((_event, _session) => { checkAdmin(); });
  $('#newProduct').on('click', () => openEditor());
  $('#productList').on('click', '.edit-product', function () {
    openEditor(productRows.find((product) => product.id === this.dataset.id));
  });

  $('#photoFiles').on('change', function () {
    for (const file of this.files) {
      const item = { file, alt_text: file.name, preview: URL.createObjectURL(file), existing: false };
      uploads.push(item);
      photos.push(item);
    }
    this.value = '';
    drawPhotos();
  });
  $('#photoList').on('click', 'button', function () {
    const index = Number($(this).closest('.admin-photo').data('index'));
    if (this.classList.contains('photo-remove')) photos.splice(index, 1);
    else {
      const destination = index + (this.classList.contains('photo-up') ? -1 : 1);
      if (destination < 0 || destination >= photos.length) return;
      [photos[index], photos[destination]] = [photos[destination], photos[index]];
    }
    drawPhotos();
  });

  $('#productForm').on('submit', async function (event) {
    event.preventDefault();
    const form = this;
    const value = formValues(form);
    const id = value.id || crypto.randomUUID();
    const row = {
      id, name: value.name.trim(), description: value.description.trim(), category: value.category.trim(),
      origin: value.origin.trim(), material: value.material.trim(), quality: value.quality.trim(),
      sort_order: Number(value.sort_order) || 0, is_published: form.elements.is_published.checked,
      updated_at: new Date().toISOString(),
    };
    const saveButton = form.querySelector('[type="submit"]');
    saveButton.disabled = true;
    try {
      const { error } = await db.from('products').upsert(row);
      if (error) throw error;
      const oldRows = productRows.find((product) => product.id === id)?.product_photos || [];
      const retained = new Set(photos.filter((photo) => photo.existing).map((photo) => photo.id));
      const removed = oldRows.filter((photo) => !retained.has(photo.id));
      if (removed.length) {
        const { error: deleteError } = await db.storage.from(bucket).remove(removed.map((photo) => photo.storage_path));
        if (deleteError) throw deleteError;
        const { error: rowError } = await db.from('product_photos').delete().in('id', removed.map((photo) => photo.id));
        if (rowError) throw rowError;
      }
      for (let index = 0; index < photos.length; index += 1) {
        const photo = photos[index];
        if (photo.existing) {
          const { error: updateError } = await db.from('product_photos').update({ sort_order: index, alt_text: photo.alt_text || '' }).eq('id', photo.id);
          if (updateError) throw updateError;
          continue;
        }
        const path = `${id}/${crypto.randomUUID()}-${photo.file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
        const { error: uploadError } = await db.storage.from(bucket).upload(path, photo.file, { contentType: photo.file.type, upsert: false });
        if (uploadError) throw uploadError;
        const { error: insertError } = await db.from('product_photos').insert({ product_id: id, storage_path: path, alt_text: photo.alt_text, sort_order: index });
        if (insertError) throw insertError;
      }
      modal.hide();
      message('Product saved.');
      await loadProducts();
    } catch (error) { message(`Save failed: ${error.message}`, true); }
    finally { saveButton.disabled = false; }
  });

  $('#productList').on('click', '.toggle-product', async function () {
    const product = productRows.find((item) => item.id === this.dataset.id);
    const { error } = await db.from('products').update({ is_published: !product.is_published, updated_at: new Date().toISOString() }).eq('id', product.id);
    if (error) message(error.message, true); else { message(product.is_published ? 'Product unpublished.' : 'Product published.'); await loadProducts(); }
  });
  $('#productList').on('click', '.delete-product', async function () {
    const product = productRows.find((item) => item.id === this.dataset.id);
    if (!window.confirm(`Permanently delete “${product.name}” and its photos?`)) return;
    const paths = (product.product_photos || []).map((photo) => photo.storage_path);
    if (paths.length) {
      const { error: storageError } = await db.storage.from(bucket).remove(paths);
      if (storageError) return message(storageError.message, true);
    }
    const { error } = await db.from('products').delete().eq('id', product.id);
    if (error) message(error.message, true); else { message('Product deleted.'); await loadProducts(); }
  });
  $('#contentForm').on('submit', async function (event) {
    event.preventDefault();
    const values = formValues(this);
    const { error } = await db.from('site_content').update({ ...values, updated_at: new Date().toISOString() }).eq('id', 'main');
    message(error ? `Content update failed: ${error.message}` : 'About and contact information saved.', Boolean(error));
  });
  await checkAdmin();
});
