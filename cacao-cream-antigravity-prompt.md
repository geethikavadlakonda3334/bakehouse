# ANTIGRAVITY PROMPT: Cacao Cream, a 3D interactive bakery website

Act as a senior frontend developer and UI/UX designer with deep React and Three.js experience. Build a premium, fully responsive, 3D interactive bakery e-commerce website called **Cacao Cream**. Frontend only, with mock data. Write production-quality code, and run and test it in the browser before you finish.

## 1. Tech stack
- React + Vite + TypeScript
- Tailwind CSS
- three.js with @react-three/fiber and @react-three/drei
- GSAP + ScrollTrigger (scroll animation), Framer Motion (UI transitions)
- Lenis (smooth scroll), Zustand (cart and wishlist, saved to localStorage)
- React Router, lucide-react

## 2. Design system
- Colours: background `#F4EFE8`, hero beige `#E9E0D6`, announcement peach `#F1DACB`, cocoa (buttons) `#6B4A36`, dark text `#2E211B`, blueberry `#2F3A5C`, berry sauce `#5A1226`, rose `#D9A097`, footer `#2B2522`
- Fonts: Playfair Display for headings, Inter for body
- Style: warm, airy, luxury patisserie. Soft shadows, 8-16px card radius, pill buttons, lots of white space

## 3. Page layout, in this order

### A. Announcement bar
Slim peach strip: "Free delivery in city limits on orders above ₹999. Order now", with a close button.

### B. Sticky navbar
- Left: "CACAO" in large serif with small spaced "CREAM" under it
- Centre: Home, Shop, Products, Collections, Contact, Login
- Right: pill search field with icon, cart bag with count badge
- Transparent over the hero, then blurred cream on scroll. Hamburger drawer on mobile.

### C. 3D hero: blueberry cheesecake (the signature moment)
- Left text: small caps "THE ART OF", large serif "PERFECT CHEESECAKE", subtext "Rich, creamy and bursting with blueberries", cocoa pill button "Order Now"
- Centre-right 3D scene: round cream cheesecake with biscuit-crumb base on a white ceramic plate, blueberries and a mint sprig on top
- Blueberries and crumbs floating at different depths, moving gently
- Animation sequence on load:
  1. Cake and plate rise and settle (0-0.8s)
  2. A glossy berry sauce stream pours from the top edge of the screen onto the cake (0.8-2.2s)
  3. Sauce pools and drips down the sides
  4. Splash crown and droplets burst around the plate, with berries pushed outward (2.2-3.2s)
  5. Settles into a calm floating loop
- Interaction: mouse parallax, drag to rotate the cake, click the cake to replay the pour, berries drift away from the cursor
- Slider dots below, to switch between 3 featured cakes

### D. "Our Bakery Creations" product grid
- Small eyebrow label and centred serif heading
- 3 columns on desktop, 2 on tablet and mobile, with previous/next arrows
- Card: soft grey-beige image area, "New" pill badge, heart wishlist button, quick-view button, name, price in ₹
- Hover: 3D tilt, image zoom, shadow lift, "Add to Cart" slides up
- Category filter chips: All, Cakes, Pastries, Macarons, Cupcakes
- Quick view opens a modal with a rotatable 3D preview, weight choice (500 g / 1 kg / 2 kg), eggless toggle, message on cake, quantity

### E. Wedding cake showcase (full width, parallax)
- Warm taupe background with a three-tier white wedding cake with pink roses on a cake stand
- Croissant and flour bowl in the foreground, sugar cubes and chocolate pieces flying, powdered sugar particle burst
- On scroll: camera slowly orbits the cake, particles explode outward, foreground and background move at different speeds
- Button: "Design Your Cake"

### F. Reviews carousel
- Heading "Loved by Our Customers"
- Cards with avatar, name, star rating, short review, "Read More", heart like button
- Arrows, dots, swipe, auto-play that pauses on hover
- Use Indian names and mark them as sample reviews in the code

### G. Dark footer
Columns "Contact Us" and "About Us", a cute chef mascot in the centre, newsletter field with "Sign Up" button, social icons.

### H. Floating elements
- Round cocoa chat button, bottom right (opens a simple mock chat panel)
- Vertical "Limited Offers" tab on the right edge (opens a side drawer)

## 4. Products and prices (Indian Rupees)
| Product | Category | Price |
|---|---|---|
| Blueberry Cheesecake (500 g) | Cakes | ₹899 |
| Belgian Chocolate Truffle Cake (500 g) | Cakes | ₹749 |
| Red Velvet Cake (500 g) | Cakes | ₹699 |
| Fresh Fruit Cake (500 g) | Cakes | ₹649 |
| Butterscotch Cake (500 g) | Cakes | ₹549 |
| Three-Tier Wedding Cake (3 kg) | Cakes | ₹5,999 |
| Butter Croissant | Pastries | ₹149 |
| Almond Croissant | Pastries | ₹199 |
| Macaron Box (6 pcs) | Macarons | ₹549 |
| Berry Macaron Box (6 pcs) | Macarons | ₹599 |
| Choco Crunch Cupcake | Cupcakes | ₹129 |
| Vanilla Cream Puff | Pastries | ₹99 |

Format every price with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`. No dollar signs anywhere.

For 500 g cakes, 1 kg costs 1.9x and 2 kg costs 3.6x, rounded to whole rupees. The wedding cake has a fixed weight.

## 5. Cart and checkout
- Slide-in cart drawer: quantity steppers, remove, subtotal, delivery ₹49 (free above ₹999)
- "Fly to cart" animation and toast when an item is added
- Mock checkout: name, 10-digit Indian mobile, address, 6-digit PIN code, delivery date and time slot, payment choice (UPI / Card / Cash on Delivery). No real payments.
- Order success screen with confetti

## 6. 3D quality and performance
- Use GLB models from `/public/models` if present. Otherwise build the cakes from three.js geometry with PBR materials, so the site works without any downloads.
- Glossy sauce: MeshPhysicalMaterial with clearcoat. Animate the pour with a tube geometry and draw range, and the splash with instanced droplets.
- Soft studio lighting, environment map, contact shadows
- Lazy-load 3D scenes, pause them when off screen, cap device pixel ratio at 2
- Fewer particles on mobile. Show a static image if WebGL is unavailable.
- Respect `prefers-reduced-motion`
- Target 60 fps on a normal laptop

## 7. Code structure
`src/components/{layout,hero,products,showcase,reviews,cart,ui}`, `src/three/`, `src/data/products.ts`, `src/store/`, `src/hooks/`

## 8. Done when
- [ ] `npm install && npm run dev` runs with no console errors
- [ ] Sauce pour and splash animation plays and replays
- [ ] Every button, filter, arrow, drawer and modal works
- [ ] Cart survives a page refresh
- [ ] Looks right at 360px, 768px and 1440px
- [ ] All prices are in ₹

Work in this order: (1) setup and design system, (2) static layout, (3) hero 3D, (4) products and cart, (5) wedding showcase and reviews, (6) polish and testing. After each step, open the browser, take a screenshot, compare it with this brief and fix problems.
