/* Drip District - cart, wishlist and coupon storage */
(function (window, $) {
  'use strict';
  if (!$) return;
  var CART_KEY='dd_cart_v1', WISH_KEY='dd_wishlist_v1', COUPON_KEY='dd_coupon_v1';
  function read(key, fallback) { try { var v=JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch(e) { return fallback; } }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch(e) {} }
  function cart(){
    var items=read(CART_KEY, []);
    var changed=false;
    items=items.map(function(item){
      var product=window.DD_getProduct(item.id);
      if(product && Number(item.price)!==Number(product.price)){changed=true;return Object.assign({},item,{price:product.price});}
      return item;
    });
    if(changed) write(CART_KEY,items);
    return items;
  }
  function wishlist(){ return read(WISH_KEY, []); }
  function money(n){ return 'Ks '+Math.round(Number(n)||0).toLocaleString('en-US'); }
  function notify(message){ if(window.DD_toast) window.DD_toast(message); else { var $box=$('#toastBox'); if($box.length){$box.text(message).addClass('show');setTimeout(function(){$box.removeClass('show');},2600);} } }
  function countItems(items){ return items.reduce(function(sum,item){return sum+Number(item.qty||1);},0); }
  function productImage(p){ return p.image || 'assets/images/products/p'+String(p.id).padStart(2,'0')+'-1.jpg'; }
  function renderCart(){
    var items=cart(), count=countItems(items), subtotal=items.reduce(function(s,i){return s+i.price*i.qty;},0);
    $('#cartCount').text(count).toggleClass('is-zero',count===0);
    $('#miniCartSubtotal').text(money(subtotal));
    $('#miniCartEmpty,#cartEmpty').toggle(items.length===0);
    var $mini=$('#miniCartItems').empty();
    items.forEach(function(item){ var p=window.DD_getProduct(item.id)||item; $('<li class="mini-item"></li>').html('<img src="'+productImage(p)+'" alt=""><div><strong>'+p.name+'</strong><div class="small">'+(item.size?'Size: '+item.size+' · ':'')+money(item.price)+' × '+item.qty+'</div><button class="btn btn-link btn-sm p-0 dd-remove-cart" data-id="'+item.id+'" data-size="'+(item.size||'')+'">Remove</button></div>').appendTo($mini); });
    var $list=$('#cartItems').empty();
    items.forEach(function(item){ var p=window.DD_getProduct(item.id)||item; var $row=$('<li class="cart-item"></li>'); $row.html('<img class="ci-img" src="'+productImage(p)+'" alt="'+p.name+'"><div class="ci-info"><h3 class="h6 ci-name"><a href="product.html?id='+p.id+'">'+p.name+'</a></h3><p class="ci-meta small mb-1">'+(item.size?'Size: '+item.size+' · ':'')+money(item.price)+' each</p><div class="qty-box qty-sm"><button type="button" class="dd-qty-minus" data-id="'+item.id+'" data-size="'+(item.size||'')+'" aria-label="Decrease quantity">−</button><input type="number" class="ci-qty" value="'+item.qty+'" min="1" max="10" readonly><button type="button" class="dd-qty-plus" data-id="'+item.id+'" data-size="'+(item.size||'')+'" aria-label="Increase quantity">+</button></div></div><div class="ci-side"><span class="ci-price fw-bold">'+money(item.price*item.qty)+'</span><button type="button" class="btn btn-link small dd-remove-cart" data-id="'+item.id+'" data-size="'+(item.size||'')+'">Remove</button></div>'); $list.append($row); });
    $('[data-ship-msg]').text(subtotal>=225000?'You qualify for free shipping!':money(225000-subtotal)+' away from free shipping'); $('[data-ship-bar]').css('width',Math.min(100,subtotal/225000*100)+'%');
    $('#sumSub,#coSub').text(money(subtotal)); $('#sumShip,#coShip').text(subtotal===0?money(0):(subtotal>=225000?money(0):money(26955)));
    var discount=read(COUPON_KEY,null)==='DRIP10'?subtotal*.1:0; $('#sumDisc,#coDisc').text('-'+money(discount)); $('#sumTotal,#coTotal').text(money(subtotal+(subtotal>=225000||subtotal===0?0:26955)-discount));
    $('#checkoutItems').html(items.map(function(i){var p=window.DD_getProduct(i.id)||i;return '<li><span>'+p.name+' × '+i.qty+'</span><span>'+money(i.price*i.qty)+'</span></li>';}).join(''));
    
  }
  function renderWishlist(){
    var ids=wishlist(); $('#wishCount').text(ids.length).toggleClass('is-zero',ids.length===0);
    $('[data-id].btn-wish,[data-id].btn-wish-lg').each(function(){var active=ids.indexOf(Number($(this).attr('data-id')))!==-1;$(this).toggleClass('active',active).attr('aria-pressed',active?'true':'false').find('i').toggleClass('bi-heart-fill',active).toggleClass('bi-heart',!active);});
    var $grid=$('#wishGrid').empty(); ids.forEach(function(id){var p=window.DD_getProduct(id);if(!p)return;var $card=$('<div class="col-6 col-md-4 col-xl-3 product-col"></div>');$card.html('<div class="product-card"><a class="product-link" href="product.html?id='+p.id+'"><img class="img-fluid" src="'+productImage(p)+'" alt="'+p.name+'"><h3 class="product-name">'+p.name+'</h3></a><p class="product-price">'+money(p.price)+'</p><button class="btn btn-dd w-100 dd-wish-add" data-id="'+p.id+'">Add to cart</button><button class="btn btn-link w-100 dd-wish-remove" data-id="'+p.id+'">Remove from wishlist</button></div>');$grid.append($card);});
    $('#wishEmpty').toggle(ids.length===0);
  }
  function add(id,qty,size){var p=window.DD_getProduct(id);if(!p)return false;qty=Math.max(1,Math.min(10,Number(qty)||1));var items=cart();var found=items.find(function(i){return Number(i.id)===Number(id)&&String(i.size||'')===String(size||'');});if(found)found.qty=Math.min(10,found.qty+qty);else items.push({id:p.id,price:p.price,qty:qty,size:size||''});write(CART_KEY,items);renderCart();notify(p.name+' added to cart');return true;}
  function remove(id,size){write(CART_KEY,cart().filter(function(i){return !(Number(i.id)===Number(id)&&String(i.size||'')===String(size||''));}));renderCart();}
  function change(id,size,delta){var items=cart();var item=items.find(function(i){return Number(i.id)===Number(id)&&String(i.size||'')===String(size||'');});if(item){item.qty=Math.max(1,Math.min(10,item.qty+delta));write(CART_KEY,items);renderCart();}}
  function toggleWish(id){id=Number(id);var ids=wishlist();var index=ids.indexOf(id);if(index===-1){ids.push(id);notify('Added to wishlist');}else{ids.splice(index,1);notify('Removed from wishlist');}write(WISH_KEY,ids);renderWishlist();}
  $(document).on('click','.btn-wish,.btn-wish-lg',function(){toggleWish($(this).attr('data-id'));});
  $(document).on('click','.dd-remove-cart',function(){remove($(this).data('id'),$(this).data('size'));});
  $(document).on('click','.dd-qty-plus',function(){change($(this).data('id'),$(this).data('size'),1);});
  $(document).on('click','.dd-qty-minus',function(){change($(this).data('id'),$(this).data('size'),-1);});
  $(document).on('click','.dd-wish-remove',function(){toggleWish($(this).data('id'));});
  $(document).on('click','.dd-wish-add',function(){add($(this).data('id'),1,'');});
  $(document).on('submit','#couponForm',function(e){e.preventDefault();var code=String($('#coupon').val()||'').trim().toUpperCase();if(code==='DRIP10'){write(COUPON_KEY,code);$('#couponMsg').text('10% discount applied.').removeClass('text-danger').addClass('text-success');}else{$('#couponMsg').text('Invalid code. Try DRIP10.').removeClass('text-success').addClass('text-danger');}renderCart();});
  $(document).on('click','#resetFromEmpty',function(){write(CART_KEY,[]);renderCart();});
  window.DD_CART={get:cart,add:add,remove:remove,render:renderCart,subtotal:function(){return cart().reduce(function(s,i){return s+i.price*i.qty;},0);},clear:function(){write(CART_KEY,[]);write(COUPON_KEY,null);renderCart();}};
  window.DD_WISHLIST={get:wishlist,toggle:toggleWish,render:renderWishlist}; window.DD_money=money;
  $(function(){renderCart();renderWishlist();});
})(window, window.jQuery);
