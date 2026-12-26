# punto bajo

A website for a handmade, made-to-measure crochet brand. It is a personal project and my first web page.

**Live site:** [punto-bajo.vercel.app](https://punto-bajo.vercel.app)

![The punto bajo welcome screen](capturas/portada.jpg)

*Punto bajo* is Spanish for single crochet: the first stitch you learn and the one you use for everything. My grandmother taught it to me, and my own story with crochet is what sparked the brand.

You enter through a welcome screen, browse 44 pieces in six categories, and order one with a form that looks like a diner ticket. When you close the order, the ticket folds, goes into an envelope, and a reply comes back.

The site itself is in Spanish.

| Categories | Order form |
| --- | --- |
| ![The categories screen](capturas/categorias.jpg) | ![The order form](capturas/ficha.jpg) |

## About this project

**punto bajo is my own design.** The idea, the name and the look come from my own judgment: coffee browns, large photos, pixel lettering, and a catalog that feels like an experience rather than a store.

It is not a business today. Neither the site nor any product is for sale. It could become one in the future, with my own pieces and photos (obviously).

**Photo credits and takedown requests.** The photographs were sourced from Pinterest and are used solely as visual references, with no commercial purpose. All rights belong to their respective owners, and [PHOTOS.md](PHOTOS.md) links to each original post. If you own any of these images and would like it credited differently or removed, please [open an issue](https://github.com/sassi20/punto-bajo-web/issues) and I will address it promptly.

## How I built it

I had never created a web page from scratch, so I used Claude, an AI assistant, to help me through the process. I brought the idea and the direction, and decided what stayed and what didn't.

1. **Before starting**, I asked Claude to ask me lots of questions. I defined the brand, the customer and the look, and put together a Pinterest board with the palette, the lettering and the pieces.
2. **I rejected many proposals.** The first was ten opening screens, and nothing about them felt high end. I asked Claude to start from my board instead. From a later round I chose which screens to use and set the path through the site: welcome, categories, piece, order form. From there we went back and forth many times, until the page was exactly how I wanted it.
3. **I asked for specific ideas**, such as an order form that looks like a diner ticket and colors that open up like a Pantone swatch.
4. **I corrected it by looking at the page**, leaving comments on each part. For example, I tried the pixel lettering across the whole form, thought it looked like a video game, and kept it only for the brand. I also asked for changes to the carousel, the copy and the pace of the envelope animation.

[PROCESS.md](PROCESS.md) tracks what is done and what comes next.

## Run it on your computer

The quickest way to see it is the [live site](https://punto-bajo.vercel.app). You can also run it from the files. There is nothing to install and no coding needed. All you need is an up-to-date browser, such as Chrome.

1. On this GitHub page, click the green **Code** button, then **Download ZIP**.
2. Unzip the file. On Windows, right-click it and choose **Extract All**. On a Mac, double-click it.
3. Open the folder and double-click **index.html**. The site opens in your browser.

### Or use a local server

If you prefer a server, open a terminal in the project folder and use Python 3:

```
python3 -m http.server 8000
```

On Windows the command is usually `python` instead of `python3`. Then go to <http://localhost:8000>. Press `Ctrl + C` to stop it.

## What to try

- **Place an order.** Choose a piece, click **Pedir** (order), fill in the form and click **Cerrar pedido** (close order). Name (*Para*), contact (*Contacto*), type of advisor (*asesor*) and time of day (*Hablamos*) are required.
- **Ask for something of your own.** In **Tu idea** (your idea) you can upload a reference photo.
- **See the orders.** **Mis Pedidos** (my orders), at the top right, holds the list, with the newest ones first. Open one to see the full ticket.

## Where orders go

**On the live site**, each order is added to a private Google Sheet, with dropdowns to track whether I have contacted the client, how the purchase is going and the status of the piece. For a custom idea, the client's reference photo goes to a private Drive folder. I get an email for every order. The **Mis Pedidos** page shows only the orders placed from your own browser, never anyone else's. This is a sample project, so please don't enter sensitive information.

**When you open the files on your computer**, nothing is sent. Orders stay in your browser, and **Mis Pedidos** also lets you change the status of each one.

I chose a spreadsheet because it fits a small, made-to-order business: it is free, easy to read, and needs no server to maintain. The site sends each order to a small Google Apps Script ([google/pedidos.gs](google/pedidos.gs)), which assigns the order number, saves the row and sends the email.

To connect your own copy, paste that script into a Google Sheet (**Extensions > Apps Script**), run `preparar` once, deploy it as a web app that runs as you and is open to anyone, and put its URL in `js/conexion.js`.

## How it works

HTML, CSS and JavaScript, with no libraries and no build step. File names and code comments are in Spanish.

| File | What it does |
| --- | --- |
| `index.html` | The page. It loads everything else |
| `css/site.css` | Colors, type, sizes and animations |
| `js/datos.js` | The copy, the categories and the pieces |
| `js/sitio.js` | The screens, the navigation between them and the order form |
| `js/sobre.js` | The ticket and envelope animation |
| `js/pedidos.js` | Sends orders to the sheet and keeps a copy in the browser, using IndexedDB |
| `js/conexion.js` | The address of the Google Sheet script |
| `google/pedidos.gs` | The script that writes each order to the sheet |
| `js/panel.js` | The order list and the detail of each order |
| `js/letras.js` | The brand's pixel alphabet |
| `js/cafe.js` and `js/espuma.js` | The moving coffee foam |
| `img/` and `fonts/` | Photos and typefaces |
| `PHOTOS.md` | Every photo with a link to its post |
| `PROCESS.md` | What is done and what comes next |

## Credits

- Idea, brand and art direction: María Sassot. Built with help from Claude.
- Photos: their respective authors, linked in [PHOTOS.md](PHOTOS.md). If you reuse this project, replace them with your own.
- Typefaces: [Geist and Geist Mono](https://github.com/vercel/geist-font) and [Pinyon Script](https://github.com/SorkinType/Pinyon), under the SIL Open Font License. The licenses are in `fonts/`.
