$(document).ready(function () {
  var accItem = document.getElementsByClassName("k_nav_acc_Item");
  var accHD = document.getElementsByClassName("k_nav_acc_Heading");

  for (i = 0; i < accHD.length; i++) {
    accHD[i].addEventListener("click", toggleItem, false);
  }

  function toggleItem() {
    var itemClass = this.parentNode.className;
    for (i = 0; i < accItem.length; i++) {
      accItem[i].className = "k_nav_acc_Item k_nav_acc_close";
    }
    if (itemClass == "k_nav_acc_Item k_nav_acc_close") {
      this.parentNode.className = "k_nav_acc_Item k_nav_acc_open";
    }
  }

  $(".k-nav-btn-mobile").click(function () {
    var nav_mobile = this.getAttribute("data-mobile");

    if (nav_mobile == "false") {
      $(".k_nav_mobile_container").addClass("k_mob_display");
      $(".k-nav-btn-mobile").attr("data-mobile", "true");
      $(".k-nav-btn-mobile")
        .html(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M7.88428 20.1168L14.0011 14L20.1179 20.1168M20.1179 7.88318L13.9999 14L7.88428 7.88318" stroke="#5856CE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`);
      $("body").addClass("k_stop_scrolling");
    }
    if (nav_mobile == "true") {
      $(".k_nav_mobile_container").removeClass("k_mob_display");
      $(".k-nav-btn-mobile").attr("data-mobile", "false");
      $(".k-nav-btn-mobile")
        .html(` <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M6 7.99988H22.0003M6 14H22.0003M6 20.0001H22.0003" stroke="#5856CE" stroke-width="1.71432" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`);
      $("body").removeClass("k_stop_scrolling");
    }
  });

  $(".lp_page_mob_navlink").click(function () {
    $(".k_nav_mobile_container").removeClass("k_mob_display");
    $(".k-nav-btn-mobile").attr("data-mobile", "false");
    $(
      ".k-nav-btn-mobile"
    ).html(` <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M6 7.99988H22.0003M6 14H22.0003M6 20.0001H22.0003" stroke="#5856CE" stroke-width="1.71432" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`);
    $("body").removeClass("k_stop_scrolling");
  });

  $(".k_nav_acc_Heading").click(function () {
    $(".k_nav_mobile-links").scrollTop(0);
  });

  $(".product_list li").click(function () {
    $(".product_list li").removeClass("active");
    $(this).addClass("active");
    let productfind = $(this).attr("aria-details");
    $(".product_feature_section,.product_suggesting_section").removeClass(
      "product_visible"
    );
    $(`.${productfind}`).addClass("product_visible");
  });
});

if (window.scrollY >= 50) {
  $(".k-navbar,.k_navbar").addClass("k-add-nav-shadow");
} else {
  $(".k-navbar,.k_navbar").removeClass("k-add-nav-shadow");
}

$(window).scroll(function () {
  var scroll = $(window).scrollTop();
  if (scroll >= 50) {
    $(".k-navbar,.k_navbar").addClass("k-add-nav-shadow");
  } else {
    $(".k-navbar,.k_navbar").removeClass("k-add-nav-shadow");
  }
});

$(document).ready(function () {
  $(".k_closeNav").hover(function () {
    $(".k_dropdown").addClass("d-none");
    setTimeout(() => {
      $(".k_dropdown").removeClass("d-none");
    }, 50);
  });
});
