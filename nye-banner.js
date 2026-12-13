(function () {
  "use strict";
})();
(function () {
  "use strict";

  var CUTOFF = Date.UTC(2027, 0, 1, 8, 0, 0); // Jan 1, 2027, 12:00 a.m. Pacific
  var STORAGE_KEY = "nyeTicketBannerDismissed";

  if (Date.now() >= CUTOFF) {
    return;
  }

  try {
    if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
      return;
    }
  } catch (error) {}

  function track(eventName) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        event_category: "New Years Eve",
        event_label: "Bindaas Renton Dec 31"
      });
    }
  }

  function init() {
    if (!document.body || document.getElementById("nye-ticket-banner")) {
      return;
    }

    var style = document.createElement("style");
    style.id = "nye-ticket-banner-style";
    style.textContent = [
      "#nye-ticket-banner{position:fixed;top:0;left:0;right:0;z-index:9999;background:linear-gradient(90deg,#b8860b,#d4af37 35%,#f3d67b 50%,#d4af37 65%,#b8860b);color:#1c1503;font-family:Arial,Helvetica,sans-serif;text-align:center;box-shadow:0 1px 6px rgba(0,0,0,0.35);}",
      "#nye-ticket-banner a{display:block;padding:7px 40px 8px;color:#1c1503;text-decoration:none;line-height:1.3;}",
      "#nye-ticket-banner .nye-line-1{display:block;font-weight:700;font-size:min(15px,4vw);letter-spacing:0.2px;}",
      "#nye-ticket-banner .nye-line-2{display:block;font-size:min(14px,3.8vw);}",
      "#nye-ticket-banner .nye-line-2 strong{text-decoration:underline;}",
      "#nye-ticket-banner button{position:absolute;top:50%;right:4px;transform:translateY(-50%);background:transparent;border:0;color:#1c1503;font-size:22px;line-height:1;padding:8px 10px;cursor:pointer;}",
      "@media (min-width:760px){#nye-ticket-banner a{padding:9px 48px;}#nye-ticket-banner .nye-line-1,#nye-ticket-banner .nye-line-2{display:inline;font-size:15px;}#nye-ticket-banner .nye-line-2::before{content:\" \u00B7 \";}}"
    ].join("\n");
    document.head.appendChild(style);

    var banner = document.createElement("div");
    banner.id = "nye-ticket-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "New Year's Eve tickets");

    var link = document.createElement("a");
    link.href = "https://square.link/u/fbBJdvn4";
    link.innerHTML =
      "<span class=\"nye-line-1\">New Year's Eve at Bindaas Renton, Dec 31</span>" +
      "<span class=\"nye-line-2\">Live Singing and DJ. <strong>Buy tickets</strong></span>";

    var closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close banner");
    closeButton.textContent = "\u00D7";

    banner.appendChild(link);
    banner.appendChild(closeButton);
    document.body.insertBefore(banner, document.body.firstChild);

    var shifted = [];
    var candidates = document.querySelectorAll("body > *, body > * > *");
    Array.prototype.forEach.call(candidates, function (el) {
      if (el === banner || el.contains(banner)) {
        return;
      }
      var cs = window.getComputedStyle(el);
      if (cs.position !== "fixed" && cs.position !== "sticky") {
        return;
      }
      var rect = el.getBoundingClientRect();
      if (rect.top < -2 || rect.top > 300) {
        return;
      }
      if (rect.height < 20 || rect.height > 260) {
        return;
      }
      if (rect.width < window.innerWidth * 0.6) {
        return;
      }
      if (cs.position === "sticky") {
        var parent = el.parentElement;
        while (parent && parent !== document.body) {
          if (window.getComputedStyle(parent).position === "fixed") {
            return;
          }
          parent = parent.parentElement;
        }
      }
      shifted.push({
        el: el,
        inlineTop: el.style.top,
        computedTop: parseFloat(cs.top) || 0
      });
    });

    var bodyInlinePaddingTop = document.body.style.paddingTop;
    var bodyComputedPaddingTop =
      parseFloat(window.getComputedStyle(document.body).paddingTop) || 0;
    var htmlInlineScrollPaddingTop = document.documentElement.style.scrollPaddingTop;
    var htmlComputedScrollPaddingTop =
      window.getComputedStyle(document.documentElement).scrollPaddingTop;

    function applyOffset() {
      var height = banner.offsetHeight;
      shifted.forEach(function (item) {
        item.el.style.top = item.computedTop + height + "px";
      });
      document.body.style.paddingTop = bodyComputedPaddingTop + height + "px";
      if (htmlComputedScrollPaddingTop && htmlComputedScrollPaddingTop !== "auto") {
        document.documentElement.style.scrollPaddingTop =
          (parseFloat(htmlComputedScrollPaddingTop) || 0) + height + "px";
      }
    }

    var removed = false;
    function removeBanner(remember) {
      if (removed) {
        return;
      }
      removed = true;
      if (remember) {
        try {
          window.sessionStorage.setItem(STORAGE_KEY, "1");
        } catch (error) {}
      }
      window.removeEventListener("resize", applyOffset);
      shifted.forEach(function (item) {
        item.el.style.top = item.inlineTop;
      });
      document.body.style.paddingTop = bodyInlinePaddingTop;
      document.documentElement.style.scrollPaddingTop = htmlInlineScrollPaddingTop;
      if (banner.parentNode) {
        banner.parentNode.removeChild(banner);
      }
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    }

    link.addEventListener("click", function () {
      track("nye_ticket_banner_click");
    });

    closeButton.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      removeBanner(true);
    });

    applyOffset();
    window.addEventListener("resize", applyOffset);

    var msUntilCutoff = CUTOFF - Date.now();
    if (msUntilCutoff > 0 && msUntilCutoff < 2147483647) {
      window.setTimeout(function () {
        removeBanner(false);
      }, msUntilCutoff);
    }

    track("nye_ticket_banner_view");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
