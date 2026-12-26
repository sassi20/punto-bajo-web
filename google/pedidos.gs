// Recibe los pedidos de la web y los anota en esta planilla. Va en Extensiones > Apps Script de la planilla.
// Antes de publicarlo hay que ejecutar preparar() una vez, para darle permiso y armar las columnas.

const AVISAR_POR_MAIL = true; // un mail a la dueña de la planilla por cada pedido
const TOPE_POR_DIA = 80; // la web es pública: esto frena a quien quiera llenar la planilla
const HOJA = 'Pedidos',
  CARPETA = 'punto bajo, fotos de pedidos',
  ZONA = 'America/Argentina/Buenos_Aires';
// Las columnas con lista para elegir: el título, y cada opción con su color
const LISTAS = {
  Contactado: [
    ['Sí', '#C9CBB0'],
    ['No', '#F6E3B4'],
  ],
  Compra: [
    ['Confirmada', '#C9CBB0'],
    ['A espera cliente', '#F6E3B4'],
    ['A espera nuestra', '#DBC4A5'],
  ],
  Estado: [
    ['Cancelado', '#E3B8AE'],
    ['En proceso', '#F6E3B4'],
    ['Terminado', '#DBC4A5'],
    ['Enviado', '#C9CBB0'],
    ['Recibido', '#E4E0DB'],
  ],
};
// Los estados de la primera versión, para no perder lo ya anotado
const ANTES = { Nuevo: '', Hablando: '', Tejiendo: 'En proceso', Entregado: 'Recibido' };
// Título de la columna y dato de la web que va ahí. En la planilla se pueden mover o agregar columnas: se buscan por el título.
const COLUMNAS = [
  ['Número', ''],
  ['Fecha', ''],
  ['Contactado', ''],
  ['Compra', ''],
  ['Estado', ''],
  ['Nombre', 'nombre'],
  ['Contacto', 'contacto'],
  ['Pieza', 'pieza'],
  ['Tipo', 'tipo'],
  ['La va a usar', 'uso'],
  ['Color', 'color'],
  ['Material', 'material'],
  ['Medidas', 'medidas'],
  ['Asesor', 'asesor'],
  ['Horario', 'horario'],
  ['Notas', 'notas'],
  ['Foto', ''],
];

function preparar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.setSpreadsheetTimeZone(ZONA);
  const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA, 0),
    filas = hoja.getMaxRows() - 1;
  // Agrega solo las columnas que faltan, cada una en su lugar, sin tocar los pedidos ya anotados
  COLUMNAS.forEach(([titulo], i) => {
    const hay = titulos(hoja);
    if (hay.includes(titulo)) return;
    const previa = i ? hay.indexOf(COLUMNAS[i - 1][0]) + 1 : 0;
    if (hay.length) previa ? hoja.insertColumnAfter(previa) : hoja.insertColumnBefore(1);
    const nueva = hoja.getRange(1, previa + 1, filas + 1, 1);
    nueva.clearDataValidations();
    nueva.clearFormat();
    hoja.getRange(1, previa + 1).setValue(titulo);
  });
  const hay = titulos(hoja),
    col = (titulo) => hoja.getRange(2, hay.indexOf(titulo) + 1, filas, 1);
  hoja
    .getRange(1, 1, 1, hay.length)
    .setFontWeight('bold')
    .setBackground('#443223')
    .setFontColor('#FFF9F3');
  hoja.setFrozenRows(1);
  col('Fecha').setNumberFormat('dd/mm/yyyy hh:mm');
  const reglas = [];
  Object.entries(LISTAS).forEach(([titulo, opciones]) => {
    const rango = col(titulo);
    rango.clearDataValidations();
    if (titulo === 'Estado')
      rango.setValues(rango.getValues().map(([v]) => [v in ANTES ? ANTES[v] : v]));
    rango.setDataValidation(
      SpreadsheetApp.newDataValidation()
        .requireValueInList(
          opciones.map((o) => o[0]),
          true
        )
        .build()
    );
    opciones.forEach(([opcion, color]) =>
      reglas.push(
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo(opcion)
          .setBackground(color)
          .setRanges([rango])
          .build()
      )
    );
  });
  hoja.setConditionalFormatRules(reglas);
  carpeta();
  MailApp.getRemainingDailyQuota(); // para que pida ahora el permiso de mandar mails
  console.log(
    'Todo listo. Si es la primera vez, falta publicarlo: Implementar > Nueva implementación. Si ya estaba, en Gestionar implementaciones elegí Nueva versión.'
  );
}

// Los títulos de la primera fila, en el orden en que están
const titulos = (hoja) =>
  hoja.getLastColumn()
    ? hoja
        .getRange(1, 1, 1, hoja.getLastColumn())
        .getValues()[0]
        .map((t) => String(t).trim())
    : [];

// Las fotos quedan en una carpeta privada del Drive
function carpeta() {
  const guardado = PropertiesService.getScriptProperties(),
    id = guardado.getProperty('carpeta');
  if (id)
    try {
      return DriveApp.getFolderById(id);
    } catch (e) {
      /* la borraron: se arma otra */
    }
  const nueva = DriveApp.createFolder(CARPETA);
  guardado.setProperty('carpeta', nueva.getId());
  return nueva;
}

const responder = (x) =>
  ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);

// Si alguien abre el link en el navegador. Nunca muestra pedidos.
function doGet() {
  return responder({ ok: true, mensaje: 'La planilla de punto bajo está conectada.' });
}

function doPost(e) {
  try {
    const envio = JSON.parse(e.postData.contents),
      d = envio.datos || {};
    const intento = String(envio.intento || '')
      .replace(/[^\w-]/g, '')
      .slice(0, 60);
    // Todo entra como texto, con un largo máximo. El apóstrofo evita que algo que empiece con = o + se tome como fórmula.
    const limpio = (k) =>
      String(d[k] == null ? '' : d[k])
        .trim()
        .slice(0, k === 'notas' ? 2000 : 300);
    if (!intento || !limpio('nombre') || !limpio('contacto'))
      return responder({ ok: false, error: 'faltan datos' });

    const turno = LockService.getScriptLock(); // de a uno por vez, para que dos pedidos no se lleven el mismo número
    turno.waitLock(20000);
    try {
      const memoria = CacheService.getScriptCache(),
        repetido = memoria.get(intento);
      if (repetido) return responder(JSON.parse(repetido)); // ya se había guardado y la respuesta no llegó

      const guardado = PropertiesService.getScriptProperties(),
        dia = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd');
      const [ultimoDia, cuantos] = (guardado.getProperty('hoy') || '|0').split('|'),
        van = ultimoDia === dia ? Number(cuantos) : 0;
      if (van >= TOPE_POR_DIA) return responder({ ok: false, error: 'tope del día' });

      const n = Number(guardado.getProperty('ultimo') || 0) + 1,
        numero = String(n).padStart(4, '0');
      const foto = guardarFoto(envio.foto, numero),
        faltaFoto = !!envio.quiereFoto && !foto;
      const libro = SpreadsheetApp.getActiveSpreadsheet();
      if (!libro.getSheetByName(HOJA)) preparar();
      const hoja = libro.getSheetByName(HOJA);
      const valores = {
        'Número': "'" + numero,
        Fecha: new Date(),
        Contactado: 'No',
        Foto: foto || (faltaFoto ? 'No se pudo guardar, pedísela' : ''),
      };
      COLUMNAS.forEach(([titulo, dato]) => {
        if (dato && limpio(dato)) valores[titulo] = "'" + limpio(dato);
      });
      const fila = titulos(hoja).map((t) => valores[t] || '');
      hoja.getRange(hoja.getLastRow() + 1, 1, 1, fila.length).setValues([fila]);
      SpreadsheetApp.flush();
      guardado.setProperties({ ultimo: String(n), hoy: dia + '|' + (van + 1) });
      const respuesta = { ok: true, numero, faltaFoto };
      memoria.put(intento, JSON.stringify(respuesta), 21600);
      avisar(numero, limpio, foto);
      return responder(respuesta);
    } finally {
      turno.releaseLock();
    }
  } catch (error) {
    console.error(error);
    return responder({ ok: false, error: 'no se pudo guardar' });
  }
}

function guardarFoto(foto, numero) {
  const partes = /^data:image\/jpeg;base64,([\w+/=]+)$/.exec(foto || '');
  if (!partes || partes[1].length > 6000000) return '';
  try {
    return carpeta()
      .createFile(
        Utilities.newBlob(Utilities.base64Decode(partes[1]), 'image/jpeg', `pedido-${numero}.jpg`)
      )
      .getUrl();
  } catch (error) {
    console.error(error);
    return '';
  }
}

// Si el mail falla, el pedido ya quedó guardado
function avisar(numero, limpio, foto) {
  if (!AVISAR_POR_MAIL) return;
  try {
    const datos = COLUMNAS.filter(([, dato]) => dato && limpio(dato)).map(
      ([titulo, dato]) => `${titulo}: ${limpio(dato)}`
    );
    MailApp.sendEmail(
      Session.getEffectiveUser().getEmail(),
      `Pedido ${numero}, punto bajo`,
      [
        ...datos,
        ...(foto ? [`Foto: ${foto}`] : []),
        '',
        `Planilla: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
      ].join('\n')
    );
  } catch (error) {
    console.error(error);
  }
}
