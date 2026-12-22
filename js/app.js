/* Sport Center Imports — POC single-page app (hash routing, no build step).
   All lead forms run in DEMO MODE: validated, saved to localStorage, never sent. */
(function () {
  "use strict";
  var D = window.SCI, dealer = D.dealer, vehicles = D.vehicles;
  var main = document.getElementById("main");

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return n == null ? "Call for price" : "$" + Number(n).toLocaleString("en-US"); }
  function miles(n) { return n == null ? "Mileage: ask us" : Number(n).toLocaleString("en-US") + " mi"; }
  function monthly(price, down, apr, term) {
    var principal = Math.max(0, price - down), r = apr / 100 / 12;
    if (!principal) return 0;
    if (!r) return principal / term;
    return principal * r / (1 - Math.pow(1 + r, -term));
  }
  function estPayment(price) { return Math.round(monthly(price, Math.round(price * 0.1), 8.9, 60)); }
  function byId(id) { return vehicles.filter(function (v) { return String(v.id) === String(id); })[0]; }
  function title(v) { return v.year + " " + v.make + " " + v.model; }
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    setTimeout(function () { t.classList.remove("show"); }, 3200);
  }
  function photoHtml(v, cls) {
    if (v.photo) return '<img src="' + esc(v.photo) + '" alt="' + esc(title(v) + " " + (v.trim || "") + " for sale in Daphne, AL") + '" loading="lazy" onerror="this.outerHTML=window.SCI_PLACEHOLDER">';
    return '<div class="photo-placeholder"><span style="font-size:2rem">🚗</span><span>Photos on the current listing</span><small>Tap through or call ' + dealer.phoneDisplay + '</small></div>';
  }
  window.SCI_PLACEHOLDER = '<div class="photo-placeholder"><span style="font-size:2rem">🚗</span><span>Photo unavailable in demo</span></div>';
  function badgeFor(v) {
    if (v.mileage != null && v.mileage < 30000 && v.year >= 2021) return "Low miles";
    if (v.price != null && v.price < 15000) return "Budget pick";
    if (v.year >= 2024) return "Nearly new";
    return "";
  }
  function vehicleCard(v) {
    var b = badgeFor(v);
    return '<article class="vehicle-card">' +
      '<a class="photo" href="#/vehicle/' + v.id + '" aria-label="View ' + esc(title(v)) + '">' + photoHtml(v) +
      (b ? '<span class="badge">' + b + '</span>' : '') +
      '<span class="badge badge-cat">' + esc(v.category) + '</span></a>' +
      '<div class="vehicle-body">' +
      '<h3><a href="#/vehicle/' + v.id + '">' + esc(title(v)) + '</a></h3>' +
      '<p class="trim">' + esc(v.trim || v.bodyType || "") + '</p>' +
      '<div class="spec-row"><span>🛣 ' + miles(v.mileage) + '</span>' +
      (v.drivetrain ? '<span>⚙ ' + esc(v.drivetrain) + '</span>' : '') +
      (v.exterior ? '<span>🎨 ' + esc(v.exterior) + '</span>' : '') + '</div>' +
      '<div class="price-row"><span class="price">' + money(v.price) + '</span>' +
      (v.price ? '<span class="payment">est. $' + estPayment(v.price).toLocaleString() + '/mo*</span>' : '') + '</div>' +
      '<div class="card-actions">' +
      '<a class="btn btn-primary btn-sm" href="#/vehicle/' + v.id + '">View Details</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/schedule?vehicle=' + v.id + '">Test Drive</a>' +
      '</div></div></article>';
  }
  function stars(n) { return '<span class="stars" aria-label="' + n + ' out of 5 stars">' + "★★★★★".slice(0, n) + '<span class="sr">' + n + ' stars</span></span>'; }
  function reviewCard(r) {
    return '<article class="review-card">' + stars(r.stars) + '<blockquote>“' + esc(r.text) + '”</blockquote>' +
      '<footer>' + esc(r.name) + ' · ' + esc(r.date) + '</footer></article>';
  }
  function ctaBand() {
    return '<section class="section-tight"><div class="wrap"><div class="cta-grid">' +
      ctaCard("💳", "Apply For Credit", "Two-minute pre-qualification. No sensitive identifiers up front — a real person reviews your options.", "#/apply", "Get Pre-Qualified") +
      ctaCard("🔁", "Value Your Trade-In", "Tell us about your current vehicle and we'll confirm a real offer after a quick appraisal.", "#/trade", "Value My Trade") +
      ctaCard("💵", "Sell A Car", "We buy cars in Daphne. Get a free quote without buying anything from us.", "#/sell", "Get My Free Quote") +
      ctaCard("🔎", "Vehicle Finder", "Don't see it on the lot? Tell us what you want and we'll hunt it down for you.", "#/finder", "Find My Vehicle") +
      '</div></div></section>';
  }
  function ctaCard(icon, h, p, href, label) {
    return '<div class="cta-card"><div class="icon" aria-hidden="true">' + icon + '</div><h3>' + h + '</h3><p>' + p + '</p>' +
      '<a class="btn btn-dark btn-sm" href="' + href + '">' + label + '</a></div>';
  }
  function visitSection() {
    return '<section class="section band-dark"><div class="wrap"><div class="grid grid-2">' +
      '<div><p class="kicker">Visit Us</p><h2>On Highway 98 in Daphne</h2>' +
      '<p>' + dealer.address + '<br><a href="' + dealer.phoneHref + '" style="color:var(--yellow);font-weight:800">' + dealer.phoneDisplay + '</a></p>' +
      '<p>Test drives are by appointment so your vehicle is pulled up, fueled, and ready when you arrive. Sundays are appointment-only — book ahead and we\'ll be there.</p>' +
      '<p><a class="btn btn-primary" href="#/schedule">Schedule a Visit</a> ' +
      '<a class="btn btn-yellow" href="' + dealer.directions + '" target="_blank" rel="noopener">Get Driving Directions</a></p></div>' +
      '<div class="info-card" style="color:var(--ink)"><h3>Hours</h3><table class="hours-table">' +
      dealer.hours.map(function (h) { return '<tr><td>' + h[0] + '</td><td>' + h[1] + '</td></tr>'; }).join("") +
      '</table></div></div></div></section>';
  }
  function setTitle(t) { document.title = t + " | Sport Center Imports, Daphne AL"; }
  function render(html, titleText) {
    main.innerHTML = html; setTitle(titleText);
    window.scrollTo(0, 0); main.focus({ preventScroll: true });
  }

  /* ---------- Home ---------- */
  function homePage() {
    var featured = vehicles.slice().sort(function (a, b) { return (b.year - a.year) || ((a.mileage || 9e9) - (b.mileage || 9e9)); }).slice(0, 6);
    var hero = featured[0] || vehicles[0];
    var makes = uniq(vehicles.map(function (v) { return v.make; }));
    var cats = ["Cars", "SUVs", "Trucks", "Boats & RVs"].map(function (c) {
      var n = vehicles.filter(function (v) { return v.category === c; }).length;
      var icon = { "Cars": "🚗", "SUVs": "🚙", "Trucks": "🛻", "Boats & RVs": "🚤" }[c];
      var blurb = { "Cars": "Sedans & coupes for the daily drive", "SUVs": "Three-row family haulers & crossovers", "Trucks": "Work-ready pickups, FX4 to Z71", "Boats & RVs": "Pontoons & campers for the Gulf Coast" }[c];
      return '<a class="cat-tile" href="#/inventory?category=' + encodeURIComponent(c) + '"><span class="icon" aria-hidden="true">' + icon + '</span>' +
        '<h3>' + c + '</h3><p>' + blurb + '</p><p class="count">' + n + ' available →</p></a>';
    }).join("");
    render(
      '<section class="hero"><div class="wrap hero-grid"><div>' +
      '<span class="eyebrow">★ Best of Baldwin 2025 · Nappies Award Winner</span>' +
      '<h1>Quality used cars in Daphne, <span class="accent">without the games.</span></h1>' +
      '<p class="hero-sub">Fair prices, superior service, and treating customers right — that\'s how a family-owned lot on Highway 98 has earned ' + dealer.reviewCount + ' five-star reviews and repeat buyers across the Eastern Shore.</p>' +
      '<div class="search-card"><h2>Find your next vehicle</h2><form id="heroSearch"><div class="search-grid">' +
      '<div class="field"><label for="hs-make">Make</label><select id="hs-make"><option value="">Any make</option>' +
      makes.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join("") + '</select></div>' +
      '<div class="field"><label for="hs-cat">Type</label><select id="hs-cat"><option value="">Any type</option><option>Cars</option><option>SUVs</option><option>Trucks</option><option>Boats &amp; RVs</option></select></div>' +
      '<div class="field"><label for="hs-price">Max price</label><select id="hs-price"><option value="">Any price</option><option value="15000">Under $15,000</option><option value="25000">Under $25,000</option><option value="40000">Under $40,000</option><option value="60000">Under $60,000</option></select></div>' +
      '<div class="field"><label aria-hidden="true">&nbsp;</label><button class="btn btn-primary btn-block" type="submit">Search ' + vehicles.length + ' Vehicles</button></div>' +
      '</div></form></div></div>' +
      (hero && hero.photo ? '<figure class="hero-photo" style="margin:0"><a href="#/vehicle/' + hero.id + '">' + photoHtml(hero) + '</a>' +
        '<figcaption><span>' + esc(title(hero) + " " + (hero.trim || "")) + ' · ' + miles(hero.mileage) + '</span><span class="price">' + money(hero.price) + '</span></figcaption></figure>' : '') +
      '</div></section>' +
      '<div class="trust-bar"><div class="wrap trust-inner">' +
      '<span>⭐ <strong>' + dealer.reviewCount + ' reviews</strong> from real buyers</span>' +
      '<span>👨‍👩‍👧 Family-owned in Daphne <strong>since 1988</strong></span>' +
      '<span>🏷️ Straightforward, <strong>no-haggle-style pricing</strong></span>' +
      '<span>📅 Test drives <strong>by appointment</strong> — vehicle ready when you are</span>' +
      '</div></div>' +
      '<section class="section"><div class="wrap"><div class="section-head"><div><p class="kicker">Shop by category</p><h2>What are you looking for?</h2></div>' +
      '<a class="btn btn-ghost" href="#/inventory">View All Inventory →</a></div>' +
      '<div class="grid grid-4">' + cats + '</div></div></section>' +
      '<section class="section" style="padding-top:0"><div class="wrap"><div class="section-head"><div><p class="kicker">Featured inventory</p><h2>Fresh on the lot</h2>' +
      '<p>Real vehicles, real prices, real mileage — with an estimated payment on every card. *Estimate assumes 10% down, 8.9% APR, 60 months; your actual terms depend on approval.</p></div>' +
      '<a class="btn btn-primary" href="#/inventory">Browse All ' + vehicles.length + ' →</a></div>' +
      '<div class="grid grid-3">' + featured.map(vehicleCard).join("") + '</div></div></section>' +
      ctaBand() +
      '<section class="section band-red"><div class="wrap"><div class="grid grid-2" style="align-items:center">' +
      '<div><h2>We buy cars in Daphne!</h2><p>Trade it in or sell it outright — get top value for your investment with a free, no-obligation quote.</p></div>' +
      '<div style="text-align:right"><a class="btn btn-yellow" href="#/sell" style="font-size:1.1rem;padding:16px 30px">Get Your Free Quote</a></div>' +
      '</div></div></section>' +
      '<section class="section"><div class="wrap"><div class="section-head"><div><p class="kicker">Why buy here</p><h2>The way car buying should feel</h2></div></div>' +
      '<div class="grid grid-3">' +
      whyCard("🤝", "No pressure, ever", "Our reviews say it best: friendly, straightforward, and smooth from start to finish. Browse at your pace; we're here when you need us.") +
      whyCard("🏷️", "Fair, transparent pricing", "The price on the windshield is the price we stand behind — no games, no surprise add-ons at the desk.") +
      whyCard("📋", "History reports available", "Ask us about CARFAX on any vehicle. We'd rather you know everything before you buy than hear about it after.") +
      whyCard("💳", "Financing for real life", "Strong credit, rebuilding credit, or first car — we work with lenders who look at the whole picture, not just a score.") +
      whyCard("🔁", "Top trade-in value", "Trucks and SUVs hold value on the Eastern Shore. Get a real offer based on your actual vehicle, not an algorithm's guess.") +
      whyCard("📍", "Local & accountable", "Family-owned on Highway 98 since 1988. When you call, you talk to the people who own the place.") +
      '</div></div></section>' +
      '<section class="section" style="padding-top:0"><div class="wrap"><div class="section-head"><div><p class="kicker">Reviews</p><h2>Neighbors who bought here</h2></div>' +
      '<a class="btn btn-ghost" href="#/reviews">Read More Reviews →</a></div>' +
      '<div class="grid grid-3">' + D.reviews.slice(0, 3).map(reviewCard).join("") + '</div></div></section>' +
      visitSection() +
      '<section class="section"><div class="wrap"><div class="section-head"><div><p class="kicker">From the blog</p><h2>Smart buying, Baldwin County style</h2></div>' +
      '<a class="btn btn-ghost" href="#/blog">All Articles →</a></div>' +
      '<div class="grid grid-3">' + D.blog.map(blogCard).join("") + '</div></div></section>',
      "Used Cars, Trucks & SUVs in Daphne, AL");
    document.getElementById("heroSearch").addEventListener("submit", function (e) {
      e.preventDefault();
      var q = [];
      var mk = document.getElementById("hs-make").value, ct = document.getElementById("hs-cat").value, pr = document.getElementById("hs-price").value;
      if (mk) q.push("make=" + encodeURIComponent(mk));
      if (ct) q.push("category=" + encodeURIComponent(ct));
      if (pr) q.push("maxPrice=" + pr);
      location.hash = "#/inventory" + (q.length ? "?" + q.join("&") : "");
    });
  }
  function whyCard(icon, h, p) {
    return '<div class="info-card"><div style="font-size:1.8rem" aria-hidden="true">' + icon + '</div><h3>' + h + '</h3><p style="color:var(--muted);margin:0">' + p + '</p></div>';
  }
  function blogCard(b) {
    return '<article class="blog-card"><p class="meta">' + esc(b.date) + ' · Buying Guide</p><h3>' + esc(b.title) + '</h3><p>' + esc(b.excerpt) + '</p>' +
      '<a href="#/blog/' + b.slug + '">Read article →</a></article>';
  }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }

  /* ---------- Inventory ---------- */
  function inventoryPage(params) {
    var makes = uniq(vehicles.map(function (v) { return v.make; }));
    var bodies = uniq(vehicles.map(function (v) { return v.bodyType; }));
    var years = uniq(vehicles.map(function (v) { return String(v.year); })).sort().reverse();
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Inventory</p>' +
      '<h1>Used Cars &amp; Trucks For Sale in Daphne, AL</h1>' +
      '<p>Featured snapshot from the current site — cars, SUVs, trucks, even a pontoon boat and RVs. Filter by what matters, check the estimated payment, then schedule a test drive. Full live inventory plugs in here at launch.</p></div></section>' +
      '<section class="section-tight"><div class="wrap"><div class="inv-layout">' +
      '<aside class="filters" aria-label="Inventory filters"><h2>Filter vehicles</h2>' +
      '<div class="field"><label for="f-q">Search</label><input id="f-q" type="search" placeholder="Tahoe, F-150, Escalade…" value="' + esc(params.q || "") + '"></div>' +
      '<div class="field"><label for="f-make">Make</label><select id="f-make"><option value="">Any make</option>' +
      makes.map(function (m) { return '<option' + (params.make === m ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join("") + '</select></div>' +
      '<div class="field"><label for="f-body">Body type</label><select id="f-body"><option value="">Any body type</option>' +
      bodies.map(function (b) { return '<option' + (params.body === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join("") + '</select></div>' +
      '<div class="field"><label for="f-year">Year</label><select id="f-year"><option value="">Any year</option>' +
      years.map(function (y) { return '<option' + (params.year === y ? ' selected' : '') + '>' + y + '</option>'; }).join("") + '</select></div>' +
      '<div class="field"><label for="f-price">Max price</label><select id="f-price"><option value="">Any price</option>' +
      [10000, 15000, 20000, 30000, 40000, 50000, 70000].map(function (p) {
        return '<option value="' + p + '"' + (String(params.maxPrice) === String(p) ? ' selected' : '') + '>Under ' + money(p) + '</option>';
      }).join("") + '</select></div>' +
      '<button class="btn btn-ghost btn-block" id="f-reset" type="button">Reset filters</button>' +
      '<p class="hint" style="margin-top:14px">Don\'t see what you want? <a href="#/finder">Use the Vehicle Finder</a> and we\'ll hunt it down.</p></aside>' +
      '<div><div class="chip-row" role="group" aria-label="Category">' +
      ["All", "Cars", "SUVs", "Trucks", "Boats & RVs"].map(function (c) {
        var active = (params.category || "All") === c;
        return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + active + '">' + c + '</button>';
      }).join("") + '</div>' +
      '<div class="inv-toolbar"><span class="count" id="inv-count" role="status"></span>' +
      '<label>Sort by <select id="f-sort"><option value="featured">Featured</option><option value="price-asc">Price: Low to High</option>' +
      '<option value="price-desc">Price: High to Low</option><option value="miles-asc">Mileage: Low to High</option>' +
      '<option value="year-desc">Year: Newest First</option><option value="year-asc">Year: Oldest First</option></select></label></div>' +
      '<div id="inv-results"></div>' +
      '<p style="color:var(--muted);font-size:.88rem;margin-top:18px">*Estimated payment assumes 10% down, 8.9% APR, 60-month term, before tax/title/fees. Actual terms subject to lender approval. Prices and availability from Dec 22, 2026 snapshot — call ' + dealer.phoneDisplay + ' to confirm.</p>' +
      '</div></div></div></section>',
      "Inventory — Used Cars & Trucks in Daphne, AL");
    var state = { category: params.category || "All" };
    function apply() {
      var q = document.getElementById("f-q").value.trim().toLowerCase();
      var mk = document.getElementById("f-make").value, bd = document.getElementById("f-body").value;
      var yr = document.getElementById("f-year").value, pr = document.getElementById("f-price").value;
      var sort = document.getElementById("f-sort").value;
      var list = vehicles.filter(function (v) {
        if (state.category !== "All" && v.category !== state.category) return false;
        if (mk && v.make !== mk) return false;
        if (bd && v.bodyType !== bd) return false;
        if (yr && String(v.year) !== yr) return false;
        if (pr && (v.price == null || v.price > Number(pr))) return false;
        if (q && (title(v) + " " + (v.trim || "") + " " + v.category).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
      var sorters = {
        "price-asc": function (a, b) { return (a.price || 9e9) - (b.price || 9e9); },
        "price-desc": function (a, b) { return (b.price || 0) - (a.price || 0); },
        "miles-asc": function (a, b) { return (a.mileage == null ? 9e9 : a.mileage) - (b.mileage == null ? 9e9 : b.mileage); },
        "year-desc": function (a, b) { return b.year - a.year; },
        "year-asc": function (a, b) { return a.year - b.year; }
      };
      if (sorters[sort]) list.sort(sorters[sort]);
      document.getElementById("inv-count").textContent = list.length + (list.length === 1 ? " vehicle" : " vehicles") + " found";
      document.getElementById("inv-results").innerHTML = list.length
        ? '<div class="grid grid-3" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr))">' + list.map(vehicleCard).join("") + '</div>'
        : '<div class="empty-state"><div class="icon">🔎</div><h3>No vehicles match those filters</h3>' +
          '<p>Try widening your price range — or tell us what you\'re hunting for and we\'ll find it.</p>' +
          '<p><a class="btn btn-primary" href="#/finder">Vehicle Finder</a> <a class="btn btn-ghost" href="#/inventory">Clear Filters</a></p></div>';
    }
    ["f-q", "f-make", "f-body", "f-year", "f-price", "f-sort"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", apply);
      document.getElementById(id).addEventListener("change", apply);
    });
    document.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.category = btn.getAttribute("data-cat");
        document.querySelectorAll("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        apply();
      });
    });
    document.getElementById("f-reset").addEventListener("click", function () { location.hash = "#/inventory"; });
    apply();
  }

  /* ---------- Vehicle detail ---------- */
  function vehiclePage(id) {
    var v = byId(id);
    if (!v) { render('<section class="section"><div class="wrap empty-state"><h2>Vehicle not found</h2><p>It may have sold. Browse what\'s on the lot now.</p><a class="btn btn-primary" href="#/inventory">View Inventory</a></div></section>', "Vehicle Not Found"); return; }
    var s = v.specs || {};
    function row(label, val) {
      return '<tr><th scope="row">' + label + '</th><td>' + (val ? esc(val) : '<span class="ask">Ask us</span>') + '</td></tr>';
    }
    var similar = vehicles.filter(function (x) { return x.id !== v.id && x.category === v.category; })
      .sort(function (a, b) { return Math.abs((a.price || 0) - (v.price || 0)) - Math.abs((b.price || 0) - (v.price || 0)); }).slice(0, 3);
    render(
      '<section class="section-tight"><div class="wrap">' +
      '<p><a href="#/inventory">← Back to Inventory</a></p>' +
      '<div class="vdp-grid"><div>' +
      '<p class="kicker">' + esc(v.category) + (v.stock ? ' · Stock #' + esc(v.stock) : '') + '</p>' +
      '<h1 style="font-size:clamp(1.7rem,4vw,2.6rem)">' + esc(title(v)) + '</h1>' +
      '<p style="color:var(--muted);font-size:1.1rem">' + esc(v.trim || "") + '</p>' +
      '<div class="vdp-photo">' + photoHtml(v) + '</div>' +
      '<p style="color:var(--muted);font-size:.9rem;margin-top:10px">Photo from current listing. ' +
      (v.vdpUrl ? '<a href="' + esc(v.vdpUrl) + '" target="_blank" rel="noopener">See all photos &amp; CARFAX on the current site ↗</a>' : '') + '</p>' +
      '<h2 style="margin-top:34px">About this ' + esc(v.model) + '</h2>' +
      '<p>' + esc(v.description || ("This " + title(v) + " " + (v.trim || "") + " is on our lot in Daphne with " + miles(v.mileage) + ". Like everything we sell, it's priced straightforwardly — the number you see is the number we stand behind. Schedule a test drive and we'll have it pulled up and ready, or start your deal online and we'll have the paperwork moving before you arrive.")) + '</p>' +
      '<h2 style="margin-top:30px">Specifications</h2><table class="spec-table">' +
      row("Year", v.year) + row("Make", v.make) + row("Model", v.model) + row("Trim", v.trim) +
      row("Body type", v.bodyType) + row("Mileage", v.mileage == null ? "" : Number(v.mileage).toLocaleString() + " miles") +
      row("Drivetrain", v.drivetrain || s.drivetrain) + row("Engine", s.engine) + row("Transmission", s.transmission) +
      row("Exterior color", v.exterior || s.exterior) + row("Interior", s.interior) +
      row("Stock #", v.stock) + row("VIN", s.vin) +
      '</table>' +
      '<p style="color:var(--muted);font-size:.9rem;margin-top:12px">Specs marked “Ask us” weren\'t published on the current listing — call or text ' + dealer.phoneDisplay + ' and we\'ll confirm. History report (CARFAX) available on request.</p>' +
      '<div class="calc-card" style="margin-top:30px"><h2>Payment estimator</h2>' +
      '<p style="color:var(--muted)">Slide to see how down payment, term and rate change your monthly payment. Estimate only — final terms depend on lender approval.</p>' +
      rangeRow("down", "Down payment", 0, Math.round((v.price || 20000) * 0.6), Math.round((v.price || 20000) * 0.1), 250, "$") +
      rangeRow("term", "Term (months)", 24, 84, 60, 12, "") +
      rangeRow("apr", "APR %", 0, 24, 8.9, 0.1, "") +
      '<p>Estimated payment<br><span class="big-payment" id="vdp-payment"></span> <span style="color:var(--muted)">/month</span></p>' +
      '<p><a class="btn btn-primary" href="#/apply?vehicle=' + v.id + '">Get Pre-Qualified</a> <a class="btn btn-ghost" href="#/calculator?price=' + (v.price || "") + '">Full Loan Calculator</a></p></div>' +
      '</div>' +
      '<aside class="buy-box"><p class="kicker" style="margin:0">Our price</p>' +
      '<div class="price">' + money(v.price) + '</div>' +
      (v.price ? '<div class="payment">est. $' + estPayment(v.price).toLocaleString() + '/mo · 10% down, 60 mo*</div>' : '') +
      '<div class="spec-row" style="margin-top:12px"><span>🛣 ' + miles(v.mileage) + '</span>' +
      (v.drivetrain ? '<span>⚙ ' + esc(v.drivetrain) + '</span>' : '') +
      (v.exterior ? '<span>🎨 ' + esc(v.exterior) + '</span>' : '') + '</div>' +
      '<div class="cta-stack">' +
      '<a class="btn btn-primary btn-block" href="#/schedule?vehicle=' + v.id + '">📅 Schedule Test Drive</a>' +
      '<a class="btn btn-dark btn-block" href="#/start-deal/' + v.id + '">🚀 Start My Deal</a>' +
      '<div class="cta-row"><a class="btn btn-ghost" href="' + dealer.phoneHref + '">☎ Call Us</a>' +
      '<a class="btn btn-ghost" href="' + dealer.smsHref + '?&body=' + encodeURIComponent("Hi! I'm interested in the " + title(v) + " " + (v.trim || "") + " listed at " + money(v.price) + ". Is it still available?") + '">💬 Text Us</a></div>' +
      '<a class="btn btn-ghost btn-block" href="#/lead/check-availability?vehicle=' + v.id + '">✔ Check Availability</a>' +
      '<div class="cta-row"><a class="btn btn-ghost btn-sm" href="#/lead/price-drop?vehicle=' + v.id + '">🔔 Price Drop Alerts</a>' +
      '<a class="btn btn-ghost btn-sm" href="#/lead/send-friend?vehicle=' + v.id + '">✉ Send To A Friend</a></div>' +
      '<button class="btn btn-ghost btn-block" id="shareBtn" type="button">🔗 Share This Vehicle</button>' +
      (v.vdpUrl ? '<a class="btn btn-ghost btn-block" href="' + esc(v.vdpUrl) + '" target="_blank" rel="noopener">Original Listing &amp; CARFAX ↗</a>' : '') +
      '</div>' +
      '<p style="color:var(--muted);font-size:.88rem;margin-top:16px">⭐ ' + dealer.reviewCount + ' reviews · Family-owned since 1988 · ' + dealer.address + '</p>' +
      '</aside></div>' +
      (similar.length ? '<section style="margin-top:52px"><div class="section-head"><h2>Similar vehicles</h2><a class="btn btn-ghost" href="#/inventory?category=' + encodeURIComponent(v.category) + '">More ' + esc(v.category) + ' →</a></div>' +
        '<div class="grid grid-3">' + similar.map(vehicleCard).join("") + '</div></section>' : '') +
      '</div></section>',
      title(v) + " " + (v.trim || ""));
    function upd() {
      var down = Number(document.getElementById("r-down").value), term = Number(document.getElementById("r-term").value), apr = Number(document.getElementById("r-apr").value);
      document.getElementById("o-down").textContent = money(down);
      document.getElementById("o-term").textContent = term + " mo";
      document.getElementById("o-apr").textContent = apr.toFixed(1) + "%";
      document.getElementById("vdp-payment").textContent = "$" + Math.round(monthly(v.price || 0, down, apr, term)).toLocaleString();
    }
    ["r-down", "r-term", "r-apr"].forEach(function (id) { document.getElementById(id).addEventListener("input", upd); });
    upd();
    document.getElementById("shareBtn").addEventListener("click", function () {
      var url = location.href;
      if (navigator.share) { navigator.share({ title: title(v) + " at Sport Center Imports", url: url }).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(function () { toast("Link copied — send it to a friend!"); }); }
      else toast(url);
    });
  }
  function rangeRow(id, label, min, max, val, step) {
    return '<div class="range-row"><label for="r-' + id + '">' + label + '</label><output id="o-' + id + '"></output>' +
      '<input type="range" id="r-' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></div>';
  }

  /* ---------- Demo lead-form engine ---------- */
  function saveLead(type, data) {
    try {
      var leads = JSON.parse(localStorage.getItem("sci_demo_leads") || "[]");
      leads.push({ type: type, at: new Date().toISOString(), data: data });
      localStorage.setItem("sci_demo_leads", JSON.stringify(leads));
    } catch (e) { /* private mode */ }
  }
  function fieldHtml(f, values) {
    var val = values[f.name] || f.default || "";
    var req = f.required ? ' aria-required="true"' : "";
    var inner = "";
    if (f.type === "select") {
      inner = '<select id="fld-' + f.name + '" name="' + f.name + '"' + req + '><option value="">Choose…</option>' +
        f.options.map(function (o) {
          var v = typeof o === "string" ? o : o.value, l = typeof o === "string" ? o : o.label;
          return '<option value="' + esc(v) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>';
        }).join("") + '</select>';
    } else if (f.type === "radio") {
      inner = '<div class="radio-grid" role="radiogroup" aria-label="' + esc(f.label) + '">' + f.options.map(function (o) {
        return '<label class="radio-card"><input type="radio" name="' + f.name + '" value="' + esc(o) + '"' + (val === o ? ' checked' : '') + '> <span>' + esc(o) + '</span></label>';
      }).join("") + '</div>';
    } else if (f.type === "textarea") {
      inner = '<textarea id="fld-' + f.name + '" name="' + f.name + '" rows="4" placeholder="' + esc(f.placeholder || "") + '"' + req + '>' + esc(val) + '</textarea>';
    } else if (f.type === "checkbox") {
      inner = '<label class="radio-card"><input type="checkbox" id="fld-' + f.name + '" name="' + f.name + '" value="Yes"' + (val ? ' checked' : '') + '> <span>' + esc(f.checkboxLabel || f.label) + '</span></label>';
    } else {
      inner = '<input id="fld-' + f.name + '" name="' + f.name + '" type="' + (f.type || "text") + '" value="' + esc(val) +
        '" placeholder="' + esc(f.placeholder || "") + '"' + (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : "") +
        (f.inputmode ? ' inputmode="' + f.inputmode + '"' : "") + req + '>';
    }
    return '<div class="field" data-field="' + f.name + '">' +
      (f.type === "checkbox" ? "" : '<label for="fld-' + f.name + '">' + esc(f.label) + (f.required ? ' *' : '') + '</label>') +
      inner + (f.hint ? '<p class="hint">' + esc(f.hint) + '</p>' : '') +
      '<p class="error" role="alert">Please ' + (f.type === "select" || f.type === "radio" ? "choose" : "enter") + ' ' + esc(f.label.toLowerCase()) + (f.name === "email" ? " (a valid email)" : f.name === "phone" ? " (a valid phone number)" : "") + '.</p></div>';
  }
  function validField(f, val) {
    if (!f.required) return true;
    if (!val || !String(val).trim()) return false;
    if (f.name === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    if (f.name === "phone") return val.replace(/\D/g, "").length >= 10;
    return true;
  }
  /* config: {type,title,intro,steps:[{heading,fields:[...]}],successTitle,successText,summaryLabels} */
  function leadForm(config, prefill) {
    var values = Object.assign({}, prefill || {});
    var step = 0;
    function draw() {
      var s = config.steps[step];
      render(
        '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">' + esc(config.kicker || "Sport Center Imports") + '</p>' +
        '<h1>' + esc(config.title) + '</h1><p>' + esc(config.intro) + '</p></div></section>' +
        '<section class="section-tight"><div class="wrap"><form class="form-card" id="leadForm" novalidate>' +
        '<div class="demo-note"><strong>Proof of concept:</strong> submissions are not sent yet. In the live site this goes straight to the dealership — try it out, nothing leaves your browser.</div>' +
        (config.steps.length > 1 ? '<div class="progress" aria-hidden="true">' + config.steps.map(function (_, i) {
          return '<span class="' + (i <= step ? 'done' : '') + '"></span>';
        }).join("") + '</div><p class="step-label">Step ' + (step + 1) + ' of ' + config.steps.length + ' — ' + esc(s.heading) + '</p>' : '') +
        '<h2 style="font-size:1.3rem">' + esc(s.heading) + '</h2>' +
        s.fields.map(function (f) { return fieldHtml(f, values); }).join("") +
        '<div class="form-nav">' +
        (step > 0 ? '<button type="button" class="btn btn-ghost" id="backBtn">← Back</button>' : '<span></span>') +
        '<button type="submit" class="btn btn-primary">' + (step === config.steps.length - 1 ? esc(config.submitLabel || "Submit Request") : "Continue →") + '</button>' +
        '</div></form></div></section>', config.title);
      var form = document.getElementById("leadForm");
      if (step > 0) document.getElementById("backBtn").addEventListener("click", function () { collect(); step--; draw(); });
      form.addEventListener("submit", function (e) {
        e.preventDefault(); collect();
        var ok = true, firstBad = null;
        s.fields.forEach(function (f) {
          var wrap = form.querySelector('[data-field="' + f.name + '"]');
          var good = validField(f, values[f.name]);
          wrap.classList.toggle("invalid", !good);
          if (!good) { ok = false; if (!firstBad) firstBad = wrap.querySelector("input,select,textarea"); }
        });
        if (!ok) { if (firstBad) firstBad.focus(); return; }
        if (step < config.steps.length - 1) { step++; draw(); }
        else finish();
      });
      function collect() {
        s.fields.forEach(function (f) {
          if (f.type === "radio") {
            var r = form.querySelector('input[name="' + f.name + '"]:checked');
            values[f.name] = r ? r.value : "";
          } else if (f.type === "checkbox") {
            var c = form.querySelector('[name="' + f.name + '"]');
            values[f.name] = c && c.checked ? "Yes" : "";
          } else {
            var el = form.querySelector('[name="' + f.name + '"]');
            values[f.name] = el ? el.value.trim() : "";
          }
        });
      }
    }
    function finish() {
      saveLead(config.type, values);
      var rows = Object.keys(values).filter(function (k) { return values[k]; }).map(function (k) {
        var label = (config.summaryLabels && config.summaryLabels[k]) || k.replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); });
        return '<dt>' + esc(label) + '</dt><dd>' + esc(values[k]) + '</dd>';
      }).join("");
      render(
        '<section class="section"><div class="wrap"><div class="form-card">' +
        '<div class="success-icon" aria-hidden="true">✅</div>' +
        '<h1 style="text-align:center;font-size:2rem">' + esc(config.successTitle || "Request received!") + '</h1>' +
        '<p style="text-align:center">' + esc(config.successText || "Thanks! In the live site, the dealership gets this instantly and follows up the way you asked.") + '</p>' +
        '<div class="demo-note"><strong>Demo mode:</strong> this was saved only in your browser (localStorage), not sent. Here\'s exactly what the dealership would receive:</div>' +
        '<div class="summary-box"><dl>' + rows + '</dl></div>' +
        '<p style="text-align:center"><a class="btn btn-primary" href="#/inventory">Browse Inventory</a> ' +
        '<a class="btn btn-ghost" href="' + dealer.phoneHref + '">Call ' + dealer.phoneDisplay + '</a></p>' +
        '</div></div></section>', config.successTitle || "Request Received");
    }
    draw();
  }
  function contactFields(extra) {
    return [
      { name: "name", label: "Full name", required: true, autocomplete: "name", placeholder: "Jordan Smith" },
      { name: "phone", label: "Mobile phone", type: "tel", required: true, autocomplete: "tel", inputmode: "tel", placeholder: "(251) 555-0123" },
      { name: "email", label: "Email", type: "email", required: true, autocomplete: "email", placeholder: "you@example.com" },
      { name: "preferredContact", label: "How should we reach you?", type: "radio", required: true, options: ["Call me", "Text me", "Email me"] }
    ].concat(extra || []);
  }
  function vehicleOptions() {
    return vehicles.map(function (v) { return { value: title(v) + " " + (v.trim || "") + " — " + money(v.price), label: title(v) + " " + (v.trim || "") + " — " + money(v.price) }; });
  }
  function prefillVehicle(params) {
    var v = params.vehicle ? byId(params.vehicle) : null;
    return v ? { vehicle: title(v) + " " + (v.trim || "") + " — " + money(v.price) } : {};
  }

  /* ---------- Financing / Apply / Calculator ---------- */
  function financingPage() {
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Financing</p>' +
      '<h1>Financing that fits real life</h1><p>Strong credit, rebuilding credit, or buying your first car — we work with lenders who look at the whole picture. Start with a two-minute pre-qualification; no sensitive identifiers up front.</p>' +
      '<p><a class="btn btn-primary" href="#/apply">Apply Online</a> <a class="btn btn-yellow" href="#/calculator">Loan Calculator</a></p></div></section>' +
      '<section class="section"><div class="wrap"><div class="grid grid-3">' +
      whyCard("1️⃣", "Pre-qualify in 2 minutes", "Tell us the vehicle, your budget, and basics about work and income. That's it — no SSN or date of birth in this first step.") +
      whyCard("2️⃣", "We shop the lenders", "A real person here in Daphne reviews your options with local and regional lenders and calls you with real numbers.") +
      whyCard("3️⃣", "Sign securely, drive home", "The full application and signing happen securely with the dealer — in person or through the lender's secure portal.") +
      '</div>' +
      '<div class="info-card" style="margin-top:28px"><h2>What helps your approval</h2><ul>' +
      '<li><strong>A down payment or trade equity</strong> — even $1,000–$2,000 changes the math.</li>' +
      '<li><strong>Steady income</strong> — lenders care about job stability as much as the score.</li>' +
      '<li><strong>The right vehicle</strong> — newer, lower-mileage vehicles often qualify for better rates and longer terms.</li>' +
      '<li><strong>A co-buyer</strong> — optional, and only if it helps you. We\'ll tell you honestly either way.</li></ul>' +
      '<p><a class="btn btn-primary" href="#/apply">Start Pre-Qualification</a></p></div></div></section>' + ctaBand(),
      "Financing");
  }
  function applyPage(params) {
    leadForm({
      type: "credit-prequal", kicker: "Financing", title: "Apply For Credit",
      intro: "Short pre-qualification first — vehicle, budget, and the basics. The full, secure credit application happens with the dealer after we review your options together.",
      submitLabel: "Request Pre-Qualification",
      successTitle: "Pre-qualification requested!",
      successText: "Thanks! In the live site, we'd review lender options and reach out the way you asked — usually the same business day. No credit decision is made by this form.",
      steps: [
        { heading: "Which vehicle & budget?", fields: [
          { name: "vehicle", label: "Vehicle of interest", type: "select", options: vehicleOptions().concat([{ value: "Not sure yet — help me choose", label: "Not sure yet — help me choose" }]) },
          { name: "downPayment", label: "Down payment available", type: "select", required: true, options: ["$0", "Under $1,000", "$1,000–$2,500", "$2,500–$5,000", "$5,000+"] },
          { name: "monthlyBudget", label: "Comfortable monthly payment", type: "select", required: true, options: ["Under $300/mo", "$300–$450/mo", "$450–$650/mo", "$650+/mo"] },
          { name: "hasTrade", label: "Do you have a trade-in?", type: "radio", options: ["Yes", "No"] }
        ]},
        { heading: "Work & income basics", fields: [
          { name: "employment", label: "Employment status", type: "select", required: true, options: ["Employed full-time", "Employed part-time", "Self-employed", "Retired", "Other income"] },
          { name: "employer", label: "Employer / income source", placeholder: "Employer name" },
          { name: "monthlyIncome", label: "Approximate monthly income (before tax)", type: "select", required: true, options: ["Under $2,000", "$2,000–$3,500", "$3,500–$5,000", "$5,000–$7,500", "$7,500+"] },
          { name: "creditSituation", label: "How would you describe your credit?", type: "radio", options: ["Excellent", "Good", "Fair / rebuilding", "Not sure"] }
        ]},
        { heading: "How do we reach you?", fields: contactFields([
          { name: "consent", type: "checkbox", required: true, label: "Consent", checkboxLabel: "I agree to be contacted about financing options. I understand this pre-qualification is not a credit application or approval, and no SSN/DOB is collected here." }
        ])}
      ]
    }, prefillVehicle(params));
  }
  function calculatorPage(params) {
    var price = Number(params.price) || 30000;
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Financing</p>' +
      '<h1>Loan Calculator</h1><p>See how price, down payment, trade-in, rate and term shape your monthly payment — before you ever sit down at a desk.</p></div></section>' +
      '<section class="section-tight"><div class="wrap"><div class="grid grid-2">' +
      '<div class="calc-card"><h2>Your numbers</h2>' +
      rangeRow("price", "Vehicle price", 3000, 80000, price, 500) +
      rangeRow("down", "Down payment", 0, 30000, 3000, 250) +
      rangeRow("trade", "Trade-in value", 0, 30000, 0, 250) +
      rangeRow("apr", "APR %", 0, 24, 8.9, 0.1) +
      rangeRow("term", "Term (months)", 24, 84, 60, 12) +
      '</div>' +
      '<div class="calc-card"><h2>Estimated payment</h2>' +
      '<p><span class="big-payment" id="calc-payment"></span> <span style="color:var(--muted)">/month</span></p>' +
      '<table class="spec-table" id="calc-summary"></table>' +
      '<p style="color:var(--muted);font-size:.9rem;margin-top:14px">Estimate only, before tax, title and fees. Actual rate and term depend on lender approval, vehicle age/mileage, and your credit profile.</p>' +
      '<p><a class="btn btn-primary" href="#/apply">Get Pre-Qualified</a> <a class="btn btn-ghost" href="#/inventory">Shop Vehicles in Budget</a></p></div>' +
      '</div></div></section>' + ctaBand(), "Loan Calculator");
    function upd() {
      var p = +document.getElementById("r-price").value, d = +document.getElementById("r-down").value,
          t = +document.getElementById("r-trade").value, apr = +document.getElementById("r-apr").value,
          term = +document.getElementById("r-term").value;
      document.getElementById("o-price").textContent = money(p);
      document.getElementById("o-down").textContent = money(d);
      document.getElementById("o-trade").textContent = money(t);
      document.getElementById("o-apr").textContent = apr.toFixed(1) + "%";
      document.getElementById("o-term").textContent = term + " mo";
      var financed = Math.max(0, p - d - t), pay = monthly(p, d + t, apr, term);
      var totalInterest = Math.max(0, pay * term - financed);
      document.getElementById("calc-payment").textContent = "$" + Math.round(pay).toLocaleString();
      document.getElementById("calc-summary").innerHTML =
        '<tr><th scope="row">Amount financed</th><td>' + money(financed) + '</td></tr>' +
        '<tr><th scope="row">Monthly payment</th><td>' + money(Math.round(pay)) + ' × ' + term + ' months</td></tr>' +
        '<tr><th scope="row">Total interest</th><td>' + money(Math.round(totalInterest)) + '</td></tr>' +
        '<tr><th scope="row">Total cost (price + interest)</th><td>' + money(Math.round(p + totalInterest)) + '</td></tr>';
    }
    ["r-price", "r-down", "r-trade", "r-apr", "r-term"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", upd);
    });
    upd();
  }

  /* ---------- Trade / Sell / Finder ---------- */
  function tradePage(mode) {
    var sell = mode === "sell";
    leadForm({
      type: sell ? "sell-car" : "trade-in", kicker: "Services",
      title: sell ? "Sell A Car" : "Value Your Trade-In",
      intro: sell
        ? "We buy cars in Daphne — no purchase necessary. Tell us about your vehicle and get a free, no-obligation quote."
        : "Tell us about your current vehicle and we'll confirm a real trade-in offer after a quick in-person appraisal. Online estimators guess; we look at your actual vehicle.",
      submitLabel: sell ? "Get My Free Quote" : "Request My Trade Value",
      successTitle: sell ? "Quote requested!" : "Trade value requested!",
      successText: "Thanks! In the live site, we'd reach out to schedule a quick appraisal and confirm your offer in person — the number depends on condition, records, and local demand, so we won't fake one here.",
      steps: [
        { heading: "Your vehicle", fields: [
          { name: "year", label: "Year", required: true, inputmode: "numeric", placeholder: "2019" },
          { name: "make", label: "Make", required: true, placeholder: "Chevrolet" },
          { name: "model", label: "Model", required: true, placeholder: "Tahoe" },
          { name: "trim", label: "Trim (if known)", placeholder: "LT 4WD" },
          { name: "mileage", label: "Mileage", required: true, inputmode: "numeric", placeholder: "98,500" },
          { name: "vin", label: "VIN (optional — speeds up your quote)", placeholder: "17 characters, on your dash or title" }
        ]},
        { heading: "Condition", fields: [
          { name: "condition", label: "Overall condition", type: "radio", required: true, options: ["Excellent", "Good", "Fair", "Needs work"] },
          { name: "titleStatus", label: "Title status", type: "radio", options: ["Clean title in hand", "Still making payments", "Salvage / rebuilt", "Not sure"] },
          { name: "notes", label: "Anything we should know?", type: "textarea", placeholder: "New tires last year, small dent on tailgate, service records in glove box…", hint: "In the live site you can attach photos here — photos of all four sides, interior, and odometer get you the fastest, firmest offer." }
        ]},
        { heading: "How do we reach you?", fields: contactFields() }
      ]
    });
  }
  function finderPage() {
    leadForm({
      type: "vehicle-finder", kicker: "Services", title: "Vehicle Finder",
      intro: "Don't see it on the lot? Tell us what you're hunting for — year, make, model, budget — and we'll search our network and auction sources for you.",
      submitLabel: "Start My Search",
      successTitle: "Search started!",
      successText: "Thanks! In the live site, we'd start hunting and reach out when we find matches in your budget. No obligation to buy what we find.",
      steps: [
        { heading: "What are you looking for?", fields: [
          { name: "desiredVehicle", label: "Year / make / model / trim", required: true, placeholder: "2021–2023 Toyota 4Runner SR5 4WD" },
          { name: "budget", label: "Budget", type: "select", required: true, options: ["Under $15,000", "$15,000–$25,000", "$25,000–$40,000", "$40,000–$60,000", "$60,000+"] },
          { name: "mustHaves", label: "Must-haves", type: "textarea", placeholder: "Third row, tow package, under 80k miles, any color but black…" },
          { name: "timeline", label: "How soon do you need it?", type: "radio", options: ["ASAP", "Within a month", "Just looking"] }
        ]},
        { heading: "How do we reach you?", fields: contactFields() }
      ]
    });
  }

  /* ---------- Schedule / Visit ---------- */
  function nextDays(n) {
    var out = [], d = new Date();
    for (var i = 0; i < n; i++) {
      var day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
      out.push(day);
    }
    return out;
  }
  function slotsFor(date) {
    var dow = date.getDay();
    if (dow === 0) return []; // Sunday appointment-only, handled specially
    var close = dow === 6 ? 13 : 17, slots = [];
    for (var h = 10; h < close; h++) {
      slots.push(fmtTime(h, 0));
      if (h < close - 0) slots.push(fmtTime(h, 30));
    }
    return slots.filter(function (s) { return s !== fmtTime(close, 0); });
  }
  function fmtTime(h, m) {
    var ap = h >= 12 ? "PM" : "AM", hh = h % 12 === 0 ? 12 : h % 12;
    return hh + ":" + (m ? "30" : "00") + " " + ap;
  }
  function schedulePage(params) {
    var v = params.vehicle ? byId(params.vehicle) : null;
    var days = nextDays(14);
    var state = { date: null, time: null };
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Appointments</p>' +
      '<h1>Schedule a Test Drive</h1><p>Pick a day and time — we\'ll have ' + (v ? 'the <strong>' + esc(title(v)) + '</strong>' : 'your vehicle') +
      ' pulled up, fueled, and ready. Mon–Fri 10–5, Sat 10–1, Sundays by appointment.</p></div></section>' +
      '<section class="section-tight"><div class="wrap"><form class="form-card" id="schedForm" novalidate style="max-width:860px">' +
      '<div class="demo-note"><strong>Proof of concept:</strong> submissions are not sent yet. In the live site this books straight into the dealership calendar with a confirmation text.</div>' +
      '<div class="field"><label for="s-type">Appointment type</label><select id="s-type" name="appointmentType">' +
      '<option>Test drive</option><option>Visit / browse the lot</option><option>Trade-in appraisal</option><option>Financing consultation</option></select></div>' +
      '<div class="field"><label for="s-vehicle">Vehicle</label><select id="s-vehicle" name="vehicle"><option value="">No specific vehicle yet</option>' +
      vehicleOptions().map(function (o) {
        var sel = v && o.value.indexOf(title(v)) === 0 ? ' selected' : '';
        return '<option value="' + esc(o.value) + '"' + sel + '>' + esc(o.label) + '</option>';
      }).join("") + '</select></div>' +
      '<h2 style="font-size:1.2rem;margin-top:24px">Pick a day</h2><div class="date-grid" id="dateGrid" role="group" aria-label="Choose a date">' +
      days.map(function (d, i) {
        var label = d.toLocaleDateString("en-US", { weekday: "short" });
        var md = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        var note = d.getDay() === 0 ? "Appt only" : d.getDay() === 6 ? "10–1" : "10–5";
        return '<button type="button" class="date-btn" data-i="' + i + '" aria-pressed="false">' + label + '<small>' + md + '</small><small>' + note + '</small></button>';
      }).join("") + '</div>' +
      '<h2 style="font-size:1.2rem;margin-top:26px">Pick a time</h2><div id="timeArea"><p style="color:var(--muted)">Choose a day first.</p></div>' +
      '<h2 style="font-size:1.2rem;margin-top:26px">Your details</h2>' +
      contactFields([{ name: "notes", label: "Anything we should know? (optional)", type: "textarea", placeholder: "Bringing my trade-in, need third-row seating, etc." }])
        .map(function (f) { return fieldHtml(f, {}); }).join("") +
      '<p class="error" id="schedError" role="alert" style="color:var(--red-dark);font-weight:700;display:none">Please pick a day and time, and complete the required fields.</p>' +
      '<div class="form-nav"><span></span><button type="submit" class="btn btn-primary">Request Appointment</button></div>' +
      '</form></div></section>', "Schedule a Test Drive");
    var form = document.getElementById("schedForm");
    document.querySelectorAll(".date-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".date-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        var d = days[Number(btn.getAttribute("data-i"))];
        state.date = d; state.time = null;
        var slots = slotsFor(d);
        var area = document.getElementById("timeArea");
        if (d.getDay() === 0) {
          area.innerHTML = '<p><strong>Sundays are appointment-only.</strong> Request a time below and we\'ll confirm — or pick a weekday and just come by.</p>' +
            '<div class="time-grid">' + ["11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM"].map(timeBtn).join("") + '</div>';
        } else {
          area.innerHTML = '<div class="time-grid">' + slots.map(timeBtn).join("") + '</div>';
        }
        area.querySelectorAll(".date-btn").forEach(function (tb) {
          tb.addEventListener("click", function () {
            area.querySelectorAll(".date-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b === tb)); });
            state.time = tb.getAttribute("data-time");
          });
        });
      });
    });
    function timeBtn(t) { return '<button type="button" class="date-btn" data-time="' + t + '" aria-pressed="false">' + t + '</button>'; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = {
        appointmentType: document.getElementById("s-type").value,
        vehicle: document.getElementById("s-vehicle").value || "No specific vehicle",
        date: state.date ? state.date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "",
        time: state.time || ""
      };
      var ok = !!(state.date && state.time);
      ["name", "phone", "email", "preferredContact", "notes"].forEach(function (n) {
        var el = form.querySelector('[name="' + n + '"]');
        if (n === "preferredContact") {
          var r = form.querySelector('input[name="preferredContact"]:checked');
          data[n] = r ? r.value : "";
        } else data[n] = el ? el.value.trim() : "";
      });
      contactFields().forEach(function (f) {
        var wrap = form.querySelector('[data-field="' + f.name + '"]');
        var good = validField(f, data[f.name]);
        if (wrap) wrap.classList.toggle("invalid", !good);
        if (!good) ok = false;
      });
      document.getElementById("schedError").style.display = ok ? "none" : "block";
      if (!ok) return;
      saveLead("appointment", data);
      render('<section class="section"><div class="wrap"><div class="form-card"><div class="success-icon">📅</div>' +
        '<h1 style="text-align:center;font-size:2rem">Appointment requested!</h1>' +
        '<p style="text-align:center">In the live site you\'d get a confirmation text and we\'d have the vehicle ready. Demo mode: saved only in your browser.</p>' +
        '<div class="summary-box"><dl>' +
        Object.keys(data).filter(function (k) { return data[k]; }).map(function (k) {
          return '<dt>' + esc(k.replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); })) + '</dt><dd>' + esc(data[k]) + '</dd>';
        }).join("") + '</dl></div>' +
        '<p style="text-align:center"><a class="btn btn-primary" href="#/inventory">Browse Inventory</a> <a class="btn btn-ghost" href="' + dealer.directions + '" target="_blank" rel="noopener">Get Directions</a></p>' +
        '</div></div></section>', "Appointment Requested");
    });
  }
  function visitPage() {
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Visit Us</p>' +
      '<h1>Come see us in Daphne</h1><p>' + dealer.address + ' · <a href="' + dealer.phoneHref + '" style="color:var(--yellow);font-weight:800">' + dealer.phoneDisplay + '</a></p></div></section>' +
      '<section class="section-tight"><div class="wrap"><div class="grid grid-2">' +
      '<div><iframe class="map-frame" title="Map to Sport Center Imports, 28745 US Hwy 98, Daphne, AL" src="' + dealer.mapEmbed + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
      '<p style="margin-top:14px"><a class="btn btn-primary" href="' + dealer.directions + '" target="_blank" rel="noopener">Get Driving Directions</a></p></div>' +
      '<div><div class="info-card"><h2>Hours</h2><table class="hours-table">' +
      dealer.hours.map(function (h) { return '<tr><td>' + h[0] + '</td><td>' + h[1] + '</td></tr>'; }).join("") +
      '</table><p style="color:var(--muted)">Sundays are appointment-only — <a href="#/schedule">book ahead</a> and we\'ll meet you here.</p></div>' +
      '<div class="info-card" style="margin-top:18px"><h2>Before you come</h2><ul>' +
      '<li><a href="#/schedule">Schedule a test drive</a> so your vehicle is ready when you arrive.</li>' +
      '<li>Bringing a trade? <a href="#/trade">Send us the details first</a> for a faster appraisal.</li>' +
      '<li>Financing questions? <a href="#/apply">Pre-qualify in two minutes</a> before you visit.</li></ul>' +
      '<p><a class="btn btn-dark" href="' + dealer.phoneHref + '">☎ Call ' + dealer.phoneDisplay + '</a> ' +
      '<a class="btn btn-ghost" href="' + dealer.smsHref + '">💬 Text Us</a></p></div></div>' +
      '</div></div></section>', "Visit Us — Directions & Hours");
  }

  /* ---------- Info pages ---------- */
  function aboutPage() {
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Our Store</p>' +
      '<h1>Family-owned in Daphne since 1988</h1><p>Fair prices, superior service, and treating customers right — that\'s the whole business plan, and it\'s worked for over three decades on Highway 98.</p></div></section>' +
      '<section class="section"><div class="wrap prose">' +
      '<p>Sport Center Imports is a family-owned used car dealership in Daphne, Alabama. We believe fair prices, superior service, and treating customers right leads to satisfied repeat buyers — and our ' + dealer.reviewCount + ' reviews, full of neighbors who say they\'ll never buy anywhere else, suggest it\'s working.</p>' +
      '<p>Our friendly, knowledgeable team helps you find the car you deserve, priced to fit your budget. Shop our virtual showroom of used cars, trucks and SUVs online, then stop by for a test drive. Because we keep a focused lot and work by appointment — including appointment-only Sundays — the vehicle you came to see is ready when you arrive, and you get our full attention instead of a sales floor shuffle.</p>' +
      '<h2>How we work</h2><ul>' +
      '<li><strong>Straightforward pricing.</strong> The price we advertise is the price we stand behind.</li>' +
      '<li><strong>No-pressure appointments.</strong> Test drives are scheduled so you can actually evaluate the vehicle.</li>' +
      '<li><strong>Financing help for real life.</strong> We work with lenders across the credit spectrum.</li>' +
      '<li><strong>We buy cars, too.</strong> Trade in or sell outright — get a free quote either way.</li></ul>' +
      '<p><a class="btn btn-primary" href="#/inventory">Browse Inventory</a> <a class="btn btn-ghost" href="#/staff">Meet Our Staff</a> <a class="btn btn-ghost" href="#/reviews">Read Reviews</a></p>' +
      '</div></section>' + visitSection(), "About Us");
  }
  function staffPage() {
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Our Store</p>' +
      '<h1>Meet Our Staff</h1><p>When you call Sport Center Imports, you talk to the people who own the place.</p></div></section>' +
      '<section class="section"><div class="wrap" style="max-width:860px">' +
      '<div class="info-card staff-card"><div class="avatar" aria-hidden="true">BM</div><div>' +
      '<h2 style="margin-bottom:2px">Ben Mayfield</h2><p class="kicker">Owner</p>' +
      '<p style="color:var(--muted)">Ben runs the lot day to day — buying inventory, pricing it fairly, and making sure every customer leaves feeling taken care of. Reviews mention him by name for a reason: “Ben took great care of me! I love my new car!”</p>' +
      '<p><a class="btn btn-primary btn-sm" href="' + dealer.phoneHref + '">☎ Call ' + dealer.phoneDisplay + '</a> ' +
      '<a class="btn btn-ghost btn-sm" href="#/contact">Send a Message</a> ' +
      '<a class="btn btn-ghost btn-sm" href="#/schedule">Schedule a Visit</a></p>' +
      '</div></div>' +
      '<p style="color:var(--muted);margin-top:20px">Production note: add team photos and short bios here — customers buy from people they recognize.</p>' +
      '</div></section>', "Meet Our Staff");
  }
  function reviewsPage() {
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Reviews</p>' +
      '<h1>' + dealer.reviewCount + ' reviews. A lot of repeat buyers.</h1>' +
      '<p>“I buy all my cars here.” “The smoothest purchase in my 74 years.” “Never felt pressured.” Here\'s what Eastern Shore neighbors say about buying at Sport Center Imports.</p></div></section>' +
      '<section class="section"><div class="wrap"><div class="grid grid-3">' +
      D.reviews.map(reviewCard).join("") + '</div>' +
      '<div class="info-card" style="margin-top:28px;text-align:center"><h2>Bought from us recently?</h2>' +
      '<p style="color:var(--muted)">Reviews from neighbors are how a family lot like ours grows. Thank you for telling your story.</p>' +
      '<p><a class="btn btn-primary" href="#/inventory">Shop Inventory</a> <a class="btn btn-ghost" href="#/schedule">Schedule a Test Drive</a></p></div>' +
      '</div></section>', "Reviews");
  }
  function blogPage() {
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Blog</p>' +
      '<h1>Smart buying, Baldwin County style</h1><p>Plain-English guides for Eastern Shore car buyers — no games, just what we tell our own family.</p></div></section>' +
      '<section class="section"><div class="wrap"><div class="grid grid-3">' + D.blog.map(blogCard).join("") + '</div></div></section>',
      "Blog");
  }
  function blogPostPage(slug) {
    var b = D.blog.filter(function (x) { return x.slug === slug; })[0];
    if (!b) { blogPage(); return; }
    render(
      '<section class="page-hero"><div class="wrap"><p class="kicker" style="color:var(--yellow)">Blog · ' + esc(b.date) + '</p>' +
      '<h1 style="font-size:clamp(1.8rem,4vw,2.8rem)">' + esc(b.title) + '</h1><p>' + esc(b.excerpt) + '</p></div></section>' +
      '<section class="section"><div class="wrap prose">' +
      b.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join("") +
      '<div class="info-card" style="margin-top:30px"><h3>Ready when you are</h3>' +
      '<p style="color:var(--muted)">Browse the lot, value your trade, or schedule a test drive — we\'ll have the vehicle ready.</p>' +
      '<p><a class="btn btn-primary btn-sm" href="#/inventory">Browse Inventory</a> ' +
      '<a class="btn btn-ghost btn-sm" href="#/schedule">Schedule a Test Drive</a> ' +
      '<a class="btn btn-ghost btn-sm" href="#/blog">More Articles</a></p></div>' +
      '</div></section>', b.title);
  }
  function contactPage() {
    leadForm({
      type: "contact", kicker: "Our Store", title: "Contact Us",
      intro: "Questions about a vehicle, financing, or your trade? Send a message — or call " + dealer.phoneDisplay + " during business hours.",
      submitLabel: "Send Message", successTitle: "Message received!",
      successText: "Thanks for reaching out. In the live site this lands in the dealership inbox instantly and we reply the way you asked.",
      steps: [{ heading: "Send us a message", fields: contactFields([
        { name: "subject", label: "What's this about?", type: "select", options: ["A vehicle on the lot", "Financing", "Trade-in / selling my car", "Vehicle Finder", "Something else"] },
        { name: "message", label: "Message", type: "textarea", required: true, placeholder: "Hi! I saw the Tahoe online and had a question…" },
        { name: "consent", type: "checkbox", required: true, label: "Consent", checkboxLabel: "I agree to be contacted about my inquiry by call, text, or email." }
      ])}]
    });
  }
  function legalPage(kind) {
    var privacy = kind === "privacy";
    render(
      '<section class="page-hero"><div class="wrap"><h1>' + (privacy ? "Privacy Policy & Your Privacy Choices" : "Terms of Service") + '</h1>' +
      '<p>Proof-of-concept placeholder — final legal copy to be supplied/reviewed by the dealership before launch. This is not legal advice.</p></div></section>' +
      '<section class="section"><div class="wrap prose">' +
      (privacy
        ? '<h2>What this demo collects</h2><p>Nothing leaves your browser. Form submissions in this proof of concept are saved only in your browser\'s local storage so you can see what the dealership would receive.</p>' +
          '<h2>What the live site should cover</h2><ul><li>What personal information lead forms collect (name, phone, email, vehicle interest) and why.</li>' +
          '<li>How information is shared with lenders, CRM providers, and history-report services — and that it is never sold.</li>' +
          '<li>Texting consent, opt-out (reply STOP), and message frequency.</li>' +
          '<li>Cookies/analytics, and how to exercise privacy choices (access, correction, deletion) by contacting the dealership at ' + dealer.phoneDisplay + '.</li></ul>'
        : '<h2>Demo terms</h2><p>This proof of concept is for demonstration. Vehicle prices, mileage, and availability are a Dec 22, 2026 snapshot of the current website and must be confirmed with the dealership. Payment estimates are illustrative only and are not an offer of credit.</p>' +
          '<h2>What the live site should cover</h2><ul><li>Accuracy of listings and the right to correct errors.</li>' +
          '<li>That online forms are requests, not purchase contracts or credit approvals.</li>' +
          '<li>Appointment requests are confirmed by the dealership.</li>' +
          '<li>Governing law (Alabama) and contact information: Sport Center Imports, ' + dealer.address + ', ' + dealer.phoneDisplay + '.</li></ul>') +
      '</div></section>', privacy ? "Privacy Policy" : "Terms of Service");
  }
  function sitemapPage() {
    var links = [
      ["Home", "#/"], ["Inventory", "#/inventory"], ["Financing", "#/financing"], ["Apply For Credit", "#/apply"],
      ["Loan Calculator", "#/calculator"], ["Value Your Trade-In", "#/trade"], ["Sell A Car", "#/sell"],
      ["Vehicle Finder", "#/finder"], ["Schedule a Test Drive", "#/schedule"], ["Visit Us", "#/visit"],
      ["About Us", "#/about"], ["Meet Our Staff", "#/staff"], ["Reviews", "#/reviews"], ["Blog", "#/blog"],
      ["Contact Us", "#/contact"], ["Privacy Policy", "#/privacy"], ["Terms of Service", "#/terms"]
    ];
    render(
      '<section class="page-hero"><div class="wrap"><h1>Sitemap</h1><p>Every page on the site, one tap away.</p></div></section>' +
      '<section class="section"><div class="wrap prose"><h2>Pages</h2><ul>' +
      links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join("") +
      '</ul><h2>Vehicles</h2><ul>' +
      vehicles.map(function (v) { return '<li><a href="#/vehicle/' + v.id + '">' + esc(title(v) + " " + (v.trim || "")) + '</a> — ' + money(v.price) + '</li>'; }).join("") +
      '</ul></div></section>', "Sitemap");
  }

  /* ---------- Vehicle lead actions & Start My Deal ---------- */
  function leadActionPage(kind, params) {
    var v = params.vehicle ? byId(params.vehicle) : null;
    var vname = v ? title(v) + " " + (v.trim || "") : "this vehicle";
    var configs = {
      "check-availability": {
        type: "check-availability", title: "Check Availability", kicker: "Vehicle Inquiry",
        intro: "Confirm the " + vname + " is still on the lot before you drive over. We'll reply the way you choose.",
        submitLabel: "Check Availability", successTitle: "Availability check requested!",
        steps: [{ heading: "Is it still available?", fields: [
          { name: "vehicle", label: "Vehicle", type: "select", options: vehicleOptions() },
          { name: "message", label: "Message (optional)", type: "textarea", placeholder: "Is the " + vname + " still available? I'd like to see it this week." }
        ].concat(contactFields()) }]
      },
      "price-drop": {
        type: "price-drop", title: "Price Drop Notifications", kicker: "Vehicle Alerts",
        intro: "Watching the " + vname + "? We'll let you know if the price drops.",
        submitLabel: "Alert Me", successTitle: "You're on the list!",
        successText: "In the live site, you'd get a text or email the moment this vehicle's price changes.",
        steps: [{ heading: "Price drop alerts", fields: [
          { name: "vehicle", label: "Vehicle", type: "select", options: vehicleOptions() }
        ].concat(contactFields()) }]
      },
      "send-friend": {
        type: "send-to-friend", title: "Send To A Friend", kicker: "Share",
        intro: "Know someone who'd love the " + vname + "? Send them the listing.",
        submitLabel: "Send It", successTitle: "Sent to your friend!",
        successText: "In the live site, your friend gets an email with the vehicle, price, and a link back here.",
        steps: [{ heading: "Send this vehicle", fields: [
          { name: "vehicle", label: "Vehicle", type: "select", options: vehicleOptions() },
          { name: "name", label: "Your name", required: true, autocomplete: "name" },
          { name: "email", label: "Your email", type: "email", required: true, autocomplete: "email" },
          { name: "friendEmail", label: "Friend's email", type: "email", required: true },
          { name: "message", label: "Message (optional)", type: "textarea", placeholder: "Saw this and thought of you — it's at Sport Center Imports in Daphne." }
        ]}]
      }
    };
    var cfg = configs[kind] || configs["check-availability"];
    leadForm(cfg, prefillVehicle(params));
  }
  function startDealPage(id) {
    var v = byId(id);
    if (!v) { location.hash = "#/inventory"; return; }
    leadForm({
      type: "start-my-deal", kicker: "Start My Deal",
      title: "Start My Deal: " + title(v),
      intro: "Four quick steps and we start the paperwork before you arrive — vehicle, trade-in (optional), financing pre-qual, and your appointment. Nothing here is a binding contract.",
      submitLabel: "Start My Deal", successTitle: "Your deal is started!",
      successText: "In the live site, the dealership receives your full deal packet and calls to confirm numbers and your appointment. Bring your driver's license and insurance card when you come in.",
      steps: [
        { heading: "Your vehicle", fields: [
          { name: "vehicle", label: "Vehicle", type: "select", required: true, options: vehicleOptions() },
          { name: "buyingTimeline", label: "When do you want to drive it home?", type: "radio", options: ["Today / tomorrow", "This week", "Just exploring"] }
        ]},
        { heading: "Trade-in (optional)", fields: [
          { name: "hasTrade", label: "Trading in a vehicle?", type: "radio", required: true, options: ["Yes", "No"] },
          { name: "tradeVehicle", label: "Trade year / make / model", placeholder: "2018 Chevrolet Silverado LT" },
          { name: "tradeMileage", label: "Trade mileage", inputmode: "numeric", placeholder: "112,000" },
          { name: "tradeCondition", label: "Trade condition", type: "radio", options: ["Excellent", "Good", "Fair", "Needs work"] }
        ]},
        { heading: "Financing pre-qual", fields: [
          { name: "paymentMethod", label: "How are you paying?", type: "radio", required: true, options: ["Finance through dealer", "My own bank / credit union", "Cash"] },
          { name: "downPayment", label: "Down payment available", type: "select", options: ["$0", "Under $1,000", "$1,000–$2,500", "$2,500–$5,000", "$5,000+"] },
          { name: "creditSituation", label: "Credit situation", type: "radio", options: ["Excellent", "Good", "Fair / rebuilding", "Not sure"] }
        ]},
        { heading: "Appointment & contact", fields: [
          { name: "appointmentPreference", label: "Preferred appointment", type: "select", options: ["Today", "Tomorrow", "This Saturday", "Call me to schedule"] }
        ].concat(contactFields()) }
      ]
    }, { vehicle: title(v) + " " + (v.trim || "") + " — " + money(v.price) });
  }

  /* ---------- Router ---------- */
  function parseHash() {
    var h = location.hash.replace(/^#/, "") || "/";
    var parts = h.split("?"), path = parts[0], params = {};
    (parts[1] || "").split("&").forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf("=");
      params[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " "));
    });
    return { segments: path.split("/").filter(Boolean), params: params };
  }
  function route() {
    var r = parseHash(), s = r.segments, p = r.params;
    document.getElementById("mobileNav").hidden = true;
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
    if (!s.length) return homePage();
    switch (s[0]) {
      case "inventory": return inventoryPage(p);
      case "vehicle": return vehiclePage(s[1]);
      case "financing": return financingPage();
      case "apply": return applyPage(p);
      case "calculator": return calculatorPage(p);
      case "trade": return tradePage("trade");
      case "sell": return tradePage("sell");
      case "finder": return finderPage();
      case "schedule": return schedulePage(p);
      case "visit": return visitPage();
      case "about": return aboutPage();
      case "staff": return staffPage();
      case "reviews": return reviewsPage();
      case "blog": return s[1] ? blogPostPage(s[1]) : blogPage();
      case "contact": return contactPage();
      case "privacy": return legalPage("privacy");
      case "terms": return legalPage("terms");
      case "sitemap": return sitemapPage();
      case "lead": return leadActionPage(s[1], p);
      case "start-deal": return startDealPage(s[1]);
      default: return homePage();
    }
  }
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("menuToggle").addEventListener("click", function () {
    var nav = document.getElementById("mobileNav");
    nav.hidden = !nav.hidden;
    this.setAttribute("aria-expanded", String(!nav.hidden));
  });
  window.addEventListener("hashchange", route);
  route();
})();
