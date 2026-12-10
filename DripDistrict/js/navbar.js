/* Drip District - navigation and live product search */
(function (window, $) {
  'use strict'; if(!$) return;
  function searchProducts(term){var list=window.DD_PRODUCTS||[];term=term.toLowerCase();return list.filter(function(p){return [p.name,p.category,p.brand,p.type,p.color].join(' ').toLowerCase().indexOf(term)!==-1;}).slice(0,6);}
  function showSuggestions(term){var $panel=$('#searchSuggestions');if(!$panel.length)$panel=$('#searchPanel');if(!term){$panel.empty().hide();return;}var results=searchProducts(term);$panel.empty();if(!results.length){$panel.html('<div class="p-3 small">No matching products found.</div>').show();return;}results.forEach(function(p){$('<li><a href="product.html?id='+p.id+'"><img src="'+p.image+'" alt=""><span><strong>'+p.name+'</strong><small class="d-block">'+(window.DD_money?window.DD_money(p.price):'$'+p.price.toFixed(2))+'</small></span></a></li>').appendTo($panel);});$panel.show();}
  $(document).on('input','#searchInput',function(){showSuggestions($(this).val().trim());});
  $(document).on('keydown','#searchInput',function(e){if(e.key==='Enter'){e.preventDefault();var term=$(this).val().trim();if(term)window.location.href='shop.html?q='+encodeURIComponent(term);}});
  $(document).on('click',function(e){if(!$(e.target).closest('.search-box,#searchPanel,#searchSuggestions').length)$('#searchSuggestions').hide();});
  $(document).on('click','.mega-menu a,.dropdown-menu a',function(){var el=document.querySelector('#mobileMenu');if(el&&window.bootstrap){var instance=bootstrap.Offcanvas.getInstance(el);if(instance)instance.hide();}});
  $(function(){var params=new URLSearchParams(window.location.search);var q=params.get('q');if(q&&$('#searchInput').length)$('#searchInput').val(q);});
})(window,window.jQuery);
