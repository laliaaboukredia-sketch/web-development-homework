# web-development-homework
# Umaï-Mi – Web Prototype

Mini-project for the **Web Development** module .
Subject: *Design and Development of a Web Prototype*.

**Live demo (GitHub Pages):** [`https://laliaaboukredia-sketch.github.io/web-development-homework/`](https://laliaaboukredia-sketch.github.io/web-development-homework/).
**Design document:** submitted separately (idea, actors, functional requirements, use case diagram). The diagram is also in [`docs/`](docs/).

## What is this website?

Umaï-Mi is a homemade gourmet cookie shop in Algiers (Instagram: [@umaimi.dz](https://www.instagram.com/umaimi.dz/)).
Today, customers see the menu in Instagram stories and must write their order by hand in a private message.
This prototype presents the 12 flavours, lets the customer build a box, checks the order details and produces a ready-to-send order message in French.

> It is a front-end prototype. There is no server and no database: **the order is not sent anywhere.**
> The customer copies the generated message and sends it to the shop on Instagram.

## Main features

- 3D landing page: eight cookies orbit as one ball that turns 360°. Drag it to spin it.
- 3D carousel of the 12 flavours (drag, arrows, keyboard, or tap a cookie).
- Product card: large photo, name, French description, price in DA, quantity selector, "Add to box" button.
- "Ma boîte": change quantities, remove items, live total. The box is kept in the browser between visits.
- Order form with validation: Algerian phone number, delivery in Algiers or pickup, delivery date at least 24 h ahead.
- Generated order message with a "Copy" button and a link to the shop's Instagram.
- Shop information (opening hours 10 h to 19 h, delivery, Instagram and TikTok). 

## Project structure

```
.
├── index.html        Page structure
├── style.css         Appearance
├── app.js            Behaviour
├── images.js         Cookie photos embedded in the code
├── img/              The same 12 cookie photos as separate files
├── docs/
│   ├── use-case-diagram.png   Use case diagram (image)
│   └── use-case-diagram.svg   Use case diagram (editable vector)
└── README.md         This file
```

## What each file does

| File | Purpose |
|------|---------|
| `index.html` | The only page of the site. It contains the sections (hero, flavour carousel, order, shop info) and loads the other files. |
| `style.css` | All the styling: colours (forest green and cream), layout, 3D carousel, product card, animations, responsive rules for phones and reduced-motion users. |
| `app.js` | All the logic: the list of flavours with prices, the orbiting hero cookies, the 3D carousel (drag, arrows, keyboard), the box and its total, saving the box in the browser, form validation and generation of the order message. |
| `images.js` | Contains the 12 cookie photos encoded inside JavaScript (`window.IMGS`). This lets the site show its pictures even if the `img/` folder is missing. It is loaded before `app.js`.  

## How the main parts work (inside `app.js`)

| Feature | Where |
|---------|-------|
| Flavours, descriptions and prices | the `M` array at the top of the file |
| Orbiting hero cookies | `orbit`, `paint()`, `tick()` and the pointer handlers under "Héros" |
| 3D carousel and drag | `items`, `spinTo()`, `go()` and the pointer handlers under "Plateau 3D" |
| Product card | `showCard()` and `show()` |
| Box, total and saving | `renderBox()`, `cart`, `localStorage` under "Ma boîte" |
| Form validation and order message | the `submit` handler under "Formulaire de commande" |

## Run it locally

No installation and no build step. Keep all files together and open `index.html` in a browser.
(Fonts are loaded from Google Fonts, so an internet connection gives the intended look.)


## Limitations and future work

- Orders are prepared on the page but not transmitted: a back end with a database would store them.
- The shop owner has no interface in this prototype (an admin page to see and confirm orders would be the next step).
- Four flavours (Cookinut, Hazel, Pm's, Kinder-bite) use photos cropped from the shop's Instagram menu until better photos exist.

## Credits

The cookie names, prices and photos belong to Umaï-Mi (@umaimi.dz) and are used here for an academic prototype.
