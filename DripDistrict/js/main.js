/* Drip District - page features, product interactions and demo forms */
(function (window, $) {
  'use strict'; if (!$) return;
  var CURRENCY_KEY = 'dd_currency';
  function toast(message) { var $box = $('#toastBox'); if (!$box.length) { $box = $('<div id="toastBox" class="dd-toast" role="status" aria-live="polite"></div>').appendTo('body'); } $box.text(message).addClass('show'); clearTimeout(window.DD_TOAST_TIMER); window.DD_TOAST_TIMER = setTimeout(function () { $box.removeClass('show'); }, 2800); }
  window.DD_toast = toast;
  function money(n) { return window.DD_money ? window.DD_money(n) : 'Ks ' + Math.round(Number(n)).toLocaleString('en-US'); }
  function productCard(p) { var badge = p.badge ? '<span class="product-badge badge-' + p.badge + '">' + (p.badge === 'best' ? 'Best seller' : p.badge) + '</span>' : ''; return '<div class="col-6 col-md-4 col-xl-3 product-col" data-id="' + p.id + '" data-category="' + p.category + '" data-brand="' + p.brand + '" data-price="' + p.price + '" data-color="' + p.color + '" data-sizes="' + p.sizes.join(',') + '" data-date="' + p.date + '" data-popularity="' + p.popularity + '" data-badge="' + p.badge + '"><div class="product-card"><div class="product-media"><a href="product.html?id=' + p.id + '"><img class="product-img" src="' + p.image + '" data-hover-image="' + p.image2 + '" alt="' + p.name + '" loading="lazy"></a>' + badge + '<button class="btn-wish" type="button" data-id="' + p.id + '" aria-label="Add ' + p.name + ' to wishlist"><i class="bi bi-heart"></i></button><button class="btn-quick" type="button" data-id="' + p.id + '" data-bs-toggle="modal" data-bs-target="#quickViewModal">Quick view</button></div><div class="product-info"><a href="product.html?id=' + p.id + '"><h3 class="product-name">' + p.name + '</h3></a><p class="product-price"><span class="price-now" data-price="' + p.price + '">' + money(p.price) + '</span> ' + (p.oldPrice ? '<del class="price-old">' + money(p.oldPrice) + '</del>' : '') + '</p></div></div></div>'; }
  function applyFilters() {
    var $grid = $('#productGrid'); if (!$grid.length) return; var cats = $('.filter-cat:checked').map(function () { return this.value; }).get(); var sizes = $('.filter-size:checked').map(function () { return this.value; }).get(); var colors = $('.filter-color:checked').map(function () { return this.value; }).get(); var brands = $('.filter-brand:checked').map(function () { return this.value; }).get(); var max = Number($('#priceRange').val() || 100); var params = new URLSearchParams(location.search); var term = params.get('q') || ''; var onlyNew = params.get('filter') === 'new'; var count = 0;
    var $cards = $grid.children('.product-col'); $cards.each(function () { var $c = $(this), id = Number($c.data('id')), p = window.DD_getProduct(id) || {}, name = $c.find('.product-name').text().toLowerCase(); var ok = (!cats.length || cats.indexOf(String($c.data('category'))) !== -1) && (!sizes.length || sizes.some(function (s) { return String($c.data('sizes')).split(',').indexOf(s) !== -1; })) && (!colors.length || colors.indexOf(String($c.data('color'))) !== -1) && (!brands.length || brands.indexOf(String($c.data('brand'))) !== -1) && Number($c.data('price')) <= max && (!term || name.indexOf(term.toLowerCase()) !== -1 || String($c.data('category')).indexOf(term.toLowerCase()) !== -1) && (!onlyNew || String($c.data('badge')) === 'new'); $c.toggle(ok); if (ok) count++; });
    var sort = $('#sortSelect').val() || 'popular'; var sorted = $cards.get().sort(function (a, b) { var A = $(a), B = $(b); if (sort === 'price-asc') return Number(A.data('price')) - Number(B.data('price')); if (sort === 'price-desc') return Number(B.data('price')) - Number(A.data('price')); if (sort === 'newest') return String(B.data('date')).localeCompare(String(A.data('date'))); return Number(B.data('popularity')) - Number(A.data('popularity')); }); $.each(sorted, function (_, el) { $grid.append(el); }); $('#resultCount').text(count); $('#noResults').toggle(count === 0); $('#priceOut').text(money(max));
  }
  $(document).on('change', '.filter-cat,.filter-size,.filter-color,.filter-brand,#priceRange,#sortSelect', applyFilters);
  $(document).on('click', '#clearFilters', function () { $('.filter-cat,.filter-size,.filter-color,.filter-brand').prop('checked', false); $('#priceRange').val($('#priceRange').attr('max') || 100); $('#sortSelect').val('popular'); applyFilters(); });
  $(document).on('click', '#loadMore', function () { toast('All sample products are already displayed.'); $(this).prop('disabled', true); });
  $(document).on('mouseenter', '.product-media', function () { var $img = $(this).find('.product-img'); var second = $img.attr('data-hover-image'); if (second) $img.attr('data-original-image', $img.attr('src')).attr('src', second); }).on('mouseleave', '.product-media', function () { var $img = $(this).find('.product-img'); var original = $img.attr('data-original-image'); if (original) $img.attr('src', original); });
  function fillQuickView(id) { var p = window.DD_getProduct(id); if (!p) return; $('#qvTitle').text(p.name); $('#qvDesc').text(p.description); $('#qvPrice').text(money(p.price)); $('#qvImage').attr('src', p.image).attr('alt', p.name); $('#qvLink').attr('href', 'product.html?id=' + p.id); var $sizes = $('#qvSizes').empty(); p.sizes.forEach(function (s, i) { $('<button type="button" class="size-btn qv-size" data-size="' + s + '">' + s + '</button>').toggleClass('active', i === 0).appendTo($sizes); }); $('#qvAdd').attr('data-id', p.id).attr('data-size', p.sizes[0] || ''); }
  $(document).on('click', '.btn-quick', function () { fillQuickView($(this).data('id')); }); $(document).on('show.bs.modal', '#quickViewModal', function (e) { var trigger = e.relatedTarget; if (trigger && $(trigger).data('id')) fillQuickView($(trigger).data('id')); });
  $(document).on('click', '.qv-size', function () { $(this).addClass('active').siblings().removeClass('active'); $('#qvAdd').attr('data-size', $(this).data('size')); });
  $(document).on('click', '#qvAdd', function () { if (window.DD_CART) window.DD_CART.add($(this).data('id'), 1, $(this).attr('data-size')); });
  function loadProductPage() { var $detail = $('#productDetail'); if (!$detail.length) return; var id = Number(new URLSearchParams(location.search).get('id') || $detail.data('id') || 1), p = window.DD_getProduct(id); if (!p) return; $detail.attr('data-id', p.id); $('#pName').text(p.name); $('#pCat').text(p.category.toUpperCase()); $('#pPrice').text(money(p.price)).attr('data-price', p.price); $('#pOld').text(p.oldPrice ? money(p.oldPrice) : ''); $('#productImage').attr('src', p.image).attr('alt', p.name); $('#stockNote').text('In stock · Ready to ship'); $('#productDescription,[data-product-description]').text(p.description); var $sizes = $('.size-options').first().empty(); p.sizes.forEach(function (s, i) { var id = 'product-size-' + s; $('<input type="radio" class="btn-check product-size" name="productSize" id="' + id + '" value="' + s + '" ' + (i === 0 ? 'checked' : '') + '><label class="size-btn" for="' + id + '">' + s + '</label>').appendTo($sizes); }); $('.btn-wish-lg').attr('data-id', p.id); $('#productForm').attr('data-id', p.id); document.title = p.name + ' | Drip District'; }
  $(document).on('click', '.qty-plus', function () { var $q = $('#qty'); $q.val(Math.min(Number($q.attr('max') || 10), Number($q.val() || 1) + 1)); }); $(document).on('click', '.qty-minus', function () { var $q = $('#qty'); $q.val(Math.max(Number($q.attr('min') || 1), Number($q.val() || 1) - 1)); });
  $(document).on('submit', '#productForm', function (e) { e.preventDefault(); var id = $(this).data('id') || $('#productDetail').data('id') || 1; var size = $('input[name="productSize"]:checked').val() || $('.size-options .active').text() || ''; if (!size) { toast('Please choose a size first.'); return; } if (window.DD_CART) window.DD_CART.add(id, $('#qty').val(), size); });
  $(document).on('click', '.size-btn', function () { if ($(this).closest('#qvSizes').length) return; $(this).addClass('active').siblings('.size-btn').removeClass('active'); });
  $(document).on('click', '#themeToggle', function () { var html = document.documentElement; var dark = html.getAttribute('data-theme') !== 'dark'; html.setAttribute('data-theme', dark ? 'dark' : 'light'); try { localStorage.setItem('dd_theme', dark ? 'dark' : 'light'); } catch (e) { } $(this).find('i').toggleClass('bi-moon-stars', !dark).toggleClass('bi-sun', dark); });
  $(document).on('change', '#currencySwitch', function () { toast('Drip District prices are displayed in MMK.'); });
  function showStep(step) { $('.step-pane').addClass('d-none').filter('[data-step="' + step + '"]').removeClass('d-none'); $('.stepper .step').each(function () { var n = Number($(this).data('step')); $(this).toggleClass('active', n === step).toggleClass('done', n < step); }); }
  $(document).on('click', '.step-next', function () { var $pane = $(this).closest('.step-pane'), step = Number($pane.data('step')); var valid = true; $pane.find('input[required],select[required]').each(function () { if (!this.checkValidity()) { this.reportValidity(); valid = false; return false; } }); if (valid) showStep(Math.min(3, step + 1)); }); $(document).on('click', '.step-back', function () { showStep(Math.max(1, Number($(this).closest('.step-pane').data('step')) - 1)); });
  $(document).on('submit', '#checkoutForm', async function (e) {
    e.preventDefault();
    var cart = window.DD_CART ? window.DD_CART.get() : [];
    if (!cart.length) { toast('Your cart is empty. Add an item before checkout.'); return; }
    var required = ['coEmail', 'coFirst', 'coLast', 'coAddr', 'coCity', 'coState', 'coZip'];
    for (var i = 0; i < required.length; i++) {
      var el = document.getElementById(required[i]);
      if (el && !el.checkValidity()) { el.reportValidity(); return; }
    }
    if (!currentUser()) { toast('Please log in before placing your order.'); location.href = 'login.html?next=checkout'; return; }
    var payload = {
      customer: {
        firstName: $('#coFirst').val().trim(), lastName: $('#coLast').val().trim(),
        email: $('#coEmail').val().trim().toLowerCase(), phone: $('#coPhone').val().trim(),
        address: $('#coAddr').val().trim(), city: $('#coCity').val().trim(),
        state: $('#coState').val().trim(), zip: $('#coZip').val().trim()
      },
      items: cart.map(function (item) { return { productId: Number(item.id), quantity: Number(item.qty), size: item.size || '' }; }),
      shippingMethod: $('#shExp').is(':checked') ? 'express' : 'standard',
      couponCode: (function () { try { return localStorage.getItem('dd_coupon_v1') || ''; } catch (err) { return ''; } })()
    };
    var $submit = $('#placeKbzOrder').prop('disabled', true);
    try {
      var result = await apiRequest('/orders', { method: 'POST', body: JSON.stringify(payload) });
      if (!result.order || !result.order.orderNumber) throw new Error('The server did not return an order number.');
      var order = {
        number: result.order.orderNumber, email: payload.customer.email, name: payload.customer.firstName + ' ' + payload.customer.lastName,
        address: payload.customer.address + ', ' + payload.customer.city + ', ' + payload.customer.state + ' ' + payload.customer.zip,
        items: cart, total: money(result.order.total), created: new Date().toISOString(), status: 'Awaiting payment proof', paymentStatus: 'unpaid'
      };
      localStorage.setItem('dd_last_order', JSON.stringify(order));
      localStorage.setItem('dd_pending_payment_order', result.order.orderNumber);
      $('#paymentOrderSummary').removeClass('d-none').text('Order ' + result.order.orderNumber + ' · Please pay exactly ' + money(result.order.total));
      $('#paymentProofArea').removeClass('d-none');
      $('#placeKbzOrder').text('Order created — upload proof below').prop('disabled', true);
      $('#paymentProofFeedback').text('Your order is saved. Upload your KBZPay transaction screenshot after paying.');
      if (window.DD_CART) window.DD_CART.clear();
    } catch (err) {
      toast(err.message || 'We could not create your order.');
      $submit.prop('disabled', false);
    }
  });
  $(document).on('click', '#uploadPaymentProof', async function () {
    var orderNumber = localStorage.getItem('dd_pending_payment_order');
    var file = document.getElementById('paymentProof').files[0];
    if (!orderNumber) { $('#paymentProofFeedback').text('Please create your order first.'); return; }
    if (!file) { $('#paymentProofFeedback').text('Please choose your transaction screenshot.'); return; }
    var form = new FormData(); form.append('paymentProof', file);
    var $button = $(this).prop('disabled', true);
    try {
      await apiRequest('/orders/' + encodeURIComponent(orderNumber) + '/payment-proof', { method: 'POST', body: form });
      localStorage.removeItem('dd_pending_payment_order');
      var order = JSON.parse(localStorage.getItem('dd_last_order') || '{}');
      order.status = 'Payment proof submitted — awaiting review'; order.paymentStatus = 'submitted';
      localStorage.setItem('dd_last_order', JSON.stringify(order));
      toast('Payment screenshot submitted. We will verify it shortly.');
      location.href = 'order-confirmation.html';
    } catch (err) { $('#paymentProofFeedback').text(err.message || 'Upload failed. Please try again.'); $button.prop('disabled', false); }
  });
  const API_BASE = 'https://kyawminkhant976-github-io.onrender.com/api';
  function apiRequest(path, options) {
    options = options || {};
    var token = sessionStorage.getItem('dd_api_token') || localStorage.getItem('dd_api_token');
    var headers = Object.assign({}, options.headers || {}); if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = 'Bearer ' + token;
    return fetch(API_BASE + path, Object.assign({}, options, { headers: headers })).then(async function (response) {
      var data = {}; try { data = await response.json(); } catch (e) { }
      if (!response.ok) throw new Error(data.message || 'The server could not complete your request.');
      return data;
    });
  }
  function normalizeUser(user) { return user ? { id: user.id, first: user.firstName || user.first || '', last: user.lastName || user.last || '', email: user.email || '', role: user.role || 'customer' } : null; }
  function saveSession(user, remember, token) {
    try {
      sessionStorage.removeItem('dd_api_user'); localStorage.removeItem('dd_api_user');
      sessionStorage.removeItem('dd_api_token'); localStorage.removeItem('dd_api_token');
      var store = remember ? localStorage : sessionStorage;
      store.setItem('dd_api_user', JSON.stringify(normalizeUser(user)));
      if (token) store.setItem('dd_api_token', token);
      if (remember) localStorage.setItem('dd_api_remember', '1'); else localStorage.removeItem('dd_api_remember');
    } catch (e) { }
  }
  function currentUser() {
    try {
      var raw = sessionStorage.getItem('dd_api_user') || localStorage.getItem('dd_api_user');
      if (raw) return normalizeUser(JSON.parse(raw));
      return null;
    } catch (e) { return null; }
  }
  function setFeedback(id, message) { $(id).text(message); }
  $(document).on('click', '[data-toggle-password]', function () { var id = $(this).attr('data-toggle-password'), field = document.getElementById(id); if (!field) return; var show = field.type === 'password'; field.type = show ? 'text' : 'password'; $(this).attr('aria-label', show ? 'Hide password' : 'Show password').find('i').toggleClass('bi-eye', !show).toggleClass('bi-eye-slash', show); });
  $(document).on('input', '#suPass', function () { var value = $(this).val(), score = 0; if (value.length >= 8) score++; if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++; if (/[0-9]/.test(value)) score++; if (/[^A-Za-z0-9]/.test(value)) score++; var labels = ['Too short', 'Fair', 'Good', 'Strong']; $('#passwordStrengthBar').css('width', (score * 25) + '%'); $('#passwordStrengthText').text(value.length ? labels[Math.max(0, score - 1)] : 'Use 8+ characters with a mix of letters and numbers.'); });
  $(document).on('submit', '#signupForm', async function (e) {
    e.preventDefault(); setFeedback('#signupFeedback', '');
    var first = $('#suFirst').val().trim(), last = $('#suLast').val().trim(), email = $('#suEmail').val().trim().toLowerCase(), pass = $('#suPass').val(), confirm = $('#suConfirm').val();
    if (!this.checkValidity()) { this.reportValidity(); return; }
    if (pass.length < 8) { setFeedback('#signupFeedback', 'Please use at least 8 characters for your password.'); return; }
    if (pass !== confirm) { setFeedback('#signupFeedback', 'Your passwords do not match.'); return; }
    if (!$('#suTerms').is(':checked')) { setFeedback('#signupFeedback', 'Please agree to the store policies to continue.'); return; }
    var $submit = $(this).find('[type=submit]').prop('disabled', true);
    try {
      var result = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ firstName: first, lastName: last, email: email, password: pass }) });
      saveSession(result.user, false, result.token);
      toast('Your Drip District account has been created.');
      location.href = 'account.html';
    } catch (err) { setFeedback('#signupFeedback', err.message || 'Unable to create your account. Please try again.'); }
    finally { $submit.prop('disabled', false); }
  });
  $(document).on('submit', '#loginForm', async function (e) {
    e.preventDefault(); setFeedback('#loginFeedback', '');
    if (!this.checkValidity()) { this.reportValidity(); return; }
    var email = $('#loginEmail').val().trim().toLowerCase(), pass = $('#loginPass').val(), remember = $('#remember').is(':checked');
    var $submit = $(this).find('[type=submit]').prop('disabled', true);
    try {
      var result = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email: email, password: pass }) });
      saveSession(result.user, remember, result.token);
      toast('Welcome back, ' + (result.user.firstName || 'to Drip District') + '!');
      var next = new URLSearchParams(location.search).get('next');
      location.href = next === 'account' ? 'account.html' : 'account.html';
    } catch (err) { setFeedback('#loginFeedback', err.message || 'Unable to sign in. Please try again.'); }
    finally { $submit.prop('disabled', false); }
  });
  $(document).on('submit', '#resetPasswordForm', function (e) {
    e.preventDefault();
    setFeedback('#resetFeedback', 'Password reset by email is not available yet. Please contact the store team for help.');
  });
  $(document).on('click', '#logoutLink', function (e) {
    e.preventDefault();
    ['dd_api_user', 'dd_api_token', 'dd_api_remember', 'dd_demo_user', 'dd_demo_remember'].forEach(function (key) { localStorage.removeItem(key); sessionStorage.removeItem(key); });
    toast('You have signed out.');
    setTimeout(function () { location.href = 'index.html'; }, 350);
  });
  $(document).on('submit', '#detailsForm', async function (e) {
    e.preventDefault();
    var user = currentUser(), first = $('#adFirst').val().trim(), last = $('#adLast').val().trim();
    if (!user) { location.href = 'login.html?next=account'; return; }
    try {
      var result = await apiRequest('/auth/me', { method: 'PATCH', body: JSON.stringify({ firstName: first, lastName: last }) });
      var remember = localStorage.getItem('dd_api_remember') === '1';
      saveSession(result.user, remember, sessionStorage.getItem('dd_api_token') || localStorage.getItem('dd_api_token'));
      $('#adEmail').val(result.user.email);
      $('#accountWelcome').text('Welcome, ' + result.user.firstName + '.');
      toast('Your account details were saved.');
    } catch (err) { toast(err.message || 'Could not save your account details.'); }
  });
  $(document).on('submit', '#contactForm', function (e) { e.preventDefault(); toast('Thanks! Your demo message has been recorded on this page.'); this.reset(); });
  $(document).on('submit', '#reviewForm', function (e) { e.preventDefault(); toast('Thank you for your review! Reviews are demo-only for now.'); this.reset(); });
  $(document).on('submit', '#footerNewsletter,#popupNewsletter', function (e) { e.preventDefault(); var email = $(this).find('input[type=email]').val(); try { var list = JSON.parse(localStorage.getItem('dd_newsletter') || '[]'); if (list.indexOf(email) === -1) list.push(email); localStorage.setItem('dd_newsletter', JSON.stringify(list)); } catch (err) { } toast('Thanks for subscribing!'); this.reset(); var modal = document.getElementById('newsletterModal'); if (modal && window.bootstrap) { var instance = bootstrap.Modal.getInstance(modal); if (instance) instance.hide(); } });
  $(document).on('submit', '#trackForm', function (e) { e.preventDefault(); var order = null; try { order = JSON.parse(localStorage.getItem('dd_last_order') || 'null'); } catch (err) { } var number = $('#trOrder').val().trim(), email = $('#trEmail').val().trim(); if (order && order.number.toLowerCase() === number.toLowerCase() && order.email.toLowerCase() === email.toLowerCase()) { $('#trackResult').removeClass('d-none').text(order.number + ' · ' + order.status); } else { $('#trackResult').removeClass('d-none').text('No matching demo order was found in this browser.'); } });
  var ORDER_STEPS = [
    { key: 'placed', label: 'Order placed', note: 'Your order has been received.' },
    { key: 'pending', label: 'Payment pending', note: 'Please pay with KBZPay and upload your proof.' },
    { key: 'review', label: 'Waiting for shop', note: 'The shop is checking your payment.' },
    { key: 'paid', label: 'Payment confirmed', note: 'Your KBZPay payment has been verified.' },
    { key: 'processing', label: 'Processing', note: 'The shop is preparing your order.' },
    { key: 'shipped', label: 'Shipped', note: 'Your order is on its way.' },
    { key: 'delivered', label: 'Delivered', note: 'The shop marked your order as delivered.' },
    { key: 'received', label: 'Received', note: 'You confirmed that your order arrived.' }
  ];
  function orderStage(order) {
    if (order.status === 'received') return 7;
    if (order.status === 'delivered') return 6;
    if (order.status === 'shipped') return 5;
    if (order.status === 'processing' || order.paymentStatus === 'paid') return 4;
    if (order.paymentStatus === 'submitted') return 2;
    return 1;
  }
  function orderStatusText(order) {
    if (order.status === 'cancelled') return 'Cancelled';
    if (order.status === 'received') return 'Received';
    if (order.status === 'delivered') return 'Delivered';
    if (order.status === 'shipped') return 'Shipped';
    if (order.status === 'processing') return 'Processing';
    if (order.paymentStatus === 'paid') return 'Payment confirmed';
    if (order.paymentStatus === 'submitted') return 'Waiting for shop to confirm payment';
    if (order.paymentStatus === 'rejected') return 'Payment proof rejected — please contact the shop';
    return 'Payment pending';
  }
  function renderMyOrders(orders) {
    var host = $('#accountOrdersList'); if (!host.length) return;
    $('#accOrderCount').text(orders.length);
    $('#accTransitCount').text(orders.filter(function (o) { return ['shipped', 'delivered'].includes(o.status); }).length);
    if (!orders.length) { host.html('<div class="alert alert-light border">You have not placed any orders yet. <a href="shop.html">Start shopping</a>.</div>'); return; }
    host.html(orders.map(function (o) {
      var stage = orderStage(o), cancelled = o.status === 'cancelled';
      var steps = ORDER_STEPS.map(function (st, i) { var cls = i < stage ? 'done' : (i === stage ? 'done current' : ''); return '<div class="order-progress-step ' + cls + '"><span>' + (i < stage ? '✓' : (i + 1)) + '. ' + st.label + '</span><small>' + (i === stage ? st.note : '') + '</small></div>'; }).join('');
      var items = (o.items || []).map(function (it) { return '<li>' + String(it.name || 'Item') + ' × ' + Number(it.quantity || 1) + (it.size ? ' · Size ' + String(it.size) : '') + '</li>'; }).join('');
      var date = o.createdAt ? new Date(o.createdAt).toLocaleString() : '—';
      var receivedButton = o.status === 'delivered' ? '<button type="button" class="btn btn-dd btn-sm confirm-received" data-id="' + o._id + '">Confirm I received this order</button>' : '';
      var payHint = o.paymentStatus === 'unpaid' ? '<p class="small text-muted mb-2">Payment is still pending. Complete your KBZPay payment and upload the transaction screenshot from checkout/order instructions.</p>' : (o.paymentStatus === 'submitted' ? '<p class="small text-muted mb-2">Your payment screenshot was submitted. Please wait while the shop verifies it.</p>' : '');
      return '<article class="account-order-card"><div class="account-order-head"><div><strong>' + o.orderNumber + '</strong><div class="small text-muted">Placed ' + date + '</div></div><div><span class="status ' + (stage >= 5 ? 'status-ship' : '') + '">' + orderStatusText(o) + '</span><div class="fw-bold mt-1">' + money(o.total) + '</div></div></div>' + (cancelled ? '<div class="alert alert-secondary mt-3 mb-0">This order was cancelled.</div>' : '<div class="order-progress">' + steps + '</div>') + payHint + '<div class="small"><strong>Items</strong><ul class="order-items-list">' + items + '</ul></div><div class="d-flex flex-wrap align-items-center gap-2 mt-2">' + receivedButton + '<span class="small text-muted">Payment: ' + String(o.paymentStatus || 'unpaid') + ' · KBZPay</span></div></article>';
    }).join(''));
  }
  async function loadMyOrders() {
    var host = $('#accountOrdersList'); if (!host.length) return;
    if (!currentUser()) { host.html('<div class="alert alert-warning">Please log in to view your orders.</div>'); return; }
    host.html('<div class="alert alert-light">Loading your orders…</div>');
    try { var data = await apiRequest('/orders/mine'); renderMyOrders(data.orders || []); }
    catch (err) { host.html('<div class="alert alert-danger">Could not load your orders: ' + String(err.message || 'Please try again.') + '</div>'); }
  }
  $(document).on('click', '#refreshMyOrders', loadMyOrders);
  $(document).on('click', '.confirm-received', async function () {
    var btn = $(this).prop('disabled', true);
    try { await apiRequest('/orders/' + encodeURIComponent(btn.data('id')) + '/received', { method: 'POST' }); toast('Thank you for confirming receipt!'); await loadMyOrders(); }
    catch (err) { toast(err.message || 'Could not confirm receipt.'); btn.prop('disabled', false); }
  });
  function restorePreferences() { var theme = localStorage.getItem('dd_theme'); if (theme) { document.documentElement.setAttribute('data-theme', theme); $('#themeToggle i').toggleClass('bi-moon-stars', theme !== 'dark').toggleClass('bi-sun', theme === 'dark'); } localStorage.setItem(CURRENCY_KEY, 'MMK'); var user = currentUser(); if (user) { $('#adFirst').val(user.first || ''); $('#adLast').val(user.last || ''); $('#adEmail').val(user.email || ''); $('#accWish').text(window.DD_WISHLIST ? window.DD_WISHLIST.get().length : 0); $('#accountWelcome').text(user.first ? 'Welcome, ' + user.first + '.' : 'Welcome back.'); $('.account-user-email').text(user.email || ''); $('.account-icon-link').attr('href', 'account.html').attr('aria-label', 'My account'); } else { $('.account-icon-link').attr('href', 'login.html').attr('aria-label', 'Log in'); if (document.body.getAttribute('data-page') === 'account') { location.replace('login.html?next=account'); } } var order = null; try { order = JSON.parse(localStorage.getItem('dd_last_order') || 'null'); } catch (e) { } if (order && $('#confOrder').length) { $('#confOrder').text(order.number); $('#confEmail').text(order.email); $('#confAddr').text(order.address); $('#confTotal').text(order.total); $('#confShip').text(order.status || 'Order received'); $('#confItems').html((order.items || []).map(function (i) { var p = window.DD_getProduct(i.id) || i; return '<li><span>' + p.name + ' × ' + i.qty + '</span><span>' + money(i.price * i.qty) + '</span></li>'; }).join('')); } }
  $(function () { restorePreferences(); if ($('#accountOrdersList').length) loadMyOrders(); loadProductPage(); applyFilters(); if (document.body.getAttribute('data-page') === 'home' && !localStorage.getItem('dd_newsletter_seen') && window.bootstrap) { setTimeout(function () { var modalEl = document.getElementById('newsletterModal'); if (modalEl) { bootstrap.Modal.getOrCreateInstance(modalEl).show(); localStorage.setItem('dd_newsletter_seen', '1'); } }, 9000); } var params = new URLSearchParams(location.search); if (params.get('cat')) $('.filter-cat[value="' + params.get('cat') + '"]').prop('checked', true); if (params.get('filter') === 'new') { $('#sortSelect').val('newest'); } if (params.get('cat') || params.get('filter') || params.get('q')) applyFilters(); if ($('#faqAcc').length) { $('#faqAcc .accordion-collapse').first().addClass('show'); } });
})(window, window.jQuery);



document.addEventListener("DOMContentLoaded", function () {
  const announcementBar = document.getElementById("announcementBar");
  const announcementClose = document.getElementById("announcementClose");
  if (!announcementBar || !announcementClose) return;
  try {
    if (localStorage.getItem("announcementClosed") === "true") {
      announcementBar.style.display = "none";
    }
    announcementClose.addEventListener("click", function () {
      announcementBar.style.display = "none";
      localStorage.setItem("announcementClosed", "true");
    });
  } catch (error) {
    announcementClose.addEventListener("click", function () {
      announcementBar.style.display = "none";
    });
  }
});
