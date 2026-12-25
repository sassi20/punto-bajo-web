# punto bajo

A website for a made-to-measure crochet brand. It is a personal project and my first web page.

![The punto bajo welcome screen](capturas/portada.jpg)

*Punto bajo* is Spanish for single crochet: the first stitch you learn and the one you use for everything. My grandmother taught it to me.

You enter through a welcome screen, browse 44 pieces in six categories, and order one with a form that looks like a diner ticket. When you close the order, the ticket folds, goes into an envelope, and a reply comes back.

The site itself is in Spanish.

| Categories | Order form |
| --- | --- |
| ![The categories screen](capturas/categorias.jpg) | ![The order form](capturas/ficha.jpg) |

## About this project

**punto bajo is my own design.** The idea, the name and the look come from my own judgment: coffee browns, large photos, pixel lettering, and a catalog that feels like an experience rather than a store.

It is not a business today. Neither the site nor any product is for sale. It could become one in the future, with my own pieces and photos.

**The photos are not mine.** I found them on Pinterest and use them only as visual references, with no commercial purpose. All rights belong to their authors. [PHOTOS.md](PHOTOS.md) lists every photo with a link to its post. If one is yours and you would rather not see it here, open an issue in this repository and I will take it down.

## How I built it with Claude

I had never made a web page before. Claude, an AI assistant, wrote the code. My part was the idea, the direction, and deciding what stayed and what didn't.

1. **Before starting**, I asked Claude to ask me lots of questions. I defined the brand, the customer and the look, and put together a Pinterest board with the palette, the lettering and the pieces.
2. **I rejected the first proposal.** It was ten opening screens, and nothing about them felt high end. I asked Claude to start from my board instead. From the second round I chose which screens to use and set the path through the site: welcome, categories, piece, order form.
3. **I asked for specific ideas**, such as an order form that looks like a diner ticket and colors that open up like a Pantone swatch.
4. **I corrected it by looking at the page**, leaving comments on each part. For example, I tried the pixel lettering across the whole form, thought it looked like a video game, and kept it only for the brand. I also asked for changes to the carousel, the copy and the pace of the envelope animation.
5. **I asked for it to work**: orders that are saved and can be followed up, and a site anyone can open on their own computer.

[PROCESS.md](PROCESS.md) tracks what is done and what comes next.

## Run it on your computer

There is nothing to install and no coding needed. All you need is an up-to-date browser, such as Chrome.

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
- **See the orders.** **Pedidos** (orders), at the top right, holds the list. You can mark each order as new, talking, crocheting or delivered, or delete it.

Orders are saved only in your browser and are not sent to anyone. If you open the site in another browser, the list starts empty.

## How it works

HTML, CSS and JavaScript, with no libraries and no build step. File names and code comments are in Spanish.

| File | What it does |
| --- | --- |
| `index.html` | The page. It loads everything else |
| `css/site.css` | Colors, type, sizes and animations |
| `js/datos.js` | The copy, the categories and the pieces |
| `js/sitio.js` | The screens, the navigation between them and the order form |
| `js/sobre.js` | The ticket and envelope animation |
| `js/pedidos.js` | Saves orders in the browser, using IndexedDB |
| `js/panel.js` | The order list and the detail of each order |
| `js/letras.js` | The brand's pixel alphabet |
| `js/cafe.js` and `js/espuma.js` | The moving coffee foam |
| `img/` and `fonts/` | Photos and typefaces |
| `PHOTOS.md` | Every photo with a link to its post |
| `PROCESS.md` | What is done and what comes next |

**To change text or a piece**, edit `js/datos.js`, save it and reload the page.

**To change a photo**, replace the file in `img/` with another one of the same name, and update its link in `js/datos.js` and `PHOTOS.md`. The coffee foam is the exception: the moving version is stored inside `js/espuma.js`.

## Credits

- Idea, brand and art direction: María. Code: Claude. Copy: both.
- Photos: their respective authors, linked in [PHOTOS.md](PHOTOS.md). If you reuse this project, replace them with your own.
- Typefaces: [Geist and Geist Mono](https://github.com/vercel/geist-font) and [Pinyon Script](https://github.com/SorkinType/Pinyon), under the SIL Open Font License. The licenses are in `fonts/`.
