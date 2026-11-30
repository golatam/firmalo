import type { Locale } from "./i18n";
import { getToolBySlug, PAGE_TOOLS } from "./tools";

// Content + interface strings for the PDF tool pages (merge, JPG → PDF, split,
// compress). Kept here (per language) instead of es.json/pt.json so adding a
// tool does not bloat the shared dictionaries. Claims must stay true: all
// processing is in the browser, no sign-up, no watermark, free.

export type ToolId = "merge-pdf" | "jpg-to-pdf" | "split-pdf" | "compress-pdf";

export interface ToolPageContent {
  title: string; // <title>, ≤ 60 chars
  metaDescription: string; // ≤ 155 chars
  h1: string;
  subtitle: string;
  steps: { title: string; text: string }[];
  faq: { question: string; answer: string }[];
  why: { title: string; text: string }[];
}

export interface ToolUi {
  // shared
  howTitle: string;
  whyTitle: string;
  faqTitle: string;
  othersTitle: string;
  signLinkText: string;
  signLinkDesc: string;
  breadcrumbHome: string;
  trustBadge: string;
  dropTitle: string;
  dropHintPdf: string;
  dropHintImages: string;
  chooseButton: string;
  addMore: string;
  remove: string;
  moveUp: string;
  moveDown: string;
  working: string;
  download: string;
  startOver: string;
  pagesCount: string; // "{n}"
  filesLimit: string;
  done: string;
  errors: {
    encrypted: string;
    corrupt: string;
    tooLarge: string;
    badType: string;
    badRange: string;
    empty: string;
    imageFailed: string;
    memory: string;
    tooMany: string;
    generic: string;
  };
  // per tool
  merge: { action: string; minFiles: string; result: string; fileName: string; listLabel: string };
  images: {
    action: string;
    pageSize: string;
    fit: string;
    fitHint: string;
    a4: string;
    a4Hint: string;
    result: string;
    fileName: string;
    listLabel: string;
  };
  split: {
    modeLabel: string;
    modeRange: string;
    modeEach: string;
    rangeLabel: string;
    rangePlaceholder: string;
    rangeHelp: string;
    actionRange: string;
    actionEach: string;
    totalPages: string; // "{n}"
    resultRange: string;
    resultEach: string; // "{n}"
    fileNameRange: string;
    fileNameZip: string;
    zipPrefix: string;
  };
  compress: {
    qualityLabel: string;
    low: string;
    medium: string;
    high: string;
    qualityHint: string;
    textWarning: string;
    action: string;
    before: string;
    after: string;
    saved: string; // "{p}"
    biggerTitle: string;
    biggerText: string;
    keepOriginal: string;
    downloadAnyway: string;
    fileName: string;
  };
}

const UI: Record<Locale, ToolUi> = {
  es: {
    howTitle: "Cómo usar la herramienta",
    whyTitle: "Por qué usar Firmalo",
    faqTitle: "Preguntas frecuentes",
    othersTitle: "Otras herramientas gratis",
    signLinkText: "Firmar PDF",
    signLinkDesc: "Dibuja, escribe o sube tu firma. Sin registro.",
    breadcrumbHome: "Inicio",
    trustBadge: "Tus archivos no se suben: todo ocurre en tu navegador",
    dropTitle: "Arrastra tus archivos aquí",
    dropHintPdf: "o elige PDF de tu dispositivo (hasta 100 MB cada uno)",
    dropHintImages: "o elige imágenes JPG, PNG o WebP de tu dispositivo (hasta 100 MB cada una)",
    chooseButton: "Elegir archivos",
    addMore: "Añadir más archivos",
    remove: "Quitar",
    moveUp: "Subir",
    moveDown: "Bajar",
    working: "Procesando…",
    download: "Descargar",
    startOver: "Empezar de nuevo",
    pagesCount: "{n} pág.",
    filesLimit: "Máximo 30 archivos.",
    done: "Listo. Tu archivo está preparado.",
    errors: {
      encrypted: "Este PDF está protegido con contraseña. Quita la protección y vuelve a intentarlo.",
      corrupt: "No se pudo leer este PDF. Puede estar dañado.",
      tooLarge: "El archivo supera los 100 MB.",
      badType: "Formato no admitido. Elige un archivo del tipo indicado.",
      badRange: "Rango no válido. Usa números de página dentro del documento, por ejemplo 1-3,5.",
      empty: "Añade al menos un archivo.",
      imageFailed: "No se pudo leer una de las imágenes. Prueba con otro archivo.",
      memory: "El navegador se quedó sin memoria con este archivo. Prueba con uno más pequeño.",
      tooMany: "Has superado el máximo de 30 archivos.",
      generic: "Algo salió mal. Inténtalo de nuevo.",
    },
    merge: {
      action: "Unir PDF",
      minFiles: "Añade al menos 2 PDF para unirlos.",
      result: "Tu PDF unido tiene {n} páginas.",
      fileName: "unido.pdf",
      listLabel: "PDF a unir, en orden",
    },
    images: {
      action: "Crear PDF",
      pageSize: "Tamaño de página",
      fit: "Ajustado a la imagen",
      fitHint: "Cada página tiene el tamaño de su imagen.",
      a4: "A4 con márgenes",
      a4Hint: "Cada imagen centrada en una hoja A4.",
      result: "Tu PDF tiene {n} páginas.",
      fileName: "imagenes.pdf",
      listLabel: "Imágenes, en orden",
    },
    split: {
      modeLabel: "Qué quieres hacer",
      modeRange: "Extraer páginas",
      modeEach: "Cada página por separado",
      rangeLabel: "Páginas a extraer",
      rangePlaceholder: "Ej.: 1-3,5",
      rangeHelp: "Separa con comas y usa guion para rangos. El orden se respeta.",
      actionRange: "Extraer páginas",
      actionEach: "Dividir en archivos",
      totalPages: "Este PDF tiene {n} páginas.",
      resultRange: "Se extrajeron {n} páginas.",
      resultEach: "Se crearon {n} archivos PDF dentro del ZIP.",
      fileNameRange: "extracto.pdf",
      fileNameZip: "paginas.zip",
      zipPrefix: "pagina",
    },
    compress: {
      qualityLabel: "Calidad",
      low: "Baja (archivo más pequeño)",
      medium: "Media",
      high: "Alta (más nitidez)",
      qualityHint: "Cada página se convierte en una imagen JPEG.",
      textWarning:
        "Importante: al comprimir, las páginas pasan a ser imágenes y el texto deja de ser seleccionable o buscable. Es ideal para escaneos y fotos, no para PDF de los que necesites copiar texto.",
      action: "Comprimir PDF",
      before: "Antes",
      after: "Después",
      saved: "Tu archivo es un {p}% más pequeño.",
      biggerTitle: "El resultado no es más pequeño",
      biggerText:
        "Este PDF ya estaba bien optimizado o contiene sobre todo texto, así que al convertirlo en imágenes pesa más. Te recomendamos quedarte con el archivo original.",
      keepOriginal: "Descargar el original",
      downloadAnyway: "Descargar el comprimido de todos modos",
      fileName: "comprimido.pdf",
    },
  },
  pt: {
    howTitle: "Como usar a ferramenta",
    whyTitle: "Por que usar o Firmalo",
    faqTitle: "Perguntas frequentes",
    othersTitle: "Outras ferramentas grátis",
    signLinkText: "Assinar PDF",
    signLinkDesc: "Desenhe, digite ou envie sua assinatura. Sem cadastro.",
    breadcrumbHome: "Início",
    trustBadge: "Seus arquivos não são enviados: tudo acontece no seu navegador",
    dropTitle: "Arraste seus arquivos aqui",
    dropHintPdf: "ou escolha PDFs do seu dispositivo (até 100 MB cada)",
    dropHintImages: "ou escolha imagens JPG, PNG ou WebP do seu dispositivo (até 100 MB cada)",
    chooseButton: "Escolher arquivos",
    addMore: "Adicionar mais arquivos",
    remove: "Remover",
    moveUp: "Subir",
    moveDown: "Descer",
    working: "Processando…",
    download: "Baixar",
    startOver: "Começar de novo",
    pagesCount: "{n} pág.",
    filesLimit: "Máximo de 30 arquivos.",
    done: "Pronto. Seu arquivo está preparado.",
    errors: {
      encrypted: "Este PDF está protegido por senha. Remova a proteção e tente novamente.",
      corrupt: "Não foi possível ler este PDF. Ele pode estar danificado.",
      tooLarge: "O arquivo ultrapassa 100 MB.",
      badType: "Formato não suportado. Escolha um arquivo do tipo indicado.",
      badRange: "Intervalo inválido. Use números de página que existam no documento, por exemplo 1-3,5.",
      empty: "Adicione pelo menos um arquivo.",
      imageFailed: "Não foi possível ler uma das imagens. Tente outro arquivo.",
      memory: "O navegador ficou sem memória com este arquivo. Tente um arquivo menor.",
      tooMany: "Você ultrapassou o máximo de 30 arquivos.",
      generic: "Algo deu errado. Tente novamente.",
    },
    merge: {
      action: "Juntar PDFs",
      minFiles: "Adicione pelo menos 2 PDFs para juntá-los.",
      result: "Seu PDF unido tem {n} páginas.",
      fileName: "unido.pdf",
      listLabel: "PDFs a juntar, em ordem",
    },
    images: {
      action: "Criar PDF",
      pageSize: "Tamanho da página",
      fit: "Ajustado à imagem",
      fitHint: "Cada página tem o tamanho da sua imagem.",
      a4: "A4 com margens",
      a4Hint: "Cada imagem centralizada em uma folha A4.",
      result: "Seu PDF tem {n} páginas.",
      fileName: "imagens.pdf",
      listLabel: "Imagens, em ordem",
    },
    split: {
      modeLabel: "O que você quer fazer",
      modeRange: "Extrair páginas",
      modeEach: "Cada página separada",
      rangeLabel: "Páginas a extrair",
      rangePlaceholder: "Ex.: 1-3,5",
      rangeHelp: "Separe com vírgulas e use hífen para intervalos. A ordem é respeitada.",
      actionRange: "Extrair páginas",
      actionEach: "Dividir em arquivos",
      totalPages: "Este PDF tem {n} páginas.",
      resultRange: "{n} páginas extraídas.",
      resultEach: "{n} arquivos PDF criados dentro do ZIP.",
      fileNameRange: "extrato.pdf",
      fileNameZip: "paginas.zip",
      zipPrefix: "pagina",
    },
    compress: {
      qualityLabel: "Qualidade",
      low: "Baixa (arquivo menor)",
      medium: "Média",
      high: "Alta (mais nitidez)",
      qualityHint: "Cada página é convertida em uma imagem JPEG.",
      textWarning:
        "Importante: ao comprimir, as páginas viram imagens e o texto deixa de ser selecionável ou pesquisável. Funciona bem para digitalizações e fotos, não para PDFs dos quais você precisa copiar texto.",
      action: "Comprimir PDF",
      before: "Antes",
      after: "Depois",
      saved: "Seu arquivo ficou {p}% menor.",
      biggerTitle: "O resultado não ficou menor",
      biggerText:
        "Este PDF já estava bem otimizado ou tem principalmente texto, então ao virar imagens ele pesa mais. Recomendamos ficar com o arquivo original.",
      keepOriginal: "Baixar o original",
      downloadAnyway: "Baixar o comprimido mesmo assim",
      fileName: "comprimido.pdf",
    },
  },
};

export function getToolUi(lang: Locale): ToolUi {
  return UI[lang];
}

const CONTENT: Record<ToolId, Record<Locale, ToolPageContent>> = {
  "merge-pdf": {
    es: {
      title: "Unir PDF online gratis y sin registro | Firmalo",
      metaDescription:
        "Une varios PDF en un solo archivo, gratis y sin registro. Ordena los documentos y descarga el resultado: todo se procesa en tu navegador, sin subir nada.",
      h1: "Unir PDF online, gratis y sin registro",
      subtitle:
        "Junta varios documentos PDF en uno solo, en el orden que quieras. Tus archivos nunca salen de tu dispositivo.",
      steps: [
        { title: "Elige tus PDF", text: "Arrastra los archivos o pulsa «Elegir archivos». Puedes añadir hasta 30." },
        { title: "Ordénalos", text: "Usa los botones de subir y bajar para dejarlos en el orden final y quita los que sobren." },
        { title: "Pulsa «Unir PDF»", text: "Firmalo copia las páginas de cada documento en uno nuevo, directamente en tu navegador." },
        { title: "Descarga el resultado", text: "Se guarda como unido.pdf, sin marca de agua." },
      ],
      faq: [
        {
          question: "¿Es seguro unir PDF con Firmalo?",
          answer:
            "Sí. La unión se hace en tu navegador: los archivos no se suben a ningún servidor, así que nadie más puede verlos. Es una buena opción para contratos, facturas o documentos personales.",
        },
        {
          question: "¿Necesito crear una cuenta?",
          answer: "No. No pedimos registro, correo ni tarjeta. Abres la página, eliges los archivos y descargas el PDF unido.",
        },
        {
          question: "¿Cuántos archivos puedo unir y de qué tamaño?",
          answer:
            "Hasta 30 archivos por vez y hasta 100 MB cada uno. Como todo se procesa en tu dispositivo, los documentos muy grandes dependen de la memoria de tu navegador.",
        },
        {
          question: "¿El PDF unido lleva marca de agua?",
          answer: "No. El resultado no incluye marcas de agua ni logos, y la herramienta es gratis.",
        },
        {
          question: "¿Se conserva la calidad del texto y de las imágenes?",
          answer:
            "Sí. Las páginas se copian tal como están, sin volver a comprimirlas, así que el texto sigue siendo seleccionable y las imágenes no pierden calidad.",
        },
        {
          question: "¿Qué pasa con los PDF protegidos con contraseña?",
          answer:
            "No se pueden unir mientras estén protegidos. Te avisaremos del archivo problemático; quita la protección primero y vuelve a intentarlo.",
        },
      ],
      why: [
        { title: "100% en tu navegador", text: "Tus documentos no se suben a ningún servidor." },
        { title: "Sin registro", text: "Sin cuenta, sin correo y sin tarjeta." },
        { title: "Sin marca de agua", text: "El PDF unido queda limpio, listo para enviar." },
        { title: "Gratis", text: "Sin suscripción ni costos ocultos." },
      ],
    },
    pt: {
      title: "Juntar PDF online grátis e sem cadastro | Firmalo",
      metaDescription:
        "Junte vários PDFs em um único arquivo, grátis e sem cadastro. Organize a ordem e baixe o resultado: tudo é processado no seu navegador, sem enviar nada.",
      h1: "Juntar PDF online, grátis e sem cadastro",
      subtitle:
        "Una vários documentos PDF em um só, na ordem que você quiser. Seus arquivos nunca saem do seu dispositivo.",
      steps: [
        { title: "Escolha seus PDFs", text: "Arraste os arquivos ou toque em «Escolher arquivos». Você pode adicionar até 30." },
        { title: "Organize a ordem", text: "Use os botões de subir e descer para deixá-los na ordem final e remova os que não precisa." },
        { title: "Toque em «Juntar PDFs»", text: "O Firmalo copia as páginas de cada documento para um novo, direto no seu navegador." },
        { title: "Baixe o resultado", text: "Ele é salvo como unido.pdf, sem marca d'água." },
      ],
      faq: [
        {
          question: "É seguro juntar PDFs com o Firmalo?",
          answer:
            "Sim. A união é feita no seu navegador: os arquivos não são enviados a nenhum servidor, então ninguém mais pode vê-los. É uma boa opção para contratos, boletos ou documentos pessoais.",
        },
        {
          question: "Preciso criar uma conta?",
          answer: "Não. Não pedimos cadastro, e-mail nem cartão. Você abre a página, escolhe os arquivos e baixa o PDF unido.",
        },
        {
          question: "Quantos arquivos posso juntar e de que tamanho?",
          answer:
            "Até 30 arquivos por vez e até 100 MB cada um. Como tudo é processado no seu dispositivo, documentos muito grandes dependem da memória do seu navegador.",
        },
        {
          question: "O PDF unido tem marca d'água?",
          answer: "Não. O resultado não inclui marcas d'água nem logos, e a ferramenta é grátis.",
        },
        {
          question: "A qualidade do texto e das imagens é mantida?",
          answer:
            "Sim. As páginas são copiadas como estão, sem recompressão, então o texto continua selecionável e as imagens não perdem qualidade.",
        },
        {
          question: "E os PDFs protegidos por senha?",
          answer:
            "Não é possível juntá-los enquanto estiverem protegidos. Avisaremos qual arquivo deu problema; remova a proteção antes e tente de novo.",
        },
      ],
      why: [
        { title: "100% no navegador", text: "Seus documentos não são enviados a nenhum servidor." },
        { title: "Sem cadastro", text: "Sem conta, sem e-mail e sem cartão." },
        { title: "Sem marca d'água", text: "O PDF unido fica limpo, pronto para enviar." },
        { title: "Grátis", text: "Sem assinatura nem custos ocultos." },
      ],
    },
  },
  "jpg-to-pdf": {
    es: {
      title: "JPG a PDF online gratis, sin registro | Firmalo",
      metaDescription:
        "Convierte fotos JPG, PNG o WebP en un solo PDF, gratis y sin registro. Elige el orden y el tamaño de página. Todo en tu navegador, sin subir tus imágenes.",
      h1: "Convertir JPG a PDF online, gratis y sin registro",
      subtitle:
        "Junta fotos e imágenes en un único PDF. Funciona con JPG, PNG y WebP, y tus imágenes no salen de tu dispositivo.",
      steps: [
        { title: "Elige tus imágenes", text: "Arrastra las fotos o pulsa «Elegir archivos». Admite JPG, PNG y WebP." },
        { title: "Ordénalas", text: "Cada imagen será una página. Súbelas o bájalas hasta tener el orden que quieres." },
        { title: "Elige el tamaño de página", text: "«Ajustado a la imagen» o una hoja A4 con márgenes, con la imagen centrada." },
        { title: "Crea y descarga", text: "Pulsa «Crear PDF» y descarga imagenes.pdf, sin marca de agua." },
      ],
      faq: [
        {
          question: "¿Mis fotos se suben a algún servidor?",
          answer:
            "No. La conversión se hace en tu navegador, así que tus imágenes no salen de tu dispositivo. Es útil cuando se trata de documentos de identidad, recibos o fotos personales.",
        },
        {
          question: "¿Qué formatos de imagen admite?",
          answer:
            "JPG, PNG y WebP. Otros formatos que tu navegador sepa abrir (como GIF o AVIF) suelen funcionar, porque se convierten antes de entrar al PDF.",
        },
        {
          question: "¿Puedo hacer un PDF con varias fotos?",
          answer: "Sí. Cada imagen es una página y puedes cambiar el orden o quitar las que no quieras antes de crear el PDF.",
        },
        {
          question: "¿Se pierde calidad al convertir?",
          answer:
            "Las imágenes JPG y PNG se incluyen tal cual, sin recomprimirlas. Solo las que hay que convertir (por ejemplo WebP, o una foto con rotación guardada) se vuelven a codificar.",
        },
        {
          question: "¿Qué tamaño de página es mejor?",
          answer:
            "«Ajustado a la imagen» respeta cada foto tal como es. «A4 con márgenes» es mejor si vas a imprimir o a enviar un documento con formato de hoja estándar.",
        },
        {
          question: "¿Tiene marca de agua o hay que registrarse?",
          answer: "No. Es gratis, sin registro y el PDF no lleva marca de agua.",
        },
      ],
      why: [
        { title: "100% en tu navegador", text: "Tus imágenes no se suben a ningún servidor." },
        { title: "Sin registro", text: "Sin cuenta, sin correo y sin tarjeta." },
        { title: "Sin marca de agua", text: "El PDF queda limpio y listo para enviar." },
        { title: "Gratis", text: "Sin suscripción ni costos ocultos." },
      ],
    },
    pt: {
      title: "JPG para PDF online grátis, sem cadastro | Firmalo",
      metaDescription:
        "Converta fotos JPG, PNG ou WebP em um único PDF, grátis e sem cadastro. Escolha a ordem e o tamanho da página. Tudo no navegador, sem enviar suas imagens.",
      h1: "Converter JPG em PDF online, grátis e sem cadastro",
      subtitle:
        "Junte fotos e imagens em um único PDF. Funciona com JPG, PNG e WebP, e suas imagens não saem do seu dispositivo.",
      steps: [
        { title: "Escolha suas imagens", text: "Arraste as fotos ou toque em «Escolher arquivos». Aceita JPG, PNG e WebP." },
        { title: "Organize a ordem", text: "Cada imagem vira uma página. Suba ou desça até chegar à ordem que você quer." },
        { title: "Escolha o tamanho da página", text: "«Ajustado à imagem» ou uma folha A4 com margens, com a imagem centralizada." },
        { title: "Crie e baixe", text: "Toque em «Criar PDF» e baixe imagens.pdf, sem marca d'água." },
      ],
      faq: [
        {
          question: "Minhas fotos são enviadas para algum servidor?",
          answer:
            "Não. A conversão é feita no seu navegador, então suas imagens não saem do seu dispositivo. Isso ajuda quando se trata de documentos de identidade, comprovantes ou fotos pessoais.",
        },
        {
          question: "Quais formatos de imagem são aceitos?",
          answer:
            "JPG, PNG e WebP. Outros formatos que o seu navegador consiga abrir (como GIF ou AVIF) costumam funcionar, porque são convertidos antes de entrar no PDF.",
        },
        {
          question: "Posso fazer um PDF com várias fotos?",
          answer: "Sim. Cada imagem é uma página e você pode mudar a ordem ou remover as que não quiser antes de criar o PDF.",
        },
        {
          question: "Perde qualidade ao converter?",
          answer:
            "As imagens JPG e PNG entram como estão, sem recompressão. Só as que precisam ser convertidas (por exemplo WebP, ou uma foto com rotação gravada) são codificadas de novo.",
        },
        {
          question: "Qual tamanho de página é melhor?",
          answer:
            "«Ajustado à imagem» respeita cada foto como ela é. «A4 com margens» é melhor se você vai imprimir ou enviar um documento em folha padrão.",
        },
        {
          question: "Tem marca d'água ou preciso me cadastrar?",
          answer: "Não. É grátis, sem cadastro e o PDF não tem marca d'água.",
        },
      ],
      why: [
        { title: "100% no navegador", text: "Suas imagens não são enviadas a nenhum servidor." },
        { title: "Sem cadastro", text: "Sem conta, sem e-mail e sem cartão." },
        { title: "Sem marca d'água", text: "O PDF fica limpo e pronto para enviar." },
        { title: "Grátis", text: "Sem assinatura nem custos ocultos." },
      ],
    },
  },
  "split-pdf": {
    es: {
      title: "Dividir PDF online gratis: extraer páginas | Firmalo",
      metaDescription:
        "Divide un PDF: extrae las páginas que necesitas (1-3,5) o sepáralo en un archivo por página. Gratis, sin registro y sin subir nada: todo en tu navegador.",
      h1: "Dividir PDF online, gratis y sin registro",
      subtitle:
        "Extrae solo las páginas que necesitas o separa cada página en su propio archivo. Todo ocurre en tu dispositivo.",
      steps: [
        { title: "Elige tu PDF", text: "Arrastra el archivo o pulsa «Elegir archivos». Verás cuántas páginas tiene." },
        { title: "Decide cómo dividir", text: "«Extraer páginas» (por ejemplo 1-3,5) crea un solo PDF; «Cada página por separado» crea un ZIP." },
        { title: "Pulsa el botón", text: "Firmalo copia las páginas en tu navegador, sin subir el documento." },
        { title: "Descarga", text: "Recibes extracto.pdf o paginas.zip, sin marca de agua." },
      ],
      faq: [
        {
          question: "¿Mi PDF se sube a un servidor para dividirlo?",
          answer:
            "No. El documento se procesa en tu navegador y no sale de tu dispositivo, por lo que es adecuado para contratos, informes o documentos personales.",
        },
        {
          question: "¿Cómo escribo las páginas que quiero extraer?",
          answer:
            "Separa con comas y usa guion para los rangos. Por ejemplo, «1-3,5» extrae las páginas 1, 2, 3 y 5 en un solo PDF, en ese orden.",
        },
        {
          question: "¿Qué obtengo si elijo «Cada página por separado»?",
          answer:
            "Un archivo ZIP con un PDF por cada página (pagina-001.pdf, pagina-002.pdf…). El ZIP se crea en tu navegador.",
        },
        {
          question: "¿Hay límite de páginas o de tamaño?",
          answer:
            "Hasta 100 MB por archivo. No ponemos un límite de páginas, aunque los documentos muy grandes dependen de la memoria de tu navegador.",
        },
        {
          question: "¿Necesito registrarme o hay marca de agua?",
          answer: "No. Es gratis, sin registro y los archivos resultantes no llevan marca de agua.",
        },
        {
          question: "¿Puedo dividir un PDF protegido con contraseña?",
          answer: "No mientras esté protegido. Quita primero la protección y vuelve a intentarlo.",
        },
      ],
      why: [
        { title: "100% en tu navegador", text: "Tu documento no se sube a ningún servidor." },
        { title: "Sin registro", text: "Sin cuenta, sin correo y sin tarjeta." },
        { title: "Sin marca de agua", text: "Los PDF resultantes quedan limpios." },
        { title: "Gratis", text: "Sin suscripción ni costos ocultos." },
      ],
    },
    pt: {
      title: "Dividir PDF online grátis: extrair páginas | Firmalo",
      metaDescription:
        "Divida um PDF: extraia as páginas de que precisa (1-3,5) ou separe em um arquivo por página. Grátis, sem cadastro e sem enviar nada: tudo no navegador.",
      h1: "Dividir PDF online, grátis e sem cadastro",
      subtitle:
        "Extraia só as páginas de que precisa ou separe cada página no seu próprio arquivo. Tudo acontece no seu dispositivo.",
      steps: [
        { title: "Escolha seu PDF", text: "Arraste o arquivo ou toque em «Escolher arquivos». Você verá quantas páginas ele tem." },
        { title: "Decida como dividir", text: "«Extrair páginas» (por exemplo 1-3,5) cria um único PDF; «Cada página separada» cria um ZIP." },
        { title: "Toque no botão", text: "O Firmalo copia as páginas no seu navegador, sem enviar o documento." },
        { title: "Baixe", text: "Você recebe extrato.pdf ou paginas.zip, sem marca d'água." },
      ],
      faq: [
        {
          question: "Meu PDF é enviado a um servidor para ser dividido?",
          answer:
            "Não. O documento é processado no seu navegador e não sai do seu dispositivo, então é adequado para contratos, relatórios ou documentos pessoais.",
        },
        {
          question: "Como escrevo as páginas que quero extrair?",
          answer:
            "Separe com vírgulas e use hífen para intervalos. Por exemplo, «1-3,5» extrai as páginas 1, 2, 3 e 5 em um único PDF, nessa ordem.",
        },
        {
          question: "O que recebo se escolher «Cada página separada»?",
          answer:
            "Um arquivo ZIP com um PDF para cada página (pagina-001.pdf, pagina-002.pdf…). O ZIP é criado no seu navegador.",
        },
        {
          question: "Existe limite de páginas ou de tamanho?",
          answer:
            "Até 100 MB por arquivo. Não colocamos limite de páginas, mas documentos muito grandes dependem da memória do seu navegador.",
        },
        {
          question: "Preciso me cadastrar ou tem marca d'água?",
          answer: "Não. É grátis, sem cadastro e os arquivos resultantes não têm marca d'água.",
        },
        {
          question: "Posso dividir um PDF protegido por senha?",
          answer: "Não enquanto ele estiver protegido. Remova primeiro a proteção e tente de novo.",
        },
      ],
      why: [
        { title: "100% no navegador", text: "Seu documento não é enviado a nenhum servidor." },
        { title: "Sem cadastro", text: "Sem conta, sem e-mail e sem cartão." },
        { title: "Sem marca d'água", text: "Os PDFs resultantes ficam limpos." },
        { title: "Grátis", text: "Sem assinatura nem custos ocultos." },
      ],
    },
  },
  "compress-pdf": {
    es: {
      title: "Comprimir PDF online gratis, sin registro | Firmalo",
      metaDescription:
        "Reduce el peso de un PDF escaneado o con fotos, gratis y sin registro. Ves el tamaño antes y después. Todo en tu navegador, sin subir el archivo.",
      h1: "Comprimir PDF online, gratis y sin registro",
      subtitle:
        "Reduce el tamaño de PDF escaneados o con fotos para enviarlos por correo o subirlos a un trámite. Tu archivo no sale de tu dispositivo.",
      steps: [
        { title: "Elige tu PDF", text: "Arrastra el archivo o pulsa «Elegir archivos»." },
        { title: "Elige la calidad", text: "Baja para el archivo más pequeño, alta para conservar más nitidez." },
        { title: "Pulsa «Comprimir PDF»", text: "Cada página se vuelve a generar como imagen JPEG en tu navegador." },
        { title: "Compara y descarga", text: "Verás el tamaño antes y después. Si no es más pequeño, te lo diremos y podrás quedarte con el original." },
      ],
      faq: [
        {
          question: "¿Cómo comprime Firmalo el PDF?",
          answer:
            "Convierte cada página en una imagen JPEG con la calidad que elijas y arma un PDF nuevo con ellas. Funciona muy bien con escaneos y fotos, que son los que más pesan.",
        },
        {
          question: "¿Se pierde el texto seleccionable?",
          answer:
            "Sí. Como las páginas pasan a ser imágenes, el texto deja de poder seleccionarse, copiarse o buscarse. Si necesitas esa función, comprime un PDF de escaneo o guarda también el original.",
        },
        {
          question: "¿Siempre queda más pequeño?",
          answer:
            "No. Un PDF que ya estaba optimizado o que tiene sobre todo texto puede pesar más al convertirlo en imágenes. En ese caso te lo avisamos y puedes descargar el archivo original.",
        },
        {
          question: "¿Mi archivo se sube a un servidor?",
          answer: "No. Todo se procesa en tu navegador; el PDF nunca sale de tu dispositivo.",
        },
        {
          question: "¿Qué calidad debo elegir?",
          answer:
            "Prueba primero «Media». Si el archivo sigue siendo demasiado grande, elige «Baja»; si el texto escaneado se ve borroso, elige «Alta». Como no hay subida, puedes probar varias veces.",
        },
        {
          question: "¿Es gratis? ¿Deja marca de agua?",
          answer: "Es gratis, sin registro y sin marca de agua. El límite es de 100 MB por archivo.",
        },
      ],
      why: [
        { title: "100% en tu navegador", text: "Tu PDF no se sube a ningún servidor." },
        { title: "Sin registro", text: "Sin cuenta, sin correo y sin tarjeta." },
        { title: "Sin marca de agua", text: "El PDF comprimido queda limpio." },
        { title: "Transparente", text: "Ves el tamaño antes y después, y te avisamos si no mejora." },
      ],
    },
    pt: {
      title: "Comprimir PDF online grátis, sem cadastro | Firmalo",
      metaDescription:
        "Reduza o tamanho de um PDF digitalizado ou com fotos, grátis e sem cadastro. Veja o tamanho antes e depois. Tudo no navegador, sem enviar o arquivo.",
      h1: "Comprimir PDF online, grátis e sem cadastro",
      subtitle:
        "Reduza o tamanho de PDFs digitalizados ou com fotos para enviá-los por e-mail ou anexá-los a um processo. Seu arquivo não sai do seu dispositivo.",
      steps: [
        { title: "Escolha seu PDF", text: "Arraste o arquivo ou toque em «Escolher arquivos»." },
        { title: "Escolha a qualidade", text: "Baixa para o menor arquivo, alta para manter mais nitidez." },
        { title: "Toque em «Comprimir PDF»", text: "Cada página é gerada de novo como imagem JPEG no seu navegador." },
        { title: "Compare e baixe", text: "Você verá o tamanho antes e depois. Se não ficar menor, avisaremos e você poderá ficar com o original." },
      ],
      faq: [
        {
          question: "Como o Firmalo comprime o PDF?",
          answer:
            "Ele converte cada página em uma imagem JPEG na qualidade que você escolher e monta um PDF novo com elas. Funciona muito bem com digitalizações e fotos, que são o que mais pesa.",
        },
        {
          question: "Perco o texto selecionável?",
          answer:
            "Sim. Como as páginas viram imagens, o texto deixa de poder ser selecionado, copiado ou pesquisado. Se você precisa disso, comprima um PDF digitalizado ou guarde também o original.",
        },
        {
          question: "Sempre fica menor?",
          answer:
            "Não. Um PDF que já estava otimizado ou que tem principalmente texto pode pesar mais ao virar imagens. Nesse caso avisamos e você pode baixar o arquivo original.",
        },
        {
          question: "Meu arquivo é enviado a um servidor?",
          answer: "Não. Tudo é processado no seu navegador; o PDF nunca sai do seu dispositivo.",
        },
        {
          question: "Qual qualidade devo escolher?",
          answer:
            "Teste primeiro «Média». Se o arquivo continuar grande demais, escolha «Baixa»; se o texto digitalizado ficar borrado, escolha «Alta». Como não há envio, você pode testar várias vezes.",
        },
        {
          question: "É grátis? Deixa marca d'água?",
          answer: "É grátis, sem cadastro e sem marca d'água. O limite é de 100 MB por arquivo.",
        },
      ],
      why: [
        { title: "100% no navegador", text: "Seu PDF não é enviado a nenhum servidor." },
        { title: "Sem cadastro", text: "Sem conta, sem e-mail e sem cartão." },
        { title: "Sem marca d'água", text: "O PDF comprimido fica limpo." },
        { title: "Transparente", text: "Você vê o tamanho antes e depois, e avisamos se não melhorar." },
      ],
    },
  },
};

/** Tool page content for `/{lang}/{slug}`, or null when the slug is not a tool page. */
export function getToolPageBySlug(lang: string, slug: string) {
  const tool = getToolBySlug(lang, slug);
  if (!tool || (lang !== "es" && lang !== "pt")) return null;
  const id = tool.id as ToolId;
  return { tool, id, content: CONTENT[id][lang as Locale] };
}

export function getAllToolPageParams(): { lang: string; slug: string }[] {
  return PAGE_TOOLS.flatMap((t) =>
    (["es", "pt"] as Locale[]).map((lang) => ({ lang, slug: t.slug![lang] })),
  );
}
