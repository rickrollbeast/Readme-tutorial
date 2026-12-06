HOOPERS STORE - README
======================

Open index.html in a browser to start. No build step, no npm, no server needed.
Note: Google Fonts (Bebas Neue, Inter) load from the internet. Without a
connection, the system fallback fonts are used.


FOLDER STRUCTURE
----------------

hoopers-store/
  index.html          Home page
  shop.html           Shop page (filters, search, sort, pagination, product detail)
  about.html          About page (story, timeline, values, counters, team)
  contact.html        Contact page (form, info card, map placeholder, FAQ)
  styles.css          Shared stylesheet (CSS variables at the top)
  main.js             Shared script (product data, cart, shop, forms, counters)
  README.txt          This file
  images/
    logo.png          Hoopers logo, background removed (already included)
    hero-basketball-court.jpg
    basketball-construction.jpg
    about-founder-park.jpg
    categories/       basketballs.jpg, shoes.jpg, jerseys.jpg, training.jpg,
                      hoop.jpg, care.jpg
    team/             team-1.jpg, team-2.jpg, team-3.jpg
    products/         one file per product, named by product id
                      (for example pro-composite-indoor-ball.jpg)

Until the photos are added, each image area shows as a neutral box. The layout
does not jump because every image has width and height set.


EDITING THE PRODUCTS
--------------------

All products live in the PRODUCTS array near the top of the SHOP section in
main.js. Each product has an imageSearchTerm, which is the suggested search for
its photo. Prices, stock, ratings, and sizes are all set there. Sale percentages
and stock status are calculated automatically.

The Home page featured cards come from the same array: the first four products
with featured: true.


EDITING PLACEHOLDERS BEFORE LAUNCH
----------------------------------

- Brand name and logo: Hoopers (images/logo.png).
- Address, phone, and email (sample values): 418 Hardwood Avenue, Suite 100,
  Riverton, ST 55501; (555) 555-0100 (555 numbers are not real),
  hello@hoopers-example.com. Found in the footer of every page and on contact.html.
- Opening hours: contact.html.
- Timeline years: about.html (marked with placeholder comments).
- Team names, roles, and bios: about.html (fictional).
- Social links (sample URLs): instagram.com/hoopers_sample, facebook.com/hoopers.sample,
  x.com/hoopers_sample. Replace with your real profiles before launch.
- Contact form: nothing is sent. The BACKEND comment in main.js (initContactForm)
  shows where to connect an endpoint.
- Checkout: a demo only. No payment is taken.
- Tax rate: 13% placeholder (TAX_RATE in main.js).


IMAGE CREDITS
-------------

Every photo needs a free, commercially licensed source: Unsplash, Pexels, or
Pixabay. Record the photographer name and source link as you download each one.
The lines below are placeholders. Do not invent names.

Path                                              Photographer                 Source
----------------------------------------------    ---------------------------  ----------------
images/hero-basketball-court.jpg                  [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/basketball-construction.jpg                [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/about-founder-park.jpg                     [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/categories/basketballs.jpg                 [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/categories/shoes.jpg                       [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/categories/jerseys.jpg                     [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/categories/training.jpg                    [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/categories/hoop.jpg                        [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/categories/care.jpg                        [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/team/team-1.jpg                            [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/team/team-2.jpg                            [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/team/team-3.jpg                            [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/pro-composite-indoor-ball.jpg     [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/street-outdoor-rubber-ball.jpg    [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/youth-size-5-training-ball.jpg    [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/mini-size-1-ball.jpg              [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/womens-size-6-indoor-ball.jpg     [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/official-size-7-outdoor-ball.jpg  [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/composite-size-6-pro-ball.jpg     [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/premium-leather-size-7-ball.jpg   [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/size-6-outdoor-practice-ball.jpg  [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/size-7-indoor-practice-ball.jpg   [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/court-runner-shoe.jpg             [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/premium-signature-shoe.jpg        [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/agility-low-shoe.jpg              [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/hightop-pro-shoe.jpg              [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/reversible-team-jersey.jpg        [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/compression-training-shorts.jpg   [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/warmup-hoodie.jpg                 [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/practice-shooting-shirt.jpg       [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/weighted-trainer-ball.jpg         [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/agility-cone-set.jpg              [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/mini-hoop-set.jpg                 [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/wall-mount-rim.jpg                [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/ball-pump-needle-set.jpg          [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/mesh-ball-carry-bag.jpg           [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]
images/products/ball-care-kit.jpg                 [PHOTOGRAPHER NAME]          [SOURCE SITE/URL]

The logo (images/logo.png) is the Hoopers brand mark and is not credited.
Do not use photos of identifiable people in ways that imply endorsement, and do
not include other brands' logos or trademarks in photos.


TESTING CHECKLIST
-----------------

Run each item in Chrome, Firefox, and Safari, and on a phone.

General
[ ] All four pages open by double-clicking the HTML file.
[ ] No errors in the browser console on any page.
[ ] Header, nav, and footer look the same on every page.
[ ] The current page is highlighted in the navigation.
[ ] The footer year shows the current year.
[ ] The skip link appears on Tab and jumps to the main content.

Navigation and header
[ ] Phone width: hamburger opens and closes the menu. aria-expanded changes.
[ ] Menu closes after a link is clicked and on Escape. Focus returns to the toggle.
[ ] Header gets a shadow and gets smaller after scrolling down.
[ ] Dark mode toggle switches theme. The choice survives a refresh.
[ ] First visit follows the system dark/light preference.

Home page
[ ] Hero text and both buttons are readable on phone and desktop.
[ ] The bouncing ball appears on wide screens and stops with reduced motion.
[ ] Category, size, and featured cards link to the right shop filters.
[ ] Featured cards show four products with correct prices and sale badges.
[ ] Testimonial carousel: swipe on touch, arrows, dots, and left/right keys work.
[ ] Sign-up banner and footer newsletter form accept an email and show no errors.

Shop page
[ ] ?category=basketballs and ?size=7 pre-apply the filter and show "Showing: ...".
[ ] Each filter changes the results and the "Showing X of 25 products" count.
[ ] Clear All Filters resets every control, including search and the URL.
[ ] Search updates as you type (about 250 ms delay) and matches name, brand, description.
[ ] Sort options work, including Price Low to High and Best Rated.
[ ] Grid and list view toggle, and the toolbar sticks to the top on desktop.
[ ] Pagination shows 12 per page and resets to page 1 after a filter change.
[ ] Sold-out products are greyed out with a Sold Out badge and disabled button.
[ ] Mobile: Filters button opens the drawer. Close button, overlay click, and
    Escape close it. Focus stays inside the drawer while it's open.
[ ] Skeletons show briefly on first load.

Product detail
[ ] Clicking a product name or image opens the detail view. The URL shows #product=...
[ ] Sharing the URL with #product=... opens that product directly.
[ ] Back to all gear returns to the listing.
[ ] Unavailable sizes are disabled. Quantity stops at the stock limit.
[ ] Total updates with quantity. Related products are from the same category.

Cart
[ ] Adding an item shows a toast and changes the button to "Added" for about 1.5 s.
[ ] Adding the same product and size raises the quantity. A different size is a new line.
[ ] Badge count and aria-label update. Badge bumps (unless reduced motion).
[ ] Panel opens from the cart icon. Escape and the close button close it.
[ ] Quantity buttons, Remove, subtotal, shipping (free over $75), tax (13%), and total are correct.
[ ] Refresh and page navigation keep the cart. Clearing localStorage empties it.
[ ] Empty cart shows the message and a link to the Shop page.
[ ] Checkout shows the demo message. No payment is taken.

About page
[ ] Timeline is vertical on phone and alternates left/right on desktop.
[ ] Counters count up when scrolled into view, and show final values with reduced motion.
[ ] Team cards reveal the quote on hover and on keyboard focus.

Contact page
[ ] Empty required fields show errors and block submission. The first error is focused.
[ ] Invalid email and a message under 20 characters show errors.
[ ] Phone is optional, but a clearly invalid number is rejected.
[ ] Valid submission shows the success message and resets the form.
[ ] FAQ opens one answer at a time. Keyboard Enter/Space toggles each item.

Accessibility and motion
[ ] Every interactive element has a visible focus ring when tabbed to.
[ ] Keyboard-only tab order is logical on every page.
[ ] Turn on reduced motion (OS setting): no bouncing ball, counters show final values,
    scroll reveals appear immediately, and no shimmer.
[ ] Text contrast is readable in light and dark mode. Check with a contrast tool.
[ ] Screen reader: cart count, toasts, and form errors are announced.

Responsive
[ ] Test at about 375 px (phone), 768 px (tablet), 1280 px (laptop), and 1920 px (desktop).
[ ] No horizontal scrolling on any page.
[ ] Images are sharp on retina screens once real photos are added.


KNOWN LIMITATIONS
-----------------

- Photos are not included. Add them using the file names above.
- Cart is stored in this browser only. It is not connected to any order system.
- Contact form and newsletter forms do not send data. See the BACKEND comment in main.js.
- Layout and behavior were checked by code review, not in a live browser. Run the
  checklist above before launch.
- Descriptions are short (one to two sentences). Expand them in the PRODUCTS array if needed.


PHOTOS ADDED (uploaded by you)
------------------------------
These were provided by you and are used for the placeholder slots:
- images/products/*basketball* ball slots and categories/basketballs.jpg,
  basketball-construction.jpg: orange basketball (one photo reused for all ball products)
- images/products/court-runner-shoe.jpg and categories/shoes.jpg: white basketball shoe
- images/products/wall-mount-rim.jpg and categories/hoop.jpg: wall-mounted rim with net
- images/products/ball-pump-needle-set.jpg and categories/care.jpg: ball pump and needles

NOT USED: the red Raptors #4 jersey photo. It shows NBA, Toronto Raptors, and Nike
marks, which can't be used for a store product without permission. Use a plain jersey
photo of your own, or a licensed photo, for the jersey products.

Confirm you have the right to use the photos you provided before launch.
