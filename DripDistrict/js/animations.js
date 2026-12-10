/* Drip District - page motion and loading states */
(function(window,$){
  'use strict'; if(!$)return;
  $(function(){
    $('html').addClass('reveal-ready');
    var loader=document.getElementById('pageLoader');
    function hideLoader(){if(loader)loader.classList.add('is-hidden');}
    window.addEventListener('load',hideLoader);setTimeout(hideLoader,1200);
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!reduce&&'IntersectionObserver'in window){var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});},{threshold:.12});document.querySelectorAll('.reveal').forEach(function(el){observer.observe(el);});}else{$('.reveal').addClass('is-visible');}
    var $top=$('#backToTop');function checkTop(){var visible=window.scrollY>420;$top.toggleClass('show',visible).attr('aria-hidden',visible?'false':'true');}checkTop();$(window).on('scroll',checkTop);
    $top.on('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});});
  });
})(window,window.jQuery);
