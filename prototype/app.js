// Data dan keranjang ini hanya untuk prototipe, terpisah dari storefront.
const categories = [
    'CD Wanita',
    'CD Pria',
    'Bra',
    'Produk Bayi',
    'Handuk',
    'Atasan & Singlet',
];
const variants = [
    ['M', 'L', 'XL', 'XXL'],
    ['M', 'L', 'XL'],
    ['32', '34', '36', '38'],
    ['0–3 bulan', '3–6 bulan', '6–12 bulan'],
    ['70 × 140 cm'],
    ['S', 'M', 'L', 'XL'],
];
const items = [
    ['Sorex', 'Celana Dalam Katun', 78000],
    ['Rider', 'Boxer Pria Klasik', 168000],
    ['Polini', 'Bra Tanpa Kawat', 192000],
    ['Lidily', 'Bodysuit Bayi Motif', 132000],
    ['', 'Handuk Mandi Pastel', 238000],
    ['Rider', 'Singlet Katun Rib', 144000],
    ['Lidily', 'Celana Dalam High Waist', 84000],
    ['Rider', 'Boxer Pria Stretch', 180000],
    ['Sorex', 'Bra Renda Klasik', 204000],
    ['', 'Bodysuit Bayi Beruang', 126000],
    ['', 'Handuk Mandi Lembut', 216000],
    ['Polini', 'Singlet Putih', 120000],
].map(([brand, name, price], id) => ({
    brand,
    name: [brand, name].join(' ').trim(),
    price,
    id,
    cat: id % 6,
}));
const $ = (selector) => document.querySelector(selector);
const icon = (name) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
document
    .querySelectorAll('[data-icon]')
    .forEach((node) => (node.outerHTML = icon(node.dataset.icon)));
const money = (price) => 'Rp' + price.toLocaleString('id-ID');
const priceTag = (price) =>
    `<span class="price">${money(price)} <small>/ lusin</small></span>`;
const configKey = 'aj.content.1';
let saved = {};
try {
    saved = JSON.parse(localStorage.getItem(configKey) || '{}') || {};
} catch {}
const groups = new Map();
let section;
function group(name) {
    section = [];
    groups.set(name, section);
}
function field(key, label, base, type = 'text') {
    section.push({ key, label, base, type });
    return saved[key] ?? base;
}
const all = (s) => Array.from(document.querySelectorAll(s));
const clean = (node) => node.textContent.trim().replace(/\s+/g, ' ');
const edit = (node, key, label, type) => {
    const base = clean(node),
        v = field(key, label, base, type);
    if (v !== base) node.textContent = v;
};
const upload = (node, key, label) => {
    const src = field(key, label, '', 'image');
    if (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src)) {
        node.src = src;
        node.classList.add('customPic');
        return true;
    }
    return false;
};
const linkField = (a, key, label, url) => {
    const value = field(key, label, url, 'url');
    if (/^https:\/\//i.test(value)) a.href = value;
};
group('Pengumuman & banner');
const ticker = field(
    'ticker',
    'Teks berjalan · satu pesan per baris',
    'Kirim ke seluruh Indonesia lewat kargo pilihan Anda\nBelanja grosir per lusin untuk toko & reseller',
    'area',
);
const track = $('.ticker span');
track.textContent =
    ticker.split('\n').filter(Boolean).join('     ✦     ') + '     ✦     ';
track.after(track.cloneNode(true));
$('.ticker').onclick = () => $('.ticker').classList.toggle('still');
const heading = field('heading', 'Judul utama', 'Grosir pakaian dalam');
const accent = field('accent', 'Teks sorotan', 'toko & reseller');
$('#intro').firstChild.textContent = heading;
$('#intro em').firstChild.textContent = accent;
edit($('.lede'), 'lede', 'Deskripsi', 'area');
$('.cta [data-chat]').lastChild.textContent =
    ' ' + field('cta', 'Tombol WhatsApp', 'Chat WhatsApp');
if (upload($('.scene img'), 'cover', 'Foto banner · lanskap')) {
    $('.scene img').alt = heading;
    all('.scene .spot').forEach((b) => b.remove());
}
group('Statistik usaha');
all('.metrics div').forEach((el, i) => {
    edit(el.firstElementChild, 'stat' + i, 'Angka ' + (i + 1));
    el.lastChild.textContent = field(
        'label' + i,
        'Keterangan ' + (i + 1),
        clean(el.lastChild),
    );
});
$('.metrics small').hidden =
    field('actual', 'Status angka', 'Data contoh', [
        'Data contoh',
        'Data toko',
    ]) === 'Data toko';
group('Kategori utama');
const rank = (k, label, i, n) =>
    field(
        k,
        'Urutan · ' + label,
        String(i + 1),
        Array.from({ length: n }, (_, j) => String(j + 1)),
    );
const categoryOrder = categories
    .map((name, i) => {
        const value = field('cat' + i, 'Kategori ' + (i + 1), name);
        if (!/[<>"']/.test(value)) categories[i] = value;
        field('tile' + i, 'Foto ' + name, '', 'image');
        return { i, order: rank('rank' + i, name, i, 6) };
    })
    .sort((a, b) => a.order - b.order);
group('Logo berjalan');
all('.set button').forEach((el, i) => {
    const name = el.dataset.brand;
    upload(el.firstElementChild, 'brand' + i, 'Logo ' + name);
    el.style.order = rank('seq' + i, name, i, 4);
    if (
        field('on' + i, name, 'Tampil', ['Tampil', 'Sembunyikan']) ===
        'Sembunyikan'
    )
        el.remove();
});
if (!$('.set button')) $('.brands').style.display = 'none';
group('Produk unggulan');
const productNames = items.map((p) => p.name);
const featured = categories.map((_, i) =>
    productNames.indexOf(
        field(
            'featured' + i,
            'Produk ' + (i + 1),
            productNames[i],
            productNames,
        ),
    ),
);
group('Label produk');
items.forEach(
    (p) =>
        (p.badge = field('tag' + p.id, p.name, p.id < 4 ? 'Terlaris' : 'Baru', [
            'Terlaris',
            'Baru',
            'Tanpa label',
        ])),
);
group('Keunggulan');
edit($('.story h2'), 'story', 'Judul');
edit($('.story p:not(.kicker)'), 'pitch', 'Deskripsi', 'area');
all('.story li span').forEach((el, i) =>
    edit(el, 'benefit' + i, 'Keunggulan ' + (i + 1)),
);
upload($('.story img'), 'shop', 'Foto toko');
group('Cara pesan');
all('.guide-list li').forEach((li, i) => {
    edit(li.querySelector('h3'), 'step' + i, 'Langkah ' + (i + 1));
    edit(li.querySelector('p'), 'help' + i, 'Panduan', 'area');
});
group('Testimoni');
const wall = $('.wall');
function slots(selector, key, label) {
    const nodes = all(selector);
    const count = Number(
        field(
            key,
            label,
            '3',
            Array.from({ length: 12 }, (_, i) => String(i + 1)),
        ),
    );
    while (nodes.length < 12) {
        const el = nodes[0].cloneNode(true);
        nodes.push(el);
        wall.append(el);
    }
    nodes.slice(count).forEach((el) => el.remove());
    return nodes;
}
slots('.wall figure', 'reviews', 'Jumlah ulasan').forEach((el, i) => {
    const cap = el.querySelector('figcaption');
    const name = field(
        'name' + i,
        'Nama ' + (i + 1),
        i < 3 ? clean(cap.childNodes[1]) : 'Pelanggan ' + (i + 1),
    );
    cap.childNodes[1].textContent = name;
    cap.firstElementChild.textContent = name
        .split(/\s+/)
        .map((s) => s[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    edit(cap.lastElementChild, 'town' + i, 'Kota');
    edit(el.querySelector('blockquote'), 'review' + i, 'Ulasan', 'area');
});
group('Galeri pengiriman');
slots('.wall button', 'photos', 'Jumlah foto').forEach((el, i) => {
    edit(el.querySelector('span'), 'caption' + i, 'Keterangan ' + (i + 1));
    const src = field('pack' + i, 'Bukti pengiriman ' + (i + 1), '', 'image');
    if (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src))
        el.style.background = 'center / cover url(' + src + ')';
});
group('Tentang kami');
edit($('.about-story h1'), 'aboutTitle', 'Judul');
edit($('.about-story p:not(.kicker)'), 'about', 'Profil usaha', 'area');
upload($('.about-story img'), 'profile', 'Foto profil');
all('.service h3').forEach((el, i) => {
    edit(el, 'title' + i, 'Layanan ' + (i + 1));
    edit(el.nextElementSibling, 'desc' + i, 'Keterangan', 'area');
});
all('.faq details').forEach((el, i) => {
    edit(el.querySelector('summary'), 'question' + i, 'Pertanyaan ' + (i + 1));
    edit(el.querySelector('p'), 'answer' + i, 'Jawaban', 'area');
});
group('Lokasi toko');
all('.locations > div').forEach((el, i) => {
    edit(el.querySelector('h3'), 'store' + i, 'Cabang ' + (i + 1));
    edit(el.querySelector('p'), 'address' + i, 'Alamat', 'area');
    const a = el.querySelector('a');
    linkField(a, 'map' + i, 'Google Maps', a.href);
    field('branch' + i, 'Foto cabang', '', 'image');
});
group('Kontak & footer');
const phone = field(
    'phone',
    'WhatsApp · awali dengan 62',
    '6285133842871',
    'tel',
);
$('#phone').textContent =
    '+' + phone.replace(/^(62)(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4');
const hours = field('hours', 'Jam operasional', 'Senin–Sabtu, 08.00–17.00 WIB');
$('#hours').innerHTML = icon('Clock3');
$('#hours').append(hours);
$('#availability').textContent = 'Admin tersedia ' + hours + '.';
all('.info .wrap > div span,[data-view="hubungi-kami"] strong').forEach(
    (el) => {
        if (el.textContent.includes('Senin')) el.lastChild.textContent = hours;
    },
);
edit($('#summary'), 'summary', 'Deskripsi footer', 'area');
all('.social a').forEach((a) =>
    linkField(
        a,
        a.ariaLabel,
        a.ariaLabel,
        'https://www.' + a.ariaLabel.toLowerCase() + '.com/',
    ),
);
$('#socialNote').hidden = all('.social a').every((a) => a.pathname.length > 1);

const wa = (text) =>
    'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
document
    .querySelectorAll('[data-chat]')
    .forEach(
        (link) =>
            (link.href = wa(
                'Halo Admin Angga Jaya, saya ingin tanya stok dan harga grosir.',
            )),
    );
function photo(index, sheet = 'kategori') {
    const x = index % 3,
        y = Math.floor(index / 3);
    return `<span class="photo" style="--x:${-100 * x}%;--y:${-100 * y}%;--ox:${((x + 0.5) * 100) / 3}%;--oy:${(y + 0.5) * 50}%"><img src="assets/${sheet}.webp" alt=""></span>`;
}
const productPhoto = (item) =>
    photo(item.cat, item.id < 6 ? 'produk' : 'kategori');
const dialog = $('dialog');
const body = $('#body');
const choices = $('#choices');
const browse = $('#browse');
const favorites = new Set();
const cart = [];
let filter = 'all',
    brand = '',
    expanded = false;
const categoryLinks = categoryOrder
    .map(
        ({ i }) =>
            `<button data-filter="${i}">${tileImage(i)}${categories[i]}</button>`,
    )
    .join('');
$('#tiles').innerHTML = categoryLinks;
choices.innerHTML =
    '<button data-filter="all">Semua produk</button>' + categoryLinks;
function tileImage(i) {
    const src = saved['tile' + i];
    return /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src)
        ? '<span class="photo"><img class="customPic" src="' +
              src +
              '" alt=""></span>'
        : photo(i);
}
function menu(visible) {
    choices.hidden = !visible;
    browse.setAttribute('aria-expanded', String(visible));
}
browse.onclick = () => menu(choices.hidden);
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !choices.hidden) {
        menu(false);
        browse.focus();
    }
});
document.addEventListener('focusin', (event) => {
    if (!event.target.closest('#choices,#browse')) menu(false);
});

const copy = $('.set').cloneNode(true);
copy.setAttribute('aria-hidden', 'true');
copy.querySelectorAll('button').forEach((button) => (button.tabIndex = -1));
$('.track').append(copy);
function setMotion(paused) {
    $('.brands').classList.toggle('paused', paused);
    $('#motion').setAttribute(
        'aria-label',
        paused ? 'Gerakkan logo' : 'Jeda logo',
    );
    $('#motion').innerHTML = icon(paused ? 'Play' : 'Pause');
}
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
setMotion(lessMotion.matches);
lessMotion.onchange = () => setMotion(lessMotion.matches);
$('#motion').onclick = () =>
    setMotion(!$('.brands').classList.contains('paused'));

function showCatalog() {
    const sort = $('#sort').value;
    const result = items.filter(
        (i) =>
            (catalogMode()
                ? matchFilters(i)
                : filter === 'all' || i.cat === Number(filter)) &&
            $('#keyword')
                .value.toLowerCase()
                .trim()
                .split(/\s+/)
                .every((word) =>
                    (i.name + ' ' + categories[i.cat])
                        .toLowerCase()
                        .includes(word),
                ),
    );
    if (!catalogMode() && filter === 'all')
        result.splice(
            0,
            result.length,
            ...featured.map((id) => items[id]).filter(Boolean),
        );
    if (sort !== 'best')
        result.sort((a, b) => (a.price - b.price) * (sort === 'low' ? 1 : -1));
    $('#listing').textContent = brand
        ? 'Produk ' + brand
        : filter !== 'all'
          ? categories[filter]
          : expanded || sort !== 'best'
            ? 'Katalog produk'
            : 'Produk terlaris';
    $('.filters').innerHTML = ['Semua', ...categories]
        .map((name, i) => {
            const key = i === 0 ? 'all' : String(i - 1);
            return `<button data-filter="${key}" aria-pressed="${filter === key}">${name}</button>`;
        })
        .join('');
    $('#products').innerHTML = result
        .slice(0, expanded ? items.length : 6)
        .map(
            (item) => `
    <article>
      <button class="card" data-item="${item.id}">${productPhoto(item)}
        <strong>${item.name}</strong>${priceTag(item.price)}
      </button>
      ${item.badge === 'Terlaris' ? '<span class="tag">TERLARIS</span>' : item.badge === 'Baru' ? '<span class="tag new">BARU</span>' : ''}
      <button class="icon" aria-label="Favorit ${item.name}" aria-pressed="${favorites.has(item.id)}" data-save="${item.id}">${icon('Heart')}</button>
    </article>`,
        )
        .join('');

    if (catalogMode()) {
        $('#listing').textContent = 'Semua produk';
        $('#resultsCount').textContent = result.length + ' produk';
        updatePicker(result.length);
        if (!result.length)
            $('#products').innerHTML =
                '<div class="no-match"><h3>Produk tidak ditemukan</h3><p>Coba kata lain atau ubah filter merek dan kategori.</p><button class="btn outline" id="clearAll">Hapus filter</button></div>';
        if (!result.length) $('#clearAll').onclick = () => $('#reset').click();
    }
    $('#expand').hidden = expanded;
}
function filterProducts(key, label = '') {
    dialog.close();
    const hash =
        '#produk' +
        (label ? '?merek=' + label : key !== 'all' ? '?kategori=' + key : '');
    if (location.hash === hash) displayPage();
    else location.hash = hash;
}
$('#expand').onclick = () => filterProducts('all');
$('#sort').onchange = () => {
    expanded = true;
    showCatalog();
};

function panel(title, content) {
    $('#panelTitle').textContent = title;
    body.innerHTML = content;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('#close').focus({ preventScroll: true });
}
$('#close').onclick = () => dialog.close();
dialog.onclick = (event) => {
    const rect = dialog.getBoundingClientRect();
    if (
        event.target === dialog &&
        (event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom)
    )
        dialog.close();
};
function showMenu() {
    const links = Array.from(document.querySelectorAll('nav a'))
        .map(
            (a) =>
                `<a href="${a.hash}" ${a.hasAttribute('aria-current') ? 'aria-current="page"' : ''}>${a.textContent}${icon('ChevronRight')}</a>`,
        )
        .join('');
    panel(
        'Angga Jaya Grosir',
        `<div class="menu">
 <button class="mobileSearch" data-panel="search">${icon('Search')} Cari produk atau merek...</button>
 ${links}<a href="#pesan">Cara Pesan${icon('ChevronRight')}</a>
 <div class="quick"><button data-panel="favorites">${icon('Heart')}Favorit (${favorites.size})</button><button data-panel="cart">${icon('ShoppingBag')}Keranjang (${cart.length})</button></div>
 <h3>Kategori produk</h3><div class="shortcuts">${categoryLinks}</div>
 <a class="btn primary" target="_blank" rel="noopener" href="${wa('Halo Admin Angga Jaya, saya ingin bertanya.')}">${icon('Wa')}Chat WhatsApp</a>
 <p id="menuHours"></p></div>`,
    );
    $('#menuHours').textContent = hours;
    $('#panelTitle').innerHTML = $('.bar .logo').outerHTML;
    $('#panelTitle a').onclick = () => dialog.close();
}
const mini = (item) =>
    `<button class="mini" data-item="${item.id}">${productPhoto(item)}<span><strong>${item.name}</strong>${priceTag(item.price)}</span></button>`;
const empty = (type, text) =>
    `<div class="empty">${icon(type)}${text}<button class="btn primary" data-filter="all">Lihat katalog</button></div>`;
function search() {
    panel(
        'Cari produk',
        `<input id="query" type="search" aria-label="Cari produk atau merek" placeholder="Cari produk atau merek..."><div id="results" aria-live="polite"></div>`,
    );
    const query = $('#query');
    query.oninput = () => {
        const terms = query.value.toLowerCase().trim().split(/\s+/);
        const found = items.filter((item) =>
            terms.every((term) =>
                (item.name + ' ' + categories[item.cat])
                    .toLowerCase()
                    .includes(term),
            ),
        );
        $('#results').innerHTML = found.length
            ? found.map(mini).join('')
            : empty('Search', 'Produk tidak ditemukan. Coba kata lain.');
    };
    query.oninput();
    query.focus();
}
function showFavorites() {
    panel(
        'Produk favorit',
        favorites.size
            ? [...favorites]
                  .map(
                      (id) =>
                          `<div class="line">${mini(items[id])}<button class="icon" data-save="${id}" aria-label="Hapus ${items[id].name} dari favorit" aria-pressed="true">${icon('Heart')}</button></div>`,
                  )
                  .join('')
            : empty('Heart', 'Belum ada produk favorit.'),
    );
}
function toggleFavorite(id) {
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    const badge = $('[data-panel="favorites"] .count');
    badge.textContent = favorites.size;
    badge.hidden = !favorites.size;
    document
        .querySelectorAll(`[data-save="${id}"]`)
        .forEach((node) =>
            node.setAttribute('aria-pressed', String(favorites.has(id))),
        );
    if ($('#panelTitle').textContent === 'Produk favorit' && dialog.open)
        showFavorites();
}
const counter = (qty, key) => `<div class="quantity">
  <button class="icon" data-change="-1" data-line="${key}" aria-label="Kurangi jumlah" ${qty <= 1 ? 'disabled' : ''}>${icon('Minus')}</button>
  <span>${qty} lusin</span>
  <button class="icon" data-change="1" data-line="${key}" aria-label="Tambah jumlah">${icon('Plus')}</button>
</div>`;
const descriptions = [
    'Celana dalam katun dengan pinggang elastis dan potongan klasik. Warna campur dalam satu kemasan.',
    'Boxer dengan bahan katun lentur dan pinggang elastis. Satu lusin berisi 12 potong dalam warna campur.',
    'Bra dengan tali yang bisa disesuaikan. Pilih ukuran lingkar sesuai kebutuhan toko.',
    'Bodysuit lengan pendek bermotif dengan kancing di bagian bawah.',
    'Handuk mandi berbahan lembut dengan pilihan warna campur per lusin.',
    'Singlet katun bertekstur rib dengan leher bulat dan potongan tanpa lengan.',
];
const unitPrice = (item, size) =>
    item.price + (item.cat === 5 ? variants[item.cat].indexOf(size) * 3000 : 0);
const linePrice = (row) => unitPrice(row.item, row.size) * row.qty;
const countUnits = () => cart.reduce((n, row) => n + row.qty, 0);
const goTo = (hash) => {
    dialog.close();
    if (location.hash === hash) displayPage();
    else location.hash = hash;
};
function detail(id) {
    goTo('#detail?id=' + id);
}
function renderDetail(item) {
    const { id, name, cat } = item;
    const sizes = variants[cat];
    const quantities = sizes.map(() => 0);
    const photos = [productPhoto(item), photo(cat, id < 6 ? 'alt' : 'alt2')];
    const other = items.filter((i) => i.cat === cat && i !== item)[0];
    const suggestions = [
        other,
        ...items.filter((i) => i.cat !== cat && i.id < 6).slice(0, 3),
    ];
    const ask = wa(
        'Halo Admin Angga Jaya, saya ingin tanya ukuran dan stok ' + name + '.',
    );
    $('#detailPage').innerHTML = `
 <div class="trail"><a href="#beranda">Beranda</a>${icon('ChevronRight')}<a href="#produk">Katalog</a>${icon('ChevronRight')}<button data-filter="${cat}">${categories[cat]}</button></div>
 <div class="product-layout">
 <div class="gallery">
 <button id="fullPhoto" aria-label="Perbesar foto ${name}"></button>
<div class="previews">${photos.map((html, i) => `<button aria-label="Pilih foto ${i + 1}">${html}</button>`).join('')}<small></small></div>
 </div>
 <div class="buy">
 <div class="row"><p class="kicker">${categories[cat]}</p><button class="icon" aria-label="Favorit ${name}" aria-pressed="${favorites.has(id)}" data-save="${id}">${icon('Heart')}</button></div>
 <h1>${name}</h1><div class="availability">Stok tersedia · contoh</div>
 <div class="unit">${money(item.price)}${cat === 5 ? ' – ' + money(unitPrice(item, sizes.at(-1))) : ''} <small>/ lusin</small></div>
 <p>${descriptions[cat]}</p>
 <div class="row sizeHeading"><h3>Pesan per ukuran</h3><button class="more" id="guideSize">Panduan ukuran ${icon('ArrowUpRight')}</button></div>
 <div id="qty"><div class="sizeRow captions"><span>Ukuran</span><span>Harga / lusin</span><span>Jumlah (lusin)</span><span>Subtotal</span></div>
 ${sizes
     .map(
         (
             size,
             i,
         ) => `<div class="sizeRow"><strong>${size}</strong><span>${money(unitPrice(item, size))}</span>
 <div class="quantity"><button class="icon" aria-label="Kurangi jumlah ${size}" disabled>${icon('Minus')}</button><input type="number" value="0" aria-label="Jumlah lusin ${size}" min="0" max="999" inputmode="numeric"><button class="icon" aria-label="Tambah jumlah ${size}">${icon('Plus')}</button></div><b>–</b></div>`,
     )
     .join('')}</div>
 <div class="orderBar"><div class="row"><span id="units">Pilih minimal 1 lusin</span><strong id="total" aria-live="polite">Rp0</strong></div>
 <div class="row"><button id="add" class="btn primary" disabled>${icon('ShoppingBag')}Tambah ke keranjang</button><button class="btn outline" id="buyNow" disabled>Pesan via WhatsApp</button></div></div>
 <a class="ask" target="_blank" rel="noopener" href="${ask}">${icon('Wa')}Tanya stok dan warna ke admin</a>
 </div></div>
 <div class="benefits">${icon('PackageCheck')}Harga dan ukuran contoh <span></span>${icon('Truck')}Kirim lewat kargo pilihan <span></span>${icon('Wa')}Konfirmasi stok via WhatsApp</div>
 <div class="title"><h2>Produk lainnya</h2><a class="more" href="#produk">Lihat katalog ${icon('ArrowRight')}</a></div>
 <div class="related">${suggestions.map((i) => `<button class="card" data-item="${i.id}">${productPhoto(i)}<strong>${i.name}</strong>${priceTag(i.price)}</button>`).join('')}</div>`;
    bindGallery(item, photos);
    $('#guideSize').onclick = () =>
        panel(
            'Panduan ukuran',
            `<p class="muted">${name}</p><div class="measure">${sizes.map((size, i) => `<div class="row"><b>${size}</b><span>${cat < 2 ? 'Lingkar pinggang ' + (64 + 8 * i) + '–' + (71 + 8 * i) + ' cm' : cat === 5 ? 'Lebar dada ' + (42 + 3 * i) + ' cm' : cat === 2 ? 'Lingkar bawah dada ' + (68 + 5 * i) + '–' + (72 + 5 * i) + ' cm' : cat === 3 ? 'Usia bayi' : 'Ukuran handuk'}</span></div>`).join('')}</div><p class="note">Ukuran contoh. Tanyakan ukuran sebenarnya kepada admin sebelum memesan.</p><a class="btn primary" href="${ask}" target="_blank" rel="noopener">${icon('Wa')} Tanya admin</a>`,
        );
    const rows = [...document.querySelectorAll('#qty .quantity')];
    function refresh() {
        let sum = 0;
        rows.forEach((row, i) => {
            const qty = quantities[i],
                subtotal = unitPrice(item, sizes[i]) * qty;
            row.firstElementChild.disabled = !qty;
            row.lastElementChild.disabled = qty >= 999;
            row.nextElementSibling.textContent = qty ? money(subtotal) : '–';
            row.parentElement.classList.toggle('picked', qty > 0);
            sum += subtotal;
        });
        const count = quantities.reduce((a, b) => a + b, 0);
        $('#units').textContent = count
            ? 'Subtotal · ' + count + ' lusin'
            : 'Pilih minimal 1 lusin';
        $('#total').textContent = money(sum);
        $('#add').disabled = $('#buyNow').disabled = !count;
    }
    rows.forEach((row, i) => {
        const input = row.querySelector('input');
        const update = (value) => {
            quantities[i] = Math.min(
                999,
                Math.max(0, Math.floor(Number(value) || 0)),
            );
            input.value = quantities[i];
            refresh();
        };
        input.oninput = () => {
            if (input.value === '') {
                quantities[i] = 0;
                refresh();
            } else update(input.value);
        };
        input.onblur = () => update(input.value);
        input.onfocus = () => input.select();
        row.firstElementChild.onclick = () => update(quantities[i] - 1);
        row.lastElementChild.onclick = () => update(quantities[i] + 1);
    });
    function addOrder(direct) {
        quantities.forEach((qty, i) => {
            if (!qty) return;
            const size = sizes[i],
                existing = cart.find(
                    (row) => row.item.id === id && row.size === size,
                );
            if (existing) existing.qty += qty;
            else cart.push({ item, size, qty });
            rows[i].querySelector('input').value = 0;
        });
        quantities.fill(0);
        refresh();
        updateBadge();
        if (direct) shipping();
        else showCart();
    }
    $('#add').onclick = () => addOrder(false);
    $('#buyNow').onclick = () => addOrder(true);
}
// Buat nota contoh lokal, tanpa mengirim data atau membuat nomor pesanan.
const shippingLabels = {
    recipient: 'Nama penerima',
    address: 'Alamat lengkap',
    courier: 'Ekspedisi atau kargo',
};
function downloadSample(data) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const lines = [];
    ctx.font = '500 24px Jakarta, sans-serif';
    for (const [field, label] of Object.entries(shippingLabels)) {
        lines.push({ label });
        for (const paragraph of data.get(field).trim().split(/\r?\n/)) {
            let line = '';
            for (const word of paragraph.trim().split(/\s+/)) {
                const next = line ? line + ' ' + word : word;
                if (ctx.measureText(next).width <= 780) {
                    line = next;
                    continue;
                }
                if (line) lines.push({ value: line });
                line = '';
                for (const char of word) {
                    if (ctx.measureText(line + char).width > 780) {
                        lines.push({ value: line });
                        line = '';
                    }
                    line += char;
                }
            }
            if (line) lines.push({ value: line });
        }
    }
    canvas.width = 880;
    canvas.height = 310 + cart.length * 96 + lines.length * 36;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 880, canvas.height);
    ctx.fillStyle = '#10483c';
    ctx.fillRect(0, 0, 880, 108);
    ctx.fillStyle = '#fff';
    ctx.font = '800 32px Jakarta, sans-serif';
    ctx.fillText('Angga Jaya Grosir', 48, 67);
    ctx.font = '700 22px Jakarta, sans-serif';
    ctx.fillText('INVOICE CONTOH', 618, 65);
    ctx.fillStyle = '#132e27';
    ctx.font = '500 24px Jakarta, sans-serif';
    let y = 146;
    for (const { label, value } of lines) {
        ctx.fillStyle = label ? '#49665c' : '#132e27';
        ctx.font = label
            ? '700 20px Jakarta, sans-serif'
            : '500 24px Jakarta, sans-serif';
        ctx.fillText(label || value, 48, y + (label ? 6 : 0));
        y += 36;
    }
    y += 16;
    function row(name, value) {
        ctx.fillStyle = '#dde5df';
        ctx.fillRect(48, y, 784, 2);
        ctx.fillStyle = '#10483c';
        ctx.font = '700 24px Jakarta, sans-serif';
        ctx.fillText(name, 48, y + 40, 535);
        ctx.textAlign = 'right';
        ctx.fillText(value, 832, y + 40, 230);
        ctx.textAlign = 'left';
    }
    for (const { item, size, qty } of cart) {
        row(item.name, money(unitPrice(item, size) * qty));
        ctx.font = '500 21px Jakarta, sans-serif';
        ctx.fillText(
            size + ' · ' + qty + ' lusin × ' + money(unitPrice(item, size)),
            48,
            y + 72,
        );
        y += 96;
    }
    row('Total sementara', total());
    ctx.font = '500 21px Jakarta, sans-serif';
    ctx.fillText(
        'Belum termasuk ongkir. Ini hanya simulasi pesanan.',
        48,
        y + 88,
    );
    const link = document.createElement('a');
    link.download = 'invoice-contoh-angga-jaya.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}
const total = () => money(cart.reduce((sum, row) => sum + linePrice(row), 0));
function showCart() {
    updateBadge();
    if (!cart.length)
        return panel(
            'Keranjang',
            empty('ShoppingBag', 'Keranjang masih kosong.'),
        );
    panel(
        'Keranjang',
        cart
            .map(
                ({ item, qty, size }, index) => `
    <div class="line">${productPhoto(item)}
      <div><strong>${item.name}</strong><p class="muted">Ukuran ${size}</p>
        <span class="price">${money(unitPrice(item, size) * qty)}</span>
        <div class="title">${counter(qty, index)}<button class="icon" data-remove="${index}" aria-label="Hapus ${item.name}">${icon('Trash2')}</button></div>
      </div>
    </div>`,
            )
            .join('') +
            `
    <div class="title summary"><strong>Total sementara</strong><b>${total()}</b></div>
    <p class="muted">Belum termasuk ongkir.</p>
    <button class="btn primary" data-panel="shipping">Isi data pengiriman ${icon('ArrowRight')}</button>
    <button class="btn outline" data-filter="all">Lanjut belanja</button>`,
    );
}
const shippingData = { recipient: '', address: '', courier: '' };
function shipping() {
    goTo('#checkout');
}
function renderCheckout(invoice) {
    const data = new FormData();
    for (const [key, value] of Object.entries(shippingData))
        data.set(key, value.trim());
    if (!cart.length) {
        $('#payment').innerHTML =
            '<h1>Checkout</h1>' +
            empty('ShoppingBag', 'Keranjang masih kosong.');
        return;
    }
    invoice = invoice && Object.values(shippingData).every((v) => v.trim());
    const stage = invoice ? 3 : 2;
    const lines = cart
        .map(
            ({ item, size, qty }) =>
                `<div class="reviewLine">${productPhoto(item)}<div><b>${item.name}</b><small>${size} · ${qty} lusin × ${money(unitPrice(item, size))}</small></div><strong>${money(unitPrice(item, size) * qty)}</strong></div>`,
        )
        .join('');
    $('#payment').innerHTML = `
 <div class="paymentHead"><h1>${invoice ? 'Invoice <em>pesanan</em>' : 'Checkout'}</h1>
 <ol>${['Keranjang', 'Pengiriman', 'Invoice'].map((name, i) => `<li class="${i + 1 <= stage ? 'done' : ''}" ${i + 1 === stage ? 'aria-current="step"' : ''}><b>${i + 1 < stage ? icon('Check') : i + 1}</b>${name}</li>`).join('')}</ol></div>
 <div class="checkoutGrid"><div class="addressForm">
 ${
     invoice
         ? `<p class="kicker">${icon('CheckCheck')} Invoice contoh siap diunduh</p><h2>Teruskan ke WhatsApp</h2>
 <p>Unduh gambar invoice, lalu lampirkan di chat admin untuk konfirmasi stok dan ongkir.</p>
 <div class="delivery"><div class="row"><h3>${icon('MapPin')} Tujuan pengiriman</h3><a href="#checkout">Ubah</a></div><dl></dl></div>
 <button class="btn primary" id="invoice">${icon('ArrowDown')}Unduh invoice (PNG)</button>
 <a class="btn primary" id="sendOrder" target="_blank" rel="noopener">${icon('Wa')} Buka WhatsApp admin</a>
 <p class="muted" id="status" role="status">Simulasi saja. Pesanan belum dikirim.</p>`
         : `<div class="row"><h2>Data pengiriman</h2>${icon('Truck')}</div>
 <p>Gunakan data contoh untuk mencoba alur pemesanan.</p>
 <form id="delivery" novalidate>
 <label>Nama penerima<input name="recipient" required maxlength="80" placeholder="Nama lengkap penerima" autocomplete="off"></label>
 <label>Alamat lengkap<textarea name="address" rows="4" required maxlength="350" placeholder="Nama jalan, nomor rumah, kecamatan, kota, dan kode pos"></textarea></label>
 <label>Ekspedisi atau kargo<input name="courier" required maxlength="80" placeholder="Masukkan nama ekspedisi pilihan"></label>
 <button class="btn primary">Buat invoice ${icon('ArrowRight')}</button>
 </form>`
 }
 </div>
 <aside class="receipt"><div class="row"><h2>Ringkasan pesanan</h2><button data-panel="cart">Ubah</button></div>
 ${lines}<div class="row"><span>Subtotal · ${countUnits()} lusin</span><b>${total()}</b></div><div class="row"><span>Ongkir</span><span>Dikonfirmasi admin</span></div>
 <div class="row grand"><b>Total sementara</b><strong>${total()}</strong></div>
 <p>${icon('PackageCheck')}Admin akan mengecek stok, warna, dan biaya pengiriman sebelum pembayaran.</p></aside></div>`;
    if (!invoice) {
        const form = $('#delivery');
        for (const key of Object.keys(shippingData)) {
            const field = form.elements.namedItem(key);
            field.value = shippingData[key];
            field.oninput = () => {
                shippingData[key] = field.value;
                field.setCustomValidity('');
            };
        }
        form.noValidate = true;
        form.onsubmit = (e) => {
            e.preventDefault();
            for (const key of Object.keys(shippingData)) {
                const field = form.elements.namedItem(key);
                shippingData[key] = field.value.trim();
                field.setCustomValidity(
                    shippingData[key]
                        ? ''
                        : 'Lengkapi bagian ini terlebih dahulu.',
                );
            }
            if (form.reportValidity()) goTo('#checkout?invoice');
        };
        return;
    }
    for (const [field, label] of Object.entries(shippingLabels)) {
        const term = document.createElement('dt'),
            value = document.createElement('dd');
        term.textContent = label;
        value.textContent = data.get(field);
        $('.delivery dl').append(term, value);
    }
    const text = [
        'Halo Admin Angga Jaya, saya ingin cek stok dan ongkir untuk pesanan contoh ini.',
        ...cart.map(
            ({ item, size, qty }) => `• ${item.name} (${size}) × ${qty} lusin`,
        ),
        'Total sementara ' + total(),
        'Penerima ' + data.get('recipient'),
        'Alamat ' + data.get('address'),
        'Ekspedisi ' + data.get('courier'),
    ].join('\n');
    $('#invoice').onclick = () => {
        downloadSample(data);
        $('#invoice').innerHTML = icon('ArrowDown') + 'Unduh kembali';
        $('#sendOrder').href = wa(text);
        $('#status').textContent =
            'Lampirkan gambar invoice secara manual sebelum mengirim pesan.';
    };
}
function updateBadge(changed = false) {
    $('[data-panel="cart"] .count').textContent = cart.length;
    if (changed && location.hash.startsWith('#checkout')) {
        if (location.hash.includes('?invoice'))
            history.replaceState(null, '', '#checkout');
        renderCheckout(false);
    }
}
const panels = {
    menu: showMenu,
    search,
    favorites: showFavorites,
    cart: showCart,
    shipping,
};
document.addEventListener('click', (event) => {
    if (!event.target.closest('#browse')) menu(false);
    const button = event.target.closest('button,a');
    if (!button) return;
    const { panel, filter, brand, item, save, change, line, remove } =
        button.dataset;
    if (button.closest('.menu') && button.tagName === 'A') dialog.close();
    if (panel) panels[panel]();
    if (filter !== undefined) {
        if (button.closest('.filters')) {
            setCategory(filter);
        } else filterProducts(filter);
    }
    if (brand) filterProducts('all', brand);
    if (item !== undefined) detail(Number(item));
    if (save !== undefined) toggleFavorite(Number(save));
    if (remove !== undefined) {
        cart.splice(Number(remove), 1);
        updateBadge(true);
        showCart();
    }
    if (change && line !== 'detail') {
        cart[line].qty = Math.max(1, cart[line].qty + Number(change));
        updateBadge(true);
        const pos = dialog.scrollTop;
        showCart();
        dialog.scrollTop = pos;
    }
});

// The numbered examples are a guided preview and never modify the cart.
const guide = $('.guide-list');
const examples = Array.from(guide.children);
guide.querySelectorAll('[data-sample]').forEach((node) => {
    node.outerHTML = productPhoto(items[Number(node.dataset.sample)]);
});
function openExample(index) {
    const step = examples[index];
    const last = index === examples.length - 1;
    panel(
        'Langkah ' + (index + 1) + ' dari ' + examples.length,
        '<div class="walkthrough">' +
            step.querySelector('.demo').outerHTML +
            step.querySelector('h3').outerHTML +
            step.querySelector('p').outerHTML +
            '<div class="walk-controls">' +
            (index
                ? '<button class="btn outline" aria-label="Langkah sebelumnya">' +
                  icon('ArrowLeft') +
                  '</button>'
                : '') +
            '<button class="btn primary">' +
            (last ? 'Lihat katalog' : 'Langkah berikutnya') +
            icon('ArrowRight') +
            '</button></div></div>',
    );
    if (index)
        $('.walk-controls .outline').onclick = () => openExample(index - 1);
    $('.walk-controls .primary').onclick = () =>
        last ? filterProducts('all') : openExample(index + 1);
}
examples.forEach(
    (step, index) =>
        (step.querySelector('button').onclick = () => openExample(index)),
);
const [prevStep, nextStep] = document.querySelectorAll('.guide-nav button');
function stepWidth() {
    return examples[1].offsetLeft - examples[0].offsetLeft;
}
function syncGuide() {
    const first = Math.round(guide.scrollLeft / stepWidth()) + 1;
    const visible = Math.max(1, Math.round(guide.clientWidth / stepWidth()));
    const range =
        visible === 1
            ? first
            : first + '–' + Math.min(examples.length, first + visible - 1);
    const text = 'Langkah ' + range + ' dari ' + examples.length;
    if ($('.guide-nav span').textContent !== text)
        $('.guide-nav span').textContent = text;
    prevStep.disabled = guide.scrollLeft < 2;
    nextStep.disabled =
        guide.scrollLeft + guide.clientWidth >= guide.scrollWidth - 2;
}
prevStep.onclick = () => guide.scrollBy({ left: -stepWidth() });
nextStep.onclick = () => guide.scrollBy({ left: stepWidth() });
guide.addEventListener('scroll', syncGuide, { passive: true });
new ResizeObserver(syncGuide).observe(guide);
syncGuide();

function setCategory(key) {
    filter = key;
    showCatalog();
    $('.filters [aria-pressed=true]')?.focus({ preventScroll: true });
}
const subpages = [...document.querySelectorAll('[data-view]')];
const homeSections = [
    ...document.querySelectorAll(
        'main > section:not([data-view]):not(.catalog)',
    ),
];
const catalogMode = () => location.hash.split('?')[0] === '#produk';
function displayPage() {
    const [key, query] = location.hash.slice(1).split('?');
    const page = subpages.find((el) => el.dataset.view === key);
    dialog.close();
    menu(false);
    subpages.forEach((el) => (el.hidden = el !== page));
    homeSections.forEach((el) => (el.hidden = Boolean(page)));
    $('.locations').hidden = Boolean(page?.querySelector('.branches'));
    const isCatalog = catalogMode();
    const catalog = $('#katalog');
    if (isCatalog) $('#catalogMount').append(catalog);
    else $('#homeMount').after(catalog);
    catalog.hidden = Boolean(page) && !isCatalog;
    catalog.classList.toggle('full', isCatalog);
    $('#brandTools').hidden = $('#resultsCount').hidden = !isCatalog;
    const params = new URLSearchParams(query);
    if (key === 'detail')
        renderDetail(items[Number(params.get('id'))] || items[0]);
    if (key === 'checkout') renderCheckout(query === 'invoice');
    filter =
        isCatalog &&
        categories[params.get('kategori')] &&
        /^\d+$/.test(params.get('kategori'))
            ? params.get('kategori')
            : 'all';
    brand =
        isCatalog && items.some((item) => item.brand === params.get('merek'))
            ? params.get('merek')
            : '';
    picker.hidePopover();
    filterGroups.forEach((g) => g.selected.clear());
    if (filter !== 'all') filterGroups[0].selected.add(categories[filter]);
    if (brand) filterGroups[1].selected.add(brand);

    expanded = isCatalog;
    $('#keyword').value = '';
    $('#sort').value = 'best';
    showCatalog();
    document.querySelectorAll('nav a').forEach((a) => {
        if (
            a.hash ===
            (key === 'detail' ? '#produk' : page ? '#' + key : '#beranda')
        )
            a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    document.title =
        (page
            ? page.querySelector('h1').innerText.replaceAll('\n', ' ')
            : 'Beranda') + ' | Angga Jaya Grosir';
    if (query === 'lokasi' && page?.querySelector('.branches'))
        page.querySelector('.branches').scrollIntoView({ behavior: 'instant' });
    else if (['pesan', 'kategori', 'toko', 'lokasi', 'katalog'].includes(key))
        document.getElementById(key).scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
}
window.addEventListener('hashchange', displayPage);
document.querySelectorAll('[href="#utama"]').forEach(
    (link) =>
        (link.onclick = (e) => {
            e.preventDefault();
            $('#utama').tabIndex = -1;
            $('#utama').focus({ preventScroll: true });
            window.scrollTo({ top: 0 });
        }),
);

$('#keyword').oninput = showCatalog;
const picker = $('#picker');
let pickerAnchor;
const filterGroups = [
    {
        title: 'Kategori produk',
        label: 'kategori',
        options: categories,
        selected: new Set(),
    },
    {
        title: 'Merek',
        label: 'merek',
        options: [...new Set(items.map((i) => i.brand).filter(Boolean))].sort(
            (a, b) => a.localeCompare(b, 'id'),
        ),
        selected: new Set(),
    },
];
function matchFilters(i) {
    const [cats, brands] = filterGroups.map((g) => g.selected);
    return (
        (!cats.size || cats.has(categories[i.cat])) &&
        (!brands.size || brands.has(i.brand))
    );
}
function positionPicker() {
    const rect = pickerAnchor.getBoundingClientRect();
    if (innerWidth <= 650) {
        picker.style.left = '0px';
        picker.style.top = 'auto';
        return;
    }
    picker.style.left =
        Math.max(
            10,
            Math.min(rect.left, innerWidth - picker.offsetWidth - 12),
        ) + 'px';
    picker.style.top =
        Math.max(
            12,
            Math.min(rect.bottom + 10, innerHeight - picker.offsetHeight - 14),
        ) + 'px';
}
function choice(group, index, compact) {
    const option = group.options[index],
        title =
            option ||
            (compact && group.label === 'kategori'
                ? 'Semua'
                : 'Semua ' + group.label);
    const selected = option ? group.selected.has(option) : !group.selected.size;
    const button = document.createElement('button');
    button.className = compact ? 'chip' : 'option';
    button.setAttribute('aria-pressed', String(selected));
    button.textContent = title;
    button.dataset.all = String(!option);
    if (!compact)
        button.insertAdjacentHTML(
            'beforeend',
            '<span>' + icon('Check') + '</span>',
        );
    button.onclick = () => {
        if (!option) group.selected.clear();
        else if (group.selected.has(option)) group.selected.delete(option);
        else group.selected.add(option);
        const parent = button.parentElement;
        parent.querySelectorAll('button').forEach((node) => {
            const key = node.firstChild.textContent;
            node.setAttribute(
                'aria-pressed',
                String(
                    node.dataset.all === 'true'
                        ? !group.selected.size
                        : group.selected.has(key),
                ),
            );
        });
        showCatalog();
    };
    return button;
}

for (const group of filterGroups) {
    const section = document.createElement('section');
    section.innerHTML =
        '<div class="row"><h3>' +
        (group.label === 'kategori' ? 'Kategori' : 'Merek') +
        '</h3><button class="more" aria-label="Lihat semua ' +
        group.label +
        '" aria-controls="picker">Lihat semua' +
        icon('ChevronRight') +
        '</button></div><div class="chips"></div>';
    group.chips = section.lastElementChild;
    const button = section.querySelector('button');
    button.onclick = () => {
        pickerAnchor = button;
        picker.showPopover();
        fullList(group);
        $('#clearGroup').onclick = () => {
            group.selected.clear();
            showCatalog();
            fullList(group);
        };
    };
    $('#reset').before(section);
}
function fullList(group) {
    const area = $('#pickerBody');
    area.innerHTML =
        '<div class="row filterHead"><button class="icon" aria-label="Kembali ke pilihan filter">' +
        icon('ArrowLeft') +
        '</button><h3>' +
        group.title +
        '</h3></div><label class="lookup">' +
        icon('Search') +
        '<input type="search" aria-label="Cari ' +
        group.label +
        '" placeholder="Cari ' +
        group.label +
        '..."></label><div class="options"></div>';
    $('.filterHead button').onclick = () => {
        picker.hidePopover();
        pickerAnchor.focus({ preventScroll: true });
    };
    const search = $('#picker input');
    search.oninput = () => {
        const list = $('.options');
        list.replaceChildren();
        const keyword = search.value.trim().toLocaleLowerCase('id');
        if (!keyword) list.append(choice(group, -1, false));
        group.options.forEach((name, i) => {
            if (name.toLocaleLowerCase('id').includes(keyword))
                list.append(choice(group, i, false));
        });
        if (!list.childElementCount)
            list.innerHTML = '<p>Tidak ada hasil. Coba kata lain.</p>';
        list.scrollTop = 0;
    };
    search.oninput();
    positionPicker();
    search.focus({ preventScroll: true });
}
picker.addEventListener('toggle', () => {
    if (picker.matches(':popover-open')) positionPicker();
});
window.addEventListener('resize', () => {
    if (picker.matches(':popover-open')) positionPicker();
});
$('#reset').onclick = () => {
    filterGroups.forEach((g) => g.selected.clear());
    $('#keyword').value = '';
    showCatalog();

    if (picker.matches(':popover-open')) positionPicker();
};
function updatePicker(count) {
    $('#applyFilters').textContent = 'Lihat ' + count + ' produk';
    for (const group of filterGroups) {
        const indices = group.options
            .map((_, i) => i)
            .filter(
                (i) =>
                    i < (group.label === 'kategori' ? 6 : 4) ||
                    group.selected.has(group.options[i]),
            );
        const left = group.chips.scrollLeft;
        group.chips.replaceChildren(
            ...[-1, ...indices].map((i) => choice(group, i, true)),
        );
        group.chips.scrollLeft = left;
    }
}
function tabs(id, choose) {
    const tabs = [...document.querySelectorAll(id + ' button')];
    tabs.forEach(
        (button, index) =>
            (button.onclick = () => {
                tabs.forEach((b) =>
                    b.setAttribute('aria-pressed', String(b === button)),
                );
                choose(index);
            }),
    );
}
tabs('#reviews', (i) =>
    document
        .querySelectorAll('.wall > *')
        .forEach(
            (tile) =>
                (tile.hidden =
                    i === 1
                        ? tile.matches('button')
                        : i === 2
                          ? tile.matches('figure')
                          : false),
        ),
);
$('#reviewLink').href = wa(
    'Halo Admin Angga Jaya, saya ingin berbagi pengalaman belanja.',
);
document
    .querySelectorAll('.wall button')
    .forEach(
        (tile) =>
            (tile.onclick = () =>
                panel(
                    tile.textContent.trim(),
                    '<div class="' +
                        tile.className +
                        ' zoom" style="' +
                        tile.style.cssText.replaceAll('"', '&quot;') +
                        '"></div><p class="muted">Ilustrasi pengiriman untuk contoh tampilan.</p>',
                )),
    );
const drafts = [
    'Halo Admin Angga Jaya, apakah [nama produk] ukuran [ukuran] warna [warna] masih tersedia?',
    'Halo Admin Angga Jaya, berapa ongkir ke [kota] untuk [jumlah] lusin lewat [ekspedisi]?',
    'Halo Admin Angga Jaya, saya ingin bertanya tentang ',
];
let topic = 0;
function updateDraft() {
    const text = $('#message').value.trim();
    if (text) $('#draft').href = wa(text);
    else $('#draft').removeAttribute('href');
}
tabs('#topics', (i) => {
    drafts[topic] = $('#message').value;
    topic = i;
    $('#message').value = drafts[i];
    updateDraft();
});
$('#message').oninput = updateDraft;
$('#message').value = drafts[0];
updateDraft();
document.querySelectorAll('.branches').forEach((el) => {
    el.innerHTML = '<h2>Kunjungi <em>toko kami</em></h2>';
    document.querySelectorAll('.locations > div').forEach((address, i) => {
        const card = document.createElement('div');
        card.innerHTML =
            '<img alt="' +
            'Toko Angga Jaya' +
            '" src="' +
            (i ? 'assets/curug.webp' : 'assets/toko.webp') +
            '"><div>' +
            address.innerHTML +
            '</div>';
        if (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(saved['branch' + i]))
            card.firstElementChild.src = saved['branch' + i];
        el.append(card);
    });
});
let resume;
try {
    resume = JSON.parse(sessionStorage.getItem('aj.resume'));
    sessionStorage.removeItem('aj.resume');
} catch {}
if (resume) {
    resume.cart.forEach((row) =>
        cart.push({ ...row, item: items[row.item.id] }),
    );
    resume.favorites.forEach(toggleFavorite);
    updateBadge();
}
displayPage();
if (resume)
    requestAnimationFrame(() =>
        window.scrollTo({ top: resume.scroll, behavior: 'instant' }),
    );

function bindGallery(item, photos) {
    const main = $('#fullPhoto');
    const viewer = $('#viewer');
    const thumbs = [...document.querySelectorAll('.previews button')];
    let index = 0;
    function select(i) {
        index = (i + photos.length) % photos.length;
        main.innerHTML = photos[index] + '<span>' + icon('Search') + '</span>';
        thumbs.forEach((b, n) =>
            b.setAttribute('aria-pressed', String(index === n)),
        );
        $('.previews small').textContent =
            'Foto ilustrasi · ' + (index + 1) + ' / ' + photos.length;
    }
    thumbs.forEach((btn, n) => (btn.onclick = () => select(n)));
    select(0);
    let start = 0;
    main.ontouchstart = (e) => (start = e.touches[0].clientX);
    main.ontouchend = (e) => {
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 45) {
            e.preventDefault();
            select(index + (dx < 0 ? 1 : -1));
        }
    };
    main.onclick = () => {
        viewer.innerHTML = `<div class="tools"><button aria-label="Perkecil" id="less">${icon('Minus')}</button><output id="percent"></output><button id="moreZoom" aria-label="Perbesar">${icon('Plus')}</button><button id="normal">Reset</button><button id="exitPhoto" aria-label="Tutup galeri">${icon('X')}</button></div>
 <div class="stage"><button id="zoomPhoto" aria-label="Ubah perbesaran foto"></button></div>
 <div class="film"><button aria-label="Foto sebelumnya">${icon('ArrowLeft')}</button>${photos.map((html, i) => `<button class="frame" aria-label="Foto ${i + 1}">${html}</button>`).join('')}<button aria-label="Foto berikutnya">${icon('ArrowRight')}</button></div>`;
        const stage = $('.stage'),
            image = $('#zoomPhoto');
        let scale = 1,
            x = 0,
            y = 0,
            moved = false,
            pinch = 0;
        const pointers = new Map();
        function zoom(s, focusX = 0, focusY = 0) {
            const next = Math.min(4, Math.max(1, s));
            const limitX = Math.max(
                0,
                (image.offsetWidth * next - stage.clientWidth) / 2,
            );
            const limitY = Math.max(
                0,
                (image.offsetHeight * next - stage.clientHeight) / 2,
            );
            const clamp = (a, b) => Math.max(-b, Math.min(a, b));
            x = clamp(focusX + ((x - focusX) * next) / scale, limitX);
            y = clamp(focusY + ((y - focusY) * next) / scale, limitY);
            scale = next;
            image.style.transform =
                'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
            image.style.cursor = scale > 1 ? 'zoom-out' : 'zoom-in';
            $('#percent').textContent = Math.round(100 * scale) + '%';
            $('#less').disabled = scale === 1;
            $('#moreZoom').disabled = scale === 4;
        }
        const frames = [...viewer.querySelectorAll('.frame')];
        function change(n) {
            select(n);
            image.innerHTML = photos[index];
            zoom(1);
            frames.forEach((b, i) =>
                b.setAttribute('aria-pressed', String(index === i)),
            );
            viewer.setAttribute(
                'aria-label',
                item.name + ', foto ' + (index + 1) + ' dari ' + photos.length,
            );
        }
        frames.forEach((b, i) => (b.onclick = () => change(i)));
        $('.film button:first-child').onclick = () => change(index - 1);
        $('.film button:last-child').onclick = () => change(index + 1);
        $('#less').onclick = () => zoom(scale - 0.5);
        $('#moreZoom').onclick = () => zoom(scale + 0.5);
        $('#normal').onclick = () => zoom(1);
        $('#exitPhoto').onclick = () => viewer.close();
        viewer.onkeydown = (e) => {
            const action = {
                ArrowLeft: () => change(index - 1),
                ArrowRight: () => change(index + 1),
                '+': () => zoom(scale + 0.5),
                '-': () => zoom(scale - 0.5),
                0: () => zoom(1),
            }[e.key];
            if (action) {
                e.preventDefault();
                action();
            }
        };
        const distance = () => {
            const [a, b] = pointers.values();
            return Math.hypot(a.x - b.x, a.y - b.y);
        };
        const focus = (level, e) =>
            zoom(
                level,
                e.clientX - stage.clientWidth / 2,
                e.clientY -
                    stage.getBoundingClientRect().top -
                    stage.clientHeight / 2,
            );
        stage.onwheel = (e) => {
            e.preventDefault();
            focus(scale + (e.deltaY < 0 ? 0.25 : -0.25), e);
        };
        stage.onpointerdown = (e) => {
            if (e.button !== 0) return;
            stage.setPointerCapture(e.pointerId);
            if (!pointers.size) moved = false;
            pointers.set(e.pointerId, {
                x: e.clientX,
                y: e.clientY,
                origin: e.clientX,
                vertical: e.clientY,
                hit: image.contains(e.target),
            });
            if (pointers.size === 2) {
                pinch = distance();
                moved = true;
            }
        };
        stage.onpointermove = (e) => {
            const point = pointers.get(e.pointerId);
            if (!point) return;
            const dx = e.clientX - point.x,
                dy = e.clientY - point.y;
            point.x = e.clientX;
            point.y = e.clientY;
            if (pointers.size === 2) {
                const d = distance();
                if (pinch) zoom((scale * d) / pinch);
                pinch = d;
                return;
            }
            if (
                Math.abs(point.x - point.origin) +
                    Math.abs(point.y - point.vertical) >
                6
            )
                moved = true;
            if (scale > 1 && moved) {
                x += dx;
                y += dy;
                zoom(scale);
            }
        };
        stage.onpointercancel = () => pointers.clear();
        stage.onpointerup = (e) => {
            const point = pointers.get(e.pointerId);
            if (!point) return;
            pointers.delete(e.pointerId);
            if (pointers.size || pinch) {
                if (!pointers.size) pinch = 0;
                return;
            }
            const dx = e.clientX - point.origin;
            if (moved) {
                if (scale === 1 && Math.abs(dx) > 45)
                    change(index + (dx < 0 ? 1 : -1));
                return;
            }
            if (!point.hit) viewer.close();
            else focus(scale === 1 ? 2 : 1, e);
        };
        image.onclick = (e) => {
            if (e.detail === 0) zoom(scale === 1 ? 2 : 1);
        };
        viewer.showModal();
        change(index);
        const reflow = () => zoom(scale);
        window.addEventListener('resize', reflow);
        viewer.onclose = () => {
            window.removeEventListener('resize', reflow);
            viewer.innerHTML = '';
            viewer.onkeydown = null;
        };
    };
}

const cms = $('#cms'),
    selector = $('#cms select'),
    fields = $('#fields'),
    notice = $('#cms small'),
    form = $('#cms form');
for (const key of groups.keys()) selector.add(new Option(key, key));
let draft,
    pending = 0;
function renderFields() {
    fields.replaceChildren();
    notice.textContent = '';
    for (const { key, label, base, type } of groups.get(selector.value)) {
        const row = document.createElement('label');
        row.textContent = label;
        const select = Array.isArray(type);
        const input = document.createElement(
            select ? 'select' : type === 'area' ? 'textarea' : 'input',
        );
        input.name = key;
        const value = draft[key] ?? base;
        row.append(input);
        fields.append(row);
        if (type === 'image') {
            input.type = 'file';
            input.accept = 'image/jpeg,image/png,image/webp';
            const preview = document.createElement('img');
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'more';
            remove.textContent = 'Gunakan gambar awal';
            function previewImage(v) {
                preview.hidden = remove.hidden = !v;
                if (v) preview.src = v;
            }
            previewImage(value);
            row.append(preview, remove);
            remove.onclick = () => {
                delete draft[key];
                input.value = '';
                previewImage('');
            };
            input.onchange = async () => {
                const file = input.files[0];
                if (!file) return;
                pending++;
                input.disabled = true;
                notice.textContent = 'Memproses foto…';
                try {
                    const pic = await createImageBitmap(file);
                    const ratio = Math.min(
                        1,
                        (key === 'cover' ? 1600 : 900) /
                            Math.max(pic.width, pic.height),
                    );
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(pic.width * ratio));
                    canvas.height = Math.max(1, Math.round(pic.height * ratio));
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#fff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(pic, 0, 0, canvas.width, canvas.height);
                    pic.close();
                    draft[key] = canvas.toDataURL('image/jpeg', 0.8);
                    previewImage(draft[key]);
                    notice.textContent = '';
                } catch {
                    notice.textContent =
                        'Gambar tidak dapat dibaca. Coba foto lain.';
                } finally {
                    pending--;
                    input.disabled = false;
                }
            };
        } else {
            if (select) for (const opt of type) input.add(new Option(opt, opt));
            else if (type !== 'area') input.type = type;
            input.value = value;
            input.required = true;
            input.maxLength = type === 'area' ? 950 : type === 'url' ? 500 : 85;
            input.oninput = () => {
                draft[key] = input.value.trim();
                if (['reviews', 'photos'].includes(key)) syncCount();
            };
        }
    }
    syncCount();
    fields.scrollTop = 0;
}
function syncCount() {
    const count = fields.querySelector('[name=reviews],[name=photos]');
    if (count)
        Array.from(fields.children).forEach(
            (el, i) =>
                (el.hidden =
                    i >
                    Number(count.value) * (count.name === 'reviews' ? 3 : 2)),
        );
}
$('#adminOpen').onclick = () => {
    draft = { ...saved };
    renderFields();
    cms.showModal();
};
$('#exitCms').onclick = () => cms.close();
selector.onchange = renderFields;
$('#resetGroup').onclick = () => {
    for (const f of groups.get(selector.value)) delete draft[f.key];
    renderFields();
    notice.textContent = 'Nilai awal dipulihkan. Simpan untuk menerapkan.';
};
form.onsubmit = (e) => {
    e.preventDefault();
    if (pending) return;
    for (const [name, defs] of groups) {
        for (const { key, type, base, label } of defs) {
            const v = draft[key] ?? base;
            if (
                !v ||
                (type === 'url' && !/^https:\/\/[^\s/]+/i.test(v)) ||
                (type === 'tel' && !/^62\d{8,13}$/.test(v)) ||
                (key.startsWith('cat') && /[<>"']/.test(v))
            ) {
                if (type === 'image') continue;
                selector.value = name;
                renderFields();
                form.elements[key].focus();
                notice.textContent =
                    'Periksa ' + label + ' atau pulihkan bagian ini.';
                return;
            }
        }
    }
    for (const [prefix, count, name] of [
        ['featured', 6, 'Produk unggulan'],
        ['rank', 6, 'Kategori utama'],
        ['seq', 4, 'Logo berjalan'],
        ['cat', 6, 'Kategori utama'],
    ]) {
        const vals = Array.from(
            { length: count },
            (_, i) =>
                draft[prefix + i] ??
                groups.get(name).find((f) => f.key === prefix + i).base,
        );
        if (new Set(vals).size !== count) {
            selector.value = name;
            renderFields();
            notice.textContent =
                'Pilih produk, nama dan urutan yang berbeda di setiap baris.';
            return;
        }
    }
    try {
        localStorage.setItem(configKey, JSON.stringify(draft));
        sessionStorage.setItem(
            'aj.resume',
            JSON.stringify({
                cart,
                favorites: [...favorites],
                scroll: scrollY,
            }),
        );
        location.reload();
    } catch {
        notice.textContent =
            'Penyimpanan lokal gagal. Izinkan penyimpanan browser atau kurangi ukuran foto.';
    }
};
