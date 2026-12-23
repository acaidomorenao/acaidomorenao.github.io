'use strict';
/* Açaí do Morenão — site de pedidos (estático, GitHub Pages)
   Os dados do cardápio vêm da planilha do Google; se a leitura falhar,
   o site usa os dados embutidos abaixo (cardápio oficial, preços do WhatsApp, dez/2026). */

var SHEET_ID = '18zxTAGQTpET4NCUfopcw-JvjXxyxuCuhXZgjHdBQfMw';
var DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/* Histórico de pedidos: cada pedido enviado é gravado num Google Form
   (as respostas viram o histórico de clientes). Endpoint anônimo. */
var HISTORICO_FORM = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLScnC9-2xPmNw2O-22EvIb6Dk8Oha3QHKNeZehRqvnwG62moLw/formResponse',
  entries: {
    // ATENÇÃO: são os IDs internos de cada campo (o 2º número de cada pergunta
    // no FB_PUBLIC_LOAD_DATA_ do viewform), não os IDs das perguntas.
    // Os IDs das perguntas (ex.: entry.2068569838) gravam respostas em branco.
    dataHora: 'entry.1855202316',
    nome: 'entry.1878003499',
    whatsapp: 'entry.242640558',
    itens: 'entry.1457050724',
    total: 'entry.1607928963',
    pagamento: 'entry.1649578172',
    trocoPara: 'entry.2033113545',
    entrega: 'entry.1266144591',
    endereco: 'entry.765211276',
    origem: 'entry.1112270347'
  }
};

var FALLBACK = {
  tamanhos: [
    { nome: '330 ml', preco: 15, frutas: 1, acomp: 3, primeira: 12 },
    { nome: '440 ml', preco: 20, frutas: 2, acomp: 4, primeira: 16 },
    { nome: '550 ml', preco: 24, frutas: 2, acomp: 4, primeira: 19.2 },
    { nome: 'Marmita 770 ml', preco: 35, frutas: 2, acomp: 5, primeira: 28 },
    { nome: 'Marmita 1 L', preco: 44, frutas: 3, acomp: 5, primeira: 35.2 }
  ],
  frutas: ['Abacaxi', 'Banana', 'Manga'],
  extraFruta: 2,
  extraAcomp: 2,
  acompanhamentos: ['Amendoim', 'Bala de Goma', 'Calda Chocolate', 'Calda Mel', 'Calda Morango', 'Chocoball', 'Coco Ralado', 'Coloreti', 'Gotas ao Leite', 'Granola Tradicional', 'Granulado', 'Leite Condensado', 'Leite em Pó', 'Ovomaltine Flocos', 'Paçoca', 'Sucrilhos'],
  adicionais: [
    { nome: 'Nutella', detalhe: '70g', preco: 8 },
    { nome: 'Creme de Chocolate C/Avelã', detalhe: '70g', preco: 6 },
    { nome: 'Creme Leitinho Protéico', detalhe: '12g Proteína', preco: 7 },
    { nome: 'Creme de Leitinho', detalhe: '70g', preco: 5 },
    { nome: 'Creme de Morango', detalhe: '70g', preco: 5 },
    { nome: 'Creme de Paçoca', detalhe: '70g', preco: 5 },
    { nome: 'Uva', detalhe: '', preco: 2 },
    { nome: 'Kiwi', detalhe: '', preco: 2 },
    { nome: 'Bis', detalhe: '1 un.', preco: 1.5 },
    { nome: 'Beijinho', detalhe: '2 un.', preco: 3 },
    { nome: 'Brigadeiro', detalhe: '2 un.', preco: 3 },
    { nome: 'Sonho de Valsa', detalhe: '1 un.', preco: 1.5 },
    { nome: 'Chantilly', detalhe: 'No Topo', preco: 2 }
  ],
  garrafinhas: [
    { sabor: 'Tradicional', desc: 'Leite em Pó e Leite Condensado', preco: 15 },
    { sabor: 'Mousse de Maracujá', desc: 'Mousse Caseiro de Maracujá', preco: 15 },
    { sabor: 'Mousse de Morango', desc: 'Mousse Caseiro de Morango', preco: 15 },
    { sabor: 'Duplo Mousse', desc: 'Mousse Caseiro de Maracujá e Morango', preco: 15 },
    { sabor: 'Napolitano', desc: 'Mousse Caseiro de Maracujá e Morango + Nutella', preco: 20 },
    { sabor: 'Ovomaltine', desc: 'Ovomaltine e Leite Condensado', preco: 15 },
    { sabor: 'Paçoca', desc: 'Paçoca + Leite Condensado', preco: 15 }
  ],
  especiais: [
    { nome: 'Chocolate c/Avelã e Creme Leitinho', desc: 'Creme Leitinho + Chocolate C/Avelã + Kiwi + Granola', precos: { '440 ml': 29, '550 ml': 34 } },
    { nome: 'Morenão Supremo', desc: 'Creme de Avelã + Bis + Brigadeiro + Gotas ao Leite + Uva Verde', precos: { '550 ml': 32 } },
    { nome: 'Tropical', desc: 'Kiwi + Banana + Manga + Granola + Coco Ralado + Calda Mel', precos: { '440 ml': 19, '550 ml': 22 } },
    { nome: 'Paçoca Tella', desc: 'Paçoca + Nutella + Banana + Leite Condensado + Amendoim', precos: { '440 ml': 25, '550 ml': 29 } },
    { nome: 'Chuccrunch', desc: 'Bis + Chocoball + Ovomaltine + Leite Condensado', precos: { '330 ml': 15, '440 ml': 20 } },
    { nome: 'Nutellovers', desc: 'Nutella + Leite em Pó', precos: { '440 ml': 26, '550 ml': 30 } }
  ],
  combos: [
    { nome: 'Trio', de: 45, por: 35, copos: ['330 ml', '330 ml', '330 ml'], desc: '3 copos de 330 ml' },
    { nome: 'Dupla Morenão', de: 48, por: 42, copos: ['550 ml', '550 ml'], desc: '2 copos de 550 ml' },
    { nome: 'Quarteto Morenão', de: 70, por: 58, copos: ['440 ml', '440 ml', '330 ml', '330 ml'], desc: '2 copos de 440 ml + 2 copos de 330 ml' }
  ],
  promocoes: [
    { dia: 'Segunda', produto: 'Copo 550 ml', preco: 21, obs: '' },
    { dia: 'Segunda', produto: 'Marmita 1 L', preco: 38.99, obs: '' },
    { dia: 'Terça', produto: 'Copo 440 ml', preco: 17, obs: '' },
    { dia: 'Terça', produto: 'Garrafinhas', preco: 13.49, obs: 'exceto Napolitano' },
    { dia: 'Quarta', produto: 'Copo 550 ml', preco: 21, obs: '' },
    { dia: 'Quarta', produto: 'Copo 440 ml', preco: 17, obs: '' },
    { dia: 'Quinta', produto: 'Copo 440 ml', preco: 17, obs: '' },
    { dia: 'Quinta', produto: 'Copo 330 ml', preco: 13.49, obs: '' },
    { dia: 'Sexta', produto: 'Copo 550 ml', preco: 21, obs: '' },
    { dia: 'Sexta', produto: 'Garrafinhas', preco: 13.49, obs: 'exceto Napolitano' },
    { dia: 'Sábado', produto: 'Marmita 1 L', preco: 38.99, obs: '' },
    { dia: 'Sábado', produto: 'Marmita 770 ml', preco: 30.99, obs: '' }
  ],
  config: { whatsapp: '5567991432309', acrescimoMarmita: 2, descontoPrimeira: 0.2, nutellaGarrafinha: 5, pixChave: '66.840.972/0001-00', pixRazaoSocial: 'Marco Antônio Silva de Freitas', lojaFechada: false, lojaFechadaMensagem: '', entregaGratisKm: 2.8 }
};

/* Colher: a caixinha já vem marcada. Esquecer a colher estraga o pedido de
   quem pediu copo/marmita/especial/combo; mandar uma a mais custa centavos.
   Quem vai comer em casa desmarca. Para inverter o padrão, troque para false. */
var COLHER_MARCADA_POR_PADRAO = true;

/* ---------- utilidades ---------- */
function brl(v) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
function num(v, padrao) {
  if (typeof v === 'number') return isNaN(v) ? padrao : v;
  /* aceita decimal brasileiro ("0,2" -> 0.2; "1.234,56" -> 1234.56) */
  var s = String(v == null ? '' : v).trim();
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  var n = parseFloat(s);
  return isNaN(n) ? padrao : n;
}
function diaDaSemana(data) { return DIAS[data.getDay()]; }
function ehMarmita(nome) { return nome.indexOf('Marmita') === 0; }
function tamanhoPorNome(data, nome) {
  if (!nome) return null;
  for (var i = 0; i < data.tamanhos.length; i++) {
    if (data.tamanhos[i].nome === nome) return data.tamanhos[i];
  }
  /* tolerante: compara pelo número quando o nome exato não existe
     (ex.: "330" encontra "330 ml"; "770" encontra "Marmita 770 ml") */
  var num = String(nome).replace(/[^0-9]/g, '');
  if (!num) return null;
  var ehMarmita = /marmita/i.test(String(nome));
  for (var j = 0; j < data.tamanhos.length; j++) {
    var tn = data.tamanhos[j].nome;
    if (tn.replace(/[^0-9]/g, '') === num && /marmita/i.test(tn) === ehMarmita) return data.tamanhos[j];
  }
  for (var k = 0; k < data.tamanhos.length; k++) {
    if (data.tamanhos[k].nome.replace(/[^0-9]/g, '') === num) return data.tamanhos[k];
  }
  return null;
}
/* Normaliza um tamanho vindo da planilha para o nome canônico do cardápio:
   "330" -> "330 ml", "330ml" -> "330 ml", "Marmita 770 ml" fica igual. */
function normalizarTamanhoTexto(s) {
  var t = String(s || '').trim();
  if (!t) return t;
  if (/marmita/i.test(t)) return t;
  var m = t.match(/^(\d+)\s*(ml|l)?$/i);
  if (m) return m[1] + ' ml';
  return t;
}
function adicionalPorNome(data, nome) {
  for (var i = 0; i < data.adicionais.length; i++) {
    if (data.adicionais[i].nome === nome) return data.adicionais[i];
  }
  return null;
}

/* Aceita "sim" (e variações) como verdadeiro nas colunas/chaves da planilha:
   sim, s, true, 1, x, pausado, fechada, fechado. Qualquer outra coisa
   (vazio, "não", "nao") é falso. */
function valorSim(v) {
  if (v === true) return true;
  var s = String(v == null ? '' : v).trim().toLowerCase();
  return ['sim', 's', 'true', '1', 'x', 'pausado', 'fechada', 'fechado'].indexOf(s) >= 0;
}
function valorPausado(v) { return valorSim(v); }

/* Precisa de colher quem pede algo que se come de colher: copo do montador
   (inclui marmita, que é um tamanho do montador), copo especial e combo.
   Só garrafinha = não precisa (bebe no gargalo), então nem pergunta. */
function carrinhoPrecisaColher(carrinho) {
  return (carrinho || []).some(function (item) {
    return item.tipo === 'copo' || item.tipo === 'combo' || item.tipo === 'especial';
  });
}

/* O desconto de 20% é da PRIMEIRA compra pelo WhatsApp (quem migra do
   iFood tem direito; quem já comprou pelo WhatsApp/site, não). O site
   reconhece quem já comprou pelo site NESTE aparelho pelo histórico salvo
   no navegador: a marca explícita gravada ao enviar um pedido, ou o
   WhatsApp salvo (só é gravado quando um pedido é enviado). Nesse caso a
   caixinha dos 20% nem aparece. Trocar de aparelho ou limpar o navegador
   apaga o histórico — limite conhecido, aceito. */
var CHAVE_JA_COMPROU = 'acaidomorenao-ja-comprou';
function jaComprouPeloSite(storage) {
  try {
    if (!storage || typeof storage.getItem !== 'function') return false;
    if (valorSim(storage.getItem(CHAVE_JA_COMPROU))) return true;
    var whats = storage.getItem('acaidomorenao-whatsapp');
    return !!(whats && String(whats).replace(/\D/g, '').length >= 10);
  } catch (e) { return false; }
}

/* Loja fechada fora do previsto: chave loja_fechada da aba Config.
   Sem a chave na planilha, lojaFechada fica false e o site funciona igual. */
function lojaEstaFechada(data) {
  return !!(data && data.config && data.config.lojaFechada);
}
function mensagemLojaFechada(data) {
  var m = data && data.config && data.config.lojaFechadaMensagem;
  m = m ? String(m).trim() : '';
  return m || 'Hoje a loja está fechada fora do previsto. Voltamos em breve! Obrigado pela compreensão.';
}

/* ---------- distância de entrega ---------- */
/* Entrega própria grátis até o limite (padrão 2,8 km em linha reta;
   editável na aba Config da planilha, chave entrega_gratis_km). Acima do
   limite o pedido NÃO trava: o site avisa que a taxa será informada na
   conversa e a observação vai junto na mensagem. Se o endereço não for
   localizado, idem — nunca bloquear a venda por causa da verificação. */
var LOJA_COORDS = { lat: -20.4881123, lon: -54.6156095 }; /* Rua Américo Carlos da Costa, 936 */
var ENTREGA_GRATIS_KM_PADRAO = 2.8;
function limiteEntregaGratisKm(data) {
  var v = data && data.config ? num(data.config.entregaGratisKm, ENTREGA_GRATIS_KM_PADRAO) : ENTREGA_GRATIS_KM_PADRAO;
  return (v > 0 && v <= 50) ? v : ENTREGA_GRATIS_KM_PADRAO;
}
function formatarKm(v) {
  return (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
}
function distanciaKm(lat1, lon1, lat2, lon2) {
  var rad = Math.PI / 180;
  var dLat = (lat2 - lat1) * rad;
  var dLon = (lon2 - lon1) * rad;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
/* resultado: {lat, lon} localizado, ou null (não localizado/serviço fora).
   Devolve {status: 'gratis'|'taxa'|'nao-confirmado', distanciaKm, limiteKm,
   textoAviso (tela), textoMensagem (WhatsApp)}. */
function avaliarEntrega(data, resultado) {
  var limite = limiteEntregaGratisKm(data);
  if (!resultado || typeof resultado.lat !== 'number' || typeof resultado.lon !== 'number' ||
      isNaN(resultado.lat) || isNaN(resultado.lon)) {
    return {
      status: 'nao-confirmado', distanciaKm: null, limiteKm: limite,
      textoAviso: 'Não conseguimos confirmar a distância. A taxa de entrega será informada na conversa do WhatsApp.',
      textoMensagem: '🛵 Entrega: distância não confirmada pelo site — taxa a confirmar na conversa'
    };
  }
  var dist = distanciaKm(LOJA_COORDS.lat, LOJA_COORDS.lon, resultado.lat, resultado.lon);
  if (dist <= limite) {
    return {
      status: 'gratis', distanciaKm: dist, limiteKm: limite,
      textoAviso: 'Entrega grátis 🛵 (seu endereço fica a ~' + formatarKm(dist) + ' km da loja)',
      textoMensagem: '🛵 Entrega grátis (endereço a ~' + formatarKm(dist) + ' km da loja)'
    };
  }
  return {
    status: 'taxa', distanciaKm: dist, limiteKm: limite,
    textoAviso: 'Seu endereço fica a mais de ' + formatarKm(limite) + ' km da loja. A taxa de entrega será informada na conversa do WhatsApp.',
    textoMensagem: '🛵 Entrega: endereço a ~' + formatarKm(dist) + ' km da loja — taxa a confirmar na conversa'
  };
}
/* Geocodifica com o Nominatim (OpenStreetMap, gratuito). Uma consulta por
   endereço (quem chama faz debounce/cache). Busca restrita ao Brasil e
   ancorada em Campo Grande/MS; resultado muito longe da loja (>50 km) é
   tratado como não localizado — provavelmente é rua homônima de outra
   cidade. Qualquer falha devolve null; nunca lança. */
function geocodificarEndereco(endereco, fetchFn) {
  var f = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);
  var texto = String(endereco || '').trim();
  if (!f || texto.length < 5) return Promise.resolve(null);
  var q = /campo grande/i.test(texto) ? texto : texto + ', Campo Grande, MS, Brasil';
  var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=br' +
    '&accept-language=pt-BR&q=' + encodeURIComponent(q);
  return f(url, { headers: { 'Accept': 'application/json' } }).then(function (resp) {
    if (!resp || !resp.ok) return null;
    return resp.json();
  }).then(function (lista) {
    if (!lista || !lista.length) return null;
    var lat = parseFloat(lista[0].lat);
    var lon = parseFloat(lista[0].lon);
    if (isNaN(lat) || isNaN(lon)) return null;
    if (distanciaKm(LOJA_COORDS.lat, LOJA_COORDS.lon, lat, lon) > 50) return null;
    return { lat: lat, lon: lon };
  }).catch(function () { return null; });
}

/* ---------- promoções ---------- */
function promosDoDia(data, dataRef) {
  var dia = diaDaSemana(dataRef);
  return data.promocoes.filter(function (p) { return p.dia === dia && promoDisponivel(data, p); });
}
/* Promoção de item pausado some junto com o item: não anuncia preço de
   produto indisponível. "Garrafinhas" só some se não sobrar nenhuma
   garrafinha além da Napolitano (que já é fora da promo). Produto que o
   site não reconhece continua aparecendo, para não esconder promo nova. */
function promoDisponivel(data, p) {
  if (p.produto === 'Garrafinhas') {
    return data.garrafinhas.some(function (g) { return g.sabor !== 'Napolitano'; });
  }
  if (/^(Copo|Marmita) /.test(p.produto)) {
    return !!tamanhoPorNome(data, tamanhoDaPromo(p.produto));
  }
  return true;
}
function promoDoProduto(data, produto, dataRef) {
  var lista = promosDoDia(data, dataRef);
  for (var i = 0; i < lista.length; i++) {
    if (lista[i].produto === produto) return lista[i];
  }
  return null;
}
/* "Copo 550 ml" -> tamanho "550 ml"; "Marmita 1 L" -> "Marmita 1 L" */
function tamanhoDaPromo(produto) {
  return produto.replace(/^Copo /, '');
}
function promoCopo(data, tamanhoNome, dataRef) {
  var lista = promosDoDia(data, dataRef);
  for (var i = 0; i < lista.length; i++) {
    if (tamanhoDaPromo(lista[i].produto) === tamanhoNome) return lista[i];
  }
  return null;
}
function promoGarrafinha(data, dataRef) {
  return promoDoProduto(data, 'Garrafinhas', dataRef);
}

/* ---------- preços ---------- */
/* copo: {tamanho, frutas[], acomp[], adicionais:[{nome,qtd}] } */
function precoCopo(data, copo, primeiraCompra, dataRef) {
  var t = tamanhoPorNome(data, copo.tamanho);
  if (!t) return 0;
  var base = t.preco;
  var promo = promoCopo(data, copo.tamanho, dataRef);
  if (promo) base = promo.preco;
  if (primeiraCompra) base = Math.min(base, t.primeira);
  var extras = Math.max(0, copo.frutas.length - t.frutas) * data.extraFruta
    + Math.max(0, copo.acomp.length - t.acomp) * data.extraAcomp;
  var adics = 0;
  copo.adicionais.forEach(function (a) {
    var ad = adicionalPorNome(data, a.nome);
    if (!ad) return;
    var p = ad.preco + (ehMarmita(copo.tamanho) ? data.config.acrescimoMarmita : 0);
    adics += p * a.qtd;
  });
  return Math.round((base + extras + adics) * 100) / 100;
}
/* garrafinha: {sabor, nutella} */
function precoGarrafinha(data, g, dataRef) {
  var item = null;
  for (var i = 0; i < data.garrafinhas.length; i++) {
    if (data.garrafinhas[i].sabor === g.sabor) item = data.garrafinhas[i];
  }
  if (!item) return 0;
  var base = item.preco;
  var promo = promoGarrafinha(data, dataRef);
  if (promo && g.sabor !== 'Napolitano') base = promo.preco;
  if (g.nutella) base += data.config.nutellaGarrafinha;
  return Math.round(base * 100) / 100;
}
/* especial: {nome, tamanho, gratis} */
function precoEspecial(data, esp) {
  for (var i = 0; i < data.especiais.length; i++) {
    if (data.especiais[i].nome === esp.nome) {
      return data.especiais[i].precos[esp.tamanho] || 0;
    }
  }
  return 0;
}
/* combo: {nome, copos:[{tamanho, frutas[], acomp[], adicionais:[{nome,qtd}]}]} */
/* Extras pagos de um copo de combo: frutas/acompanhamentos além da cota
   (R$ 2,00 cada) + adicionais. Sem acréscimo de marmita, como em precoCombo. */
function extrasCopoCombo(data, copo) {
  var t = tamanhoPorNome(data, copo.tamanho);
  if (!t) return 0;
  var total = Math.max(0, copo.frutas.length - t.frutas) * data.extraFruta
    + Math.max(0, copo.acomp.length - t.acomp) * data.extraAcomp;
  copo.adicionais.forEach(function (a) {
    var ad = adicionalPorNome(data, a.nome);
    if (!ad) return;
    total += ad.preco * a.qtd;
  });
  return Math.round(total * 100) / 100;
}
/* Preço de um copo dentro do combo: a parte proporcional do preço do combo
   + os extras pagos daquele copo. Os centavos que sobram na divisão vão para
   os primeiros copos, para a soma dos copos fechar exata com o total. */
function precoCopoCombo(data, combo, copo, indice) {
  var base = null;
  for (var i = 0; i < data.combos.length; i++) {
    if (data.combos[i].nome === combo.nome) base = data.combos[i];
  }
  if (!base) return extrasCopoCombo(data, copo);
  var n = combo.copos.length;
  var totalCentavos = Math.round(base.por * 100);
  var parte = Math.floor(totalCentavos / n);
  var resto = totalCentavos - parte * n;
  var parteCentavos = parte + (indice < resto ? 1 : 0);
  return Math.round(parteCentavos + Math.round(extrasCopoCombo(data, copo) * 100)) / 100;
}
function precoCombo(data, combo, dataRef) {
  var base = null;
  for (var i = 0; i < data.combos.length; i++) {
    if (data.combos[i].nome === combo.nome) base = data.combos[i];
  }
  if (!base) return 0;
  var total = base.por;
  combo.copos.forEach(function (copo) {
    total += extrasCopoCombo(data, copo);
  });
  return Math.round(total * 100) / 100;
}
function precoItem(data, item, ctx) {
  if (item.tipo === 'copo') return precoCopo(data, item, ctx.primeiraCompra, ctx.dataRef);
  if (item.tipo === 'garrafinha') return precoGarrafinha(data, item, ctx.dataRef);
  if (item.tipo === 'especial') return precoEspecial(data, item);
  if (item.tipo === 'combo') return precoCombo(data, item, ctx.dataRef);
  return 0;
}
function totalCarrinho(data, carrinho, ctx) {
  var total = 0;
  carrinho.forEach(function (item) { total += precoItem(data, item, ctx); });
  return Math.round(total * 100) / 100;
}

/* ---------- sugestão de adicional pago no carrinho ----------
   Uma única sugestão por pedido, sorteada entre TODOS os adicionais pagos
   ativos da planilha (não só Nutella), para a loja descobrir o que o
   cliente aceita quando alguém oferece. Só entram copos do montador e
   copos de combo — são os que têm estrutura/preço de adicional. Especial
   e garrafinha ficam de fora. Não sugere para copo que já tem adicional
   pago; se todos já têm, não aparece nada. Quem aceita ganha
   origem:'sugestao' no adicional, visível no carrinho, na mensagem do
   WhatsApp e no histórico — é assim que se mede a conversão. */
function coposDoCarrinho(carrinho) {
  var copos = [];
  (carrinho || []).forEach(function (item, itemIdx) {
    if (item.tipo === 'copo') {
      copos.push({ numero: copos.length + 1, itemIdx: itemIdx, copoIdx: null, copo: item, combo: false });
    } else if (item.tipo === 'combo') {
      item.copos.forEach(function (copo, copoIdx) {
        copos.push({ numero: copos.length + 1, itemIdx: itemIdx, copoIdx: copoIdx, copo: copo, combo: true });
      });
    }
  });
  return copos;
}
function copoTemAdicionalPago(copo) {
  return (copo.adicionais || []).some(function (a) { return a.qtd > 0; });
}
function copoTemAdicional(copo, nome) {
  return (copo.adicionais || []).some(function (a) { return a.nome === nome && a.qtd > 0; });
}
/* Copos que podem receber a sugestão: sem nenhum adicional pago ainda. */
function coposSemAdicionalPago(carrinho) {
  return coposDoCarrinho(carrinho).filter(function (c) { return !copoTemAdicionalPago(c.copo); });
}
function candidatosSugestao(data, carrinho) {
  var alvos = coposSemAdicionalPago(carrinho);
  if (!alvos.length) return [];
  return data.adicionais.filter(function (ad) {
    return ad.preco > 0 && alvos.some(function (c) { return !copoTemAdicional(c.copo, ad.nome); });
  });
}
function escolherSugestao(data, carrinho, aleatorio) {
  var candidatos = candidatosSugestao(data, carrinho);
  if (!candidatos.length) return null;
  var r = typeof aleatorio === 'function' ? aleatorio() : Math.random();
  var i = Math.min(candidatos.length - 1, Math.max(0, Math.floor(r * candidatos.length)));
  return candidatos[i];
}
/* Preço da sugestão naquele copo: marmita avulsa soma o acréscimo de
   marmita, como qualquer adicional; copo de combo não soma. */
function precoSugestaoNoCopo(data, adicional, alvo) {
  var p = adicional.preco;
  if (!alvo.combo && ehMarmita(alvo.copo.tamanho)) p += data.config.acrescimoMarmita;
  return Math.round(p * 100) / 100;
}
function aplicarSugestao(carrinho, nomeAdicional, numerosCopos) {
  var aplicados = [];
  coposDoCarrinho(carrinho).forEach(function (alvo) {
    if (numerosCopos.indexOf(alvo.numero) < 0) return;
    if (copoTemAdicionalPago(alvo.copo) || copoTemAdicional(alvo.copo, nomeAdicional)) return;
    alvo.copo.adicionais.push({ nome: nomeAdicional, qtd: 1, origem: 'sugestao' });
    aplicados.push(alvo.numero);
  });
  return aplicados;
}

/* ---------- descrição dos itens (carrinho e mensagem) ---------- */
function linhasAdicionais(data, adicionais, tamanhoNome) {
  var linhas = [];
  adicionais.forEach(function (a) {
    var ad = adicionalPorNome(data, a.nome);
    if (!ad || a.qtd <= 0) return;
    var p = ad.preco + (ehMarmita(tamanhoNome) ? data.config.acrescimoMarmita : 0);
    linhas.push('Adic: ' + a.nome + ' x' + a.qtd + (a.origem === 'sugestao' ? ' (via sugestão)' : '') + ' — ' + brl(p * a.qtd));
  });
  return linhas;
}
function descricaoItem(data, item) {
  var linhas = [];
  if (item.tipo === 'copo') {
    linhas.push('Copo ' + item.tamanho);
    if (item.frutas.length) linhas.push('Frutas: ' + item.frutas.join(', '));
    if (item.acomp.length) linhas.push('Acomp: ' + item.acomp.join(', '));
    linhas = linhas.concat(linhasAdicionais(data, item.adicionais, item.tamanho));
  } else if (item.tipo === 'garrafinha') {
    linhas.push('Garrafinha ' + item.sabor + ' 300 ml' + (item.nutella ? ' + Nutella' : ''));
  } else if (item.tipo === 'especial') {
    linhas.push(item.nome + ' ' + item.tamanho);
    if (item.gratis) linhas.push('Item grátis: ' + item.gratis);
  } else if (item.tipo === 'combo') {
    linhas.push('Combo ' + item.nome);
    item.copos.forEach(function (copo, i) {
      var partes = ['Copo ' + (i + 1) + ' (' + copo.tamanho + ')'];
      if (copo.frutas.length) partes.push('frutas: ' + copo.frutas.join(', '));
      if (copo.acomp.length) partes.push('acomp: ' + copo.acomp.join(', '));
      linhas.push(partes.join(' — '));
      linhas = linhas.concat(linhasAdicionais(data, copo.adicionais, copo.tamanho));
      /* O total do copo fica DEPOIS dos adicionais, para não parecer que
         o adicional é somado por fora: o valor já inclui tudo do copo. */
      linhas.push('Total Copo ' + (i + 1) + ': ' + brl(precoCopoCombo(data, item, copo, i)));
    });
  }
  return linhas;
}

/* ---------- mensagem do WhatsApp ---------- */
/* "Adicionais: Nutella - R$ 8,00, Creme de Morango - R$ 5,00".
   semAcrescimo=true para os copos de combo (o preço do combo não soma o
   acréscimo de marmita; copos avulsos somam, como em precoCopo). */
function textoAdicionais(data, adicionais, tamanhoNome, semAcrescimo) {
  var partes = [];
  adicionais.forEach(function (a) {
    var ad = adicionalPorNome(data, a.nome);
    if (!ad || a.qtd <= 0) return;
    var p = ad.preco + ((!semAcrescimo && ehMarmita(tamanhoNome)) ? data.config.acrescimoMarmita : 0);
    partes.push(a.nome + (a.qtd > 1 ? ' x' + a.qtd : '') + (a.origem === 'sugestao' ? ' (via sugestão)' : '') + ' - ' + brl(p * a.qtd));
  });
  return partes.join(', ');
}
function montarMensagem(data, carrinho, checkout, ctx) {
  var linhas = ['Olá! Gostaria de fazer um pedido no Açaí do Morenão 💜',
    '👤 Nome: ' + checkout.nome];
  if (checkout.whatsapp) linhas.push('📱 WhatsApp: ' + checkout.whatsapp);
  carrinho.forEach(function (item, i) {
    var n = i + 1;
    /* Cada item é um pedido, numerado e em negrito para bater o olho. */
    linhas.push('');
    linhas.push('*Pedido ' + n + '*');
    if (item.tipo === 'copo') {
      linhas.push('🥤 Copo: ' + item.tamanho + ' — ' + brl(precoItem(data, item, ctx)));
      if (item.frutas.length) linhas.push('🍌 Frutas: ' + item.frutas.join(', '));
      if (item.acomp.length) linhas.push('🥣 Acompanhamentos: ' + item.acomp.join(', '));
      var ad = textoAdicionais(data, item.adicionais, item.tamanho, false);
      if (ad) linhas.push('✨ Adicionais: ' + ad);
    } else if (item.tipo === 'garrafinha') {
      linhas.push('🧋 Garrafinha: ' + item.sabor + ' 300 ml' + (item.nutella ? ' + Nutella' : '') + ' — ' + brl(precoItem(data, item, ctx)));
      if (item.nutella) linhas.push('✨ Nutella - ' + brl(data.config.nutellaGarrafinha));
    } else if (item.tipo === 'especial') {
      linhas.push('🥤 Especial: ' + item.nome + ' ' + item.tamanho + ' — ' + brl(precoItem(data, item, ctx)));
      if (item.gratis) linhas.push('🎁 Item grátis: ' + item.gratis);
    } else if (item.tipo === 'combo') {
      linhas.push('🎁 Combo: ' + item.nome + ' — ' + brl(precoCombo(data, item, ctx.dataRef)));
      item.copos.forEach(function (copo, j) {
        linhas.push('🥤 Copo ' + (j + 1) + ': ' + copo.tamanho);
        if (copo.frutas.length) linhas.push('🍌 Frutas: ' + copo.frutas.join(', '));
        if (copo.acomp.length) linhas.push('🥣 Acompanhamentos: ' + copo.acomp.join(', '));
        var adc = textoAdicionais(data, copo.adicionais, copo.tamanho, true);
        if (adc) linhas.push('✨ Adicionais: ' + adc);
        /* Total do copo depois dos adicionais, pelo mesmo motivo do carrinho:
           o valor já inclui tudo do copo. */
        linhas.push('Total Copo ' + (j + 1) + ': ' + brl(precoCopoCombo(data, item, copo, j)));
      });
    }
  });
  if (carrinhoPrecisaColher(carrinho)) {
    linhas.push('🥄 Colher: ' + (checkout.colher === false ? 'não' : 'sim'));
  }
  linhas.push('🛵 Retirada/entrega: ' + (checkout.entrega === 'Tele-entrega' ? 'Tele-entrega' : 'Retirada no balcão'));
  if (checkout.entrega === 'Tele-entrega') {
    if (checkout.mesmoEndereco) linhas.push('📍 Endereço: mesmo endereço de sempre');
    else if (checkout.endereco) linhas.push('📍 Endereço: ' + checkout.endereco);
    /* resultado da verificação de distância (grátis / taxa a confirmar /
       não confirmado); sem verificação, nenhuma linha extra */
    if (checkout.entregaInfo && checkout.entregaInfo.textoMensagem) {
      linhas.push(checkout.entregaInfo.textoMensagem);
    }
  }
  linhas.push('💰 Total: ' + brl(totalCarrinho(data, carrinho, ctx)));
  if (ctx.primeiraCompra) linhas.push('(Primeira compra pelo WhatsApp — 20% OFF aplicado nos copos Monte seu Açaí)');
  linhas.push('💳 Forma de pagamento: ' + checkout.pagamento);
  if (checkout.pagamento === 'Pix') {
    linhas.push('📱 Pix (CNPJ): ' + data.config.pixChave);
    linhas.push('🏢 Razão social: ' + data.config.pixRazaoSocial);
    linhas.push('📎 Após o pagamento, enviar o comprovante pelo WhatsApp.');
  }
  if (checkout.pagamento === 'Dinheiro') {
    if (checkout.trocoPara) linhas.push('💵 Troco para: ' + brl(checkout.trocoPara));
    else linhas.push('💵 Troco: não precisa');
  }
  linhas.push('Pedido montado pelo site do Açaí do Morenão.');
  return linhas.join('\n');
}

/* ---------- histórico de pedidos ---------- */
function resumoItens(data, carrinho) {
  return carrinho.map(function (item) {
    return descricaoItem(data, item).join('; ');
  }).join(' | ');
}
function formatarDataHora(d) {
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
/* Grava o pedido no histórico (Google Form). Não bloqueia o envio no
   WhatsApp: se a gravação falhar, o pedido segue normal. */
function registrarPedido(data, carrinho, checkout, ctx) {
  try {
    var params = new URLSearchParams();
    var e = HISTORICO_FORM.entries;
    params.append(e.dataHora, formatarDataHora(new Date()));
    params.append(e.nome, checkout.nome);
    params.append(e.whatsapp, checkout.whatsapp);
    params.append(e.itens, resumoItens(data, carrinho));
    params.append(e.total, totalCarrinho(data, carrinho, ctx).toFixed(2).replace('.', ','));
    params.append(e.pagamento, checkout.pagamento);
    params.append(e.trocoPara, checkout.trocoPara ? String(checkout.trocoPara).replace('.', ',') : '');
    params.append(e.entrega, checkout.entrega === 'Tele-entrega' ? 'Tele-entrega' : 'Retirada no balcão');
    params.append(e.endereco, checkout.entrega === 'Tele-entrega' ? (checkout.mesmoEndereco ? 'mesmo endereço de sempre' : checkout.endereco) : '');
    params.append(e.origem, 'site');
    fetch(HISTORICO_FORM.url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: params.toString() }).catch(function () {});
  } catch (err) { /* histórico é secundário; o pedido segue no WhatsApp */ }
}

/* ---------- leitura da planilha (gviz JSON) ---------- */
function gvizUrl(tab) {
  return 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:json&sheet=' + encodeURIComponent(tab) + '&headers=1';
}
function parseGviz(texto) {
  var inicio = texto.indexOf('{');
  var fim = texto.lastIndexOf('}');
  if (inicio < 0 || fim < 0) throw new Error('resposta gviz inválida');
  var json = JSON.parse(texto.slice(inicio, fim + 1));
  var tabela = json.table;
  var rotulos = tabela.cols.map(function (c) { return c.label || ''; });
  var linhas = (tabela.rows || []).map(function (r) {
    return (r.c || []).map(function (cel) { return cel ? cel.v : null; });
  });
  return { rotulos: rotulos, linhas: linhas };
}
function fetchTab(tab) {
  return fetch(gvizUrl(tab)).then(function (resp) {
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    return resp.text();
  }).then(parseGviz);
}
function indice(rotulos, nome) {
  for (var i = 0; i < rotulos.length; i++) {
    if (rotulos[i].toLowerCase().indexOf(nome.toLowerCase()) === 0) return i;
  }
  return -1;
}
/* Converte as abas lidas para o mesmo formato do FALLBACK. Devolve null se a aba veio vazia. */
function converterAba(tab, dados) {
  var linhas = dados.linhas.filter(function (l) { return l[0] !== null && l[0] !== ''; });
  if (!linhas.length) return null;
  var r = dados.rotulos;
  /* Coluna "Pausado" (última coluna da aba): "sim" tira o item do cardápio.
     Se a coluna ainda não existe na planilha, indice devolve -1 e nenhuma
     linha é filtrada — o site continua igual ao de hoje. */
  var idxPausado = indice(r, 'Pausado');
  function ativa(l) { return idxPausado < 0 || !valorPausado(l[idxPausado]); }
  if (tab === 'Tamanhos') {
    return linhas.filter(ativa).map(function (l) {
      return {
        nome: String(l[0]),
        preco: num(l[indice(r, 'Preço (R$)')], 0),
        frutas: num(l[indice(r, 'Frutas')], 0),
        acomp: num(l[indice(r, 'Acompanhamentos')], 0),
        primeira: num(l[indice(r, 'Preço 1ª compra')], 0)
      };
    });
  }
  if (tab === 'Frutas') {
    /* o preço do extra mora na 1ª linha; lê antes de filtrar os pausados */
    return { nomes: linhas.filter(ativa).map(function (l) { return String(l[0]); }), extra: num(linhas[0][1], 2) };
  }
  if (tab === 'Acompanhamentos') {
    return { nomes: linhas.filter(ativa).map(function (l) { return String(l[0]); }), extra: num(linhas[0][1], 2) };
  }
  if (tab === 'Adicionais') {
    return linhas.filter(ativa).map(function (l) {
      return { nome: String(l[0]), detalhe: l[1] ? String(l[1]) : '', preco: num(l[2], 0) };
    });
  }
  if (tab === 'Garrafinhas') {
    return linhas.filter(ativa).map(function (l) {
      return { sabor: String(l[0]), desc: l[1] ? String(l[1]) : '', preco: num(l[2], 0) };
    });
  }
  if (tab === 'Especiais') {
    return linhas.filter(ativa).map(function (l) {
      var precos = {};
      var p330 = l[indice(r, 'Preço 330')];
      var p440 = l[indice(r, 'Preço 440')];
      var p550 = l[indice(r, 'Preço 550')];
      if (p330 !== null && p330 !== '') precos['330 ml'] = num(p330, 0);
      if (p440 !== null && p440 !== '') precos['440 ml'] = num(p440, 0);
      if (p550 !== null && p550 !== '') precos['550 ml'] = num(p550, 0);
      return { nome: String(l[0]), desc: l[1] ? String(l[1]) : '', precos: precos };
    });
  }
  if (tab === 'Combos') {
    return linhas.filter(ativa).map(function (l) {
      return {
        nome: String(l[0]),
        de: num(l[indice(r, 'De')], 0),
        por: num(l[indice(r, 'Por')], 0),
        copos: String(l[indice(r, 'Tamanhos')] || '').split(';').map(function (s) { return normalizarTamanhoTexto(s.trim()); }).filter(Boolean),
        desc: l[indice(r, 'Descrição')] ? String(l[indice(r, 'Descrição')]) : ''
      };
    });
  }
  if (tab === 'Promocoes') {
    return linhas.filter(ativa).map(function (l) {
      return {
        dia: String(l[0]),
        produto: String(l[1]),
        preco: num(l[2], 0),
        obs: l[3] ? String(l[3]) : ''
      };
    });
  }
  if (tab === 'Config') {
    var cfg = {};
    linhas.forEach(function (l) { cfg[String(l[0])] = l[1]; });
    return cfg;
  }
  return null;
}
function aplicarPlanilha(dados, resultados) {
  var tabs = ['Tamanhos', 'Frutas', 'Acompanhamentos', 'Adicionais', 'Garrafinhas', 'Especiais', 'Combos', 'Promocoes', 'Config'];
  var ok = 0;
  tabs.forEach(function (tab, i) {
    var res = resultados[i];
    if (res.status !== 'fulfilled') return;
    try {
      var conv = converterAba(tab, res.value);
      if (!conv) return;
      if (tab === 'Tamanhos') dados.tamanhos = conv;
      if (tab === 'Frutas') { dados.frutas = conv.nomes; dados.extraFruta = conv.extra; }
      if (tab === 'Acompanhamentos') { dados.acompanhamentos = conv.nomes; dados.extraAcomp = conv.extra; }
      if (tab === 'Adicionais') dados.adicionais = conv;
      if (tab === 'Garrafinhas') dados.garrafinhas = conv;
      if (tab === 'Especiais') {
        /* tamanho pausado sai das opções do especial; especial sem nenhum
           tamanho ativo some inteiro */
        dados.especiais = conv.map(function (esp) {
          var precos = {};
          Object.keys(esp.precos).forEach(function (tam) {
            if (tamanhoPorNome(dados, tam)) precos[tam] = esp.precos[tam];
          });
          return { nome: esp.nome, desc: esp.desc, precos: precos };
        }).filter(function (esp) { return Object.keys(esp.precos).length > 0; });
      }
      if (tab === 'Combos') {
        /* combo que usa um tamanho pausado some inteiro (não dá para montar) */
        dados.combos = conv.filter(function (combo) {
          return combo.copos.length > 0 && combo.copos.every(function (tam) {
            return !!tamanhoPorNome(dados, tam);
          });
        });
      }
      if (tab === 'Promocoes') dados.promocoes = conv;
      if (tab === 'Config') {
        if (conv.whatsapp) dados.config.whatsapp = String(conv.whatsapp);
        if (conv.acrescimo_adicional_marmita !== undefined) dados.config.acrescimoMarmita = num(conv.acrescimo_adicional_marmita, 2);
        if (conv.desconto_primeira_compra !== undefined) dados.config.descontoPrimeira = num(conv.desconto_primeira_compra, 0.2);
        if (conv.nutella_garrafinha !== undefined) dados.config.nutellaGarrafinha = num(conv.nutella_garrafinha, 5);
        if (conv.pix_chave) dados.config.pixChave = String(conv.pix_chave);
        if (conv.pix_razao_social) dados.config.pixRazaoSocial = String(conv.pix_razao_social);
        if (conv.loja_fechada !== undefined) dados.config.lojaFechada = valorSim(conv.loja_fechada);
        if (conv.loja_fechada_mensagem !== undefined) dados.config.lojaFechadaMensagem = conv.loja_fechada_mensagem ? String(conv.loja_fechada_mensagem) : '';
        if (conv.entrega_gratis_km !== undefined) dados.config.entregaGratisKm = num(conv.entrega_gratis_km, ENTREGA_GRATIS_KM_PADRAO);
      }
      ok++;
    } catch (e) { /* mantém o fallback desta aba */ }
  });
  return ok;
}
function carregarPlanilha() {
  if (typeof fetch === 'undefined') return Promise.resolve(0);
  var tabs = ['Tamanhos', 'Frutas', 'Acompanhamentos', 'Adicionais', 'Garrafinhas', 'Especiais', 'Combos', 'Promocoes', 'Config'];
  return Promise.allSettled(tabs.map(fetchTab)).then(function (resultados) {
    return aplicarPlanilha(DATA, resultados);
  });
}

/* ---------- estado ---------- */
var DATA = JSON.parse(JSON.stringify(FALLBACK));
var carrinho = [];
var builder = { tamanho: '440 ml', frutas: [], acomp: [], adicionais: {} };
var comboEstado = {}; /* indice do combo -> {copos:[{frutas, acomp, adicionais:{}}]} */
var primeiraCompra = false;
var dadosDaPlanilha = false;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FALLBACK: FALLBACK, brl: brl, diaDaSemana: diaDaSemana, promosDoDia: promosDoDia,
    promoCopo: promoCopo, promoGarrafinha: promoGarrafinha, precoCopo: precoCopo,
    precoGarrafinha: precoGarrafinha, precoEspecial: precoEspecial, precoCombo: precoCombo,
    precoItem: precoItem, totalCarrinho: totalCarrinho, descricaoItem: descricaoItem,
    montarMensagem: montarMensagem, parseGviz: parseGviz, converterAba: converterAba,
    aplicarPlanilha: aplicarPlanilha, tamanhoDaPromo: tamanhoDaPromo,
    normalizarTamanhoTexto: normalizarTamanhoTexto, tamanhoPorNome: tamanhoPorNome,
    textoAdicionais: textoAdicionais, num: num, resumoItens: resumoItens,
    formatarDataHora: formatarDataHora, registrarPedido: registrarPedido,
    HISTORICO_FORM: HISTORICO_FORM,
    valorSim: valorSim, valorPausado: valorPausado,
    carrinhoPrecisaColher: carrinhoPrecisaColher,
    lojaEstaFechada: lojaEstaFechada, mensagemLojaFechada: mensagemLojaFechada,
    promoDisponivel: promoDisponivel, COLHER_MARCADA_POR_PADRAO: COLHER_MARCADA_POR_PADRAO,
    jaComprouPeloSite: jaComprouPeloSite, CHAVE_JA_COMPROU: CHAVE_JA_COMPROU,
    LOJA_COORDS: LOJA_COORDS, ENTREGA_GRATIS_KM_PADRAO: ENTREGA_GRATIS_KM_PADRAO,
    limiteEntregaGratisKm: limiteEntregaGratisKm, formatarKm: formatarKm,
    distanciaKm: distanciaKm, avaliarEntrega: avaliarEntrega,
    geocodificarEndereco: geocodificarEndereco,
    coposDoCarrinho: coposDoCarrinho, coposSemAdicionalPago: coposSemAdicionalPago,
    candidatosSugestao: candidatosSugestao, escolherSugestao: escolherSugestao,
    precoSugestaoNoCopo: precoSugestaoNoCopo, aplicarSugestao: aplicarSugestao
  };
}

/* ---------- interface (só roda no navegador) ---------- */
if (typeof document !== 'undefined') {
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function ctx() { return { primeiraCompra: primeiraCompra, dataRef: new Date() }; }

  function chip(texto, sub, selecionado, aoClicar) {
    var b = el('button', 'chip' + (selecionado ? ' selecionado' : ''));
    b.type = 'button';
    b.innerHTML = '';
    b.appendChild(document.createTextNode(texto));
    if (sub) {
      var s = el('small', '', sub);
      b.appendChild(s);
    }
    b.addEventListener('click', aoClicar);
    return b;
  }

  /* ----- promo do dia ----- */
  /* Aviso de loja fechada fora do previsto (Config: loja_fechada = sim):
     aparece em destaque no topo e bloqueia finalizar/enviar o pedido.
     O cardápio continua visível para o cliente olhar. */
  function atualizarLojaFechada() {
    var fechada = lojaEstaFechada(DATA);
    var aviso = $('aviso-fechado-imprevisto');
    if (aviso) {
      aviso.hidden = !fechada;
      if (fechada) aviso.textContent = '⚠️ ' + mensagemLojaFechada(DATA);
    }
    var btnFin = $('btn-finalizar');
    if (btnFin) {
      btnFin.disabled = fechada;
      btnFin.textContent = fechada ? 'Loja fechada no momento' : 'Finalizar pedido';
    }
    var btnEnviar = $('btn-enviar');
    if (btnEnviar) {
      btnEnviar.disabled = fechada;
      btnEnviar.textContent = fechada ? 'Loja fechada no momento' : 'Enviar pedido no WhatsApp';
    }
    if (fechada) $('checkout').hidden = true;
    return fechada;
  }

  /* Quem já comprou pelo site neste aparelho não vê a caixinha dos 20%
     (o desconto é só da primeira compra pelo WhatsApp) e nenhum desconto
     de primeira compra é aplicado. Visitante novo vê a caixinha normal,
     desmarcada. */
  function atualizarPrimeiraCompraBox() {
    var jaComprou = false;
    try { jaComprou = jaComprouPeloSite(localStorage); } catch (e) {}
    var box = $('primeira-compra-box');
    var cb = $('primeira-compra');
    if (jaComprou) {
      primeiraCompra = false;
      if (cb) { cb.checked = false; cb.disabled = true; }
      if (box) box.hidden = true;
    } else {
      if (cb) cb.disabled = false;
      if (box) box.hidden = false;
    }
    return jaComprou;
  }
  /* Caixinha da colher: só aparece se o carrinho tiver copo/marmita,
     especial ou combo. Só garrafinha, nem pergunta. */
  function atualizarColherBox() {
    var box = $('colher-box');
    if (box) box.hidden = !carrinhoPrecisaColher(carrinho);
  }

  function renderPromoHoje() {
    var hoje = new Date();
    var box = $('promo-hoje');
    var fechado = $('aviso-fechado');
    if (atualizarLojaFechada()) {
      box.hidden = true;
      fechado.hidden = true;
      return;
    }
    if (hoje.getDay() === 0) {
      fechado.hidden = false;
      box.hidden = true;
      return;
    }
    var promos = promosDoDia(DATA, hoje);
    if (!promos.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = '';
    box.appendChild(el('div', 'promo-titulo', 'Promo de hoje (' + diaDaSemana(hoje) + ')'));
    var ul = el('ul');
    promos.forEach(function (p) {
      ul.appendChild(el('li', '', p.produto + ' por ' + brl(p.preco) + (p.obs ? ' (' + p.obs + ')' : '')));
    });
    box.appendChild(ul);
  }

  /* ----- montador ----- */
  function tamanhoAtual() { return tamanhoPorNome(DATA, builder.tamanho); }

  function renderTamanhos() {
    var box = $('tamanhos');
    box.innerHTML = '';
    DATA.tamanhos.forEach(function (t) {
      var promo = promoCopo(DATA, t.nome, new Date());
      var sub = promo ? ('de ' + brl(t.preco) + ' por ' + brl(promo.preco)) : brl(t.preco);
      if (primeiraCompra) sub += ' · 1ª compra ' + brl(t.primeira);
      box.appendChild(chip(t.nome, sub, builder.tamanho === t.nome, function () {
        builder.tamanho = t.nome;
        builder.frutas = [];
        builder.acomp = [];
        renderTamanhos(); renderFrutas(); renderAcomp(); atualizarBuilder();
      }));
    });
  }
  function renderFrutas() {
    var t = tamanhoAtual();
    if (!t) { $('limite-frutas').textContent = ''; $('frutas').innerHTML = ''; return; }
    $('limite-frutas').textContent = 'escolha até ' + t.frutas + ' grátis';
    var box = $('frutas');
    box.innerHTML = '';
    DATA.frutas.forEach(function (f) {
      var sel = builder.frutas.indexOf(f) >= 0;
      box.appendChild(chip(f, null, sel, function () {
        var i = builder.frutas.indexOf(f);
        if (i >= 0) builder.frutas.splice(i, 1); else builder.frutas.push(f);
        renderFrutas(); atualizarBuilder();
      }));
    });
  }
  function renderAcomp() {
    var t = tamanhoAtual();
    if (!t) { $('limite-acomp').textContent = ''; $('acomp').innerHTML = ''; return; }
    $('limite-acomp').textContent = 'escolha até ' + t.acomp + ' grátis';
    var box = $('acomp');
    box.innerHTML = '';
    DATA.acompanhamentos.forEach(function (a) {
      var sel = builder.acomp.indexOf(a) >= 0;
      box.appendChild(chip(a, null, sel, function () {
        var i = builder.acomp.indexOf(a);
        if (i >= 0) builder.acomp.splice(i, 1); else builder.acomp.push(a);
        renderAcomp(); atualizarBuilder();
      }));
    });
  }
  function renderAdicionais() {
    var box = $('adicionais');
    box.innerHTML = '';
    DATA.adicionais.forEach(function (ad) {
      var linha = el('div', 'adicional');
      var nome = el('div', 'nome', ad.nome + (ad.detalhe ? ' ' : ''));
      if (ad.detalhe) nome.appendChild(el('small', '', ad.detalhe));
      linha.appendChild(nome);
      var direita = el('div', 'qtd');
      var preco = el('span', 'preco', brl(ad.preco));
      direita.appendChild(preco);
      var menos = el('button', '', '−');
      menos.type = 'button';
      var qtdEl = el('span', '', String(builder.adicionais[ad.nome] || 0));
      var mais = el('button', '', '+');
      mais.type = 'button';
      menos.disabled = !(builder.adicionais[ad.nome] > 0);
      menos.addEventListener('click', function () {
        builder.adicionais[ad.nome] = Math.max(0, (builder.adicionais[ad.nome] || 0) - 1);
        renderAdicionais(); atualizarBuilder();
      });
      mais.addEventListener('click', function () {
        builder.adicionais[ad.nome] = (builder.adicionais[ad.nome] || 0) + 1;
        renderAdicionais(); atualizarBuilder();
      });
      direita.appendChild(menos); direita.appendChild(qtdEl); direita.appendChild(mais);
      linha.appendChild(direita);
      box.appendChild(linha);
    });
  }
  function copoDoBuilder() {
    var adics = [];
    Object.keys(builder.adicionais).forEach(function (nome) {
      if (builder.adicionais[nome] > 0) adics.push({ nome: nome, qtd: builder.adicionais[nome] });
    });
    return { tipo: 'copo', tamanho: builder.tamanho, frutas: builder.frutas.slice(), acomp: builder.acomp.slice(), adicionais: adics };
  }
  function atualizarBuilder() {
    var copo = copoDoBuilder();
    var preco = precoCopo(DATA, copo, primeiraCompra, new Date());
    var t = tamanhoAtual();
    if (!t) { $('builder-desc').textContent = 'Copos indisponíveis no momento.'; $('builder-preco').textContent = ''; return; }
    var promo = promoCopo(DATA, copo.tamanho, new Date());
    var desc = 'Copo ' + copo.tamanho;
    if (copo.frutas.length) desc += ' · ' + copo.frutas.join(', ');
    if (copo.acomp.length) desc += ' · ' + copo.acomp.join(', ');
    $('builder-desc').textContent = desc;
    var precoEl = $('builder-preco');
    precoEl.innerHTML = '';
    if (promo || (primeiraCompra && t.primeira < t.preco)) {
      precoEl.appendChild(el('s', '', brl(t.preco)));
    }
    precoEl.appendChild(document.createTextNode(brl(preco)));
  }

  /* ----- garrafinhas ----- */
  function renderGarrafinhas() {
    var box = $('lista-garrafinhas');
    box.innerHTML = '';
    DATA.garrafinhas.forEach(function (g) {
      var card = el('div', 'card');
      card.appendChild(el('h3', '', g.sabor));
      card.appendChild(el('p', 'desc', g.desc));
      var promo = promoGarrafinha(DATA, new Date());
      var precoBase = (promo && g.sabor !== 'Napolitano') ? promo.preco : g.preco;
      var linha = el('div', 'linha');
      var precoEl = el('span', 'preco');
      if (promo && g.sabor !== 'Napolitano') precoEl.appendChild(el('s', '', brl(g.preco)));
      precoEl.appendChild(document.createTextNode(brl(precoBase)));
      linha.appendChild(precoEl);
      var check = el('label', 'check-linha');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      check.appendChild(cb);
      check.appendChild(document.createTextNode('+ Nutella ' + brl(DATA.config.nutellaGarrafinha)));
      var btn = el('button', 'btn btn-add', 'Adicionar');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        carrinho.push({ tipo: 'garrafinha', sabor: g.sabor, nutella: cb.checked });
        renderCarrinho();
        btn.textContent = 'Adicionado ✓';
        setTimeout(function () { btn.textContent = 'Adicionar'; }, 1200);
      });
      linha.appendChild(btn);
      card.appendChild(linha);
      card.appendChild(check);
      box.appendChild(card);
    });
  }

  /* ----- especiais ----- */
  function renderEspeciais() {
    var box = $('lista-especiais');
    box.innerHTML = '';
    DATA.especiais.forEach(function (esp) {
      var card = el('div', 'card');
      card.appendChild(el('h3', '', esp.nome));
      card.appendChild(el('p', 'desc', esp.desc));
      var tamanhos = Object.keys(esp.precos);
      var selTam = tamanhos[tamanhos.length - 1];
      var precoEl = el('div', 'preco', brl(esp.precos[selTam]));
      var mini = el('div', 'tamanhos-mini');
      tamanhos.forEach(function (tam) {
        mini.appendChild(chip(tam, brl(esp.precos[tam]), tam === selTam, function () {
          selTam = tam;
          precoEl.textContent = brl(esp.precos[selTam]);
          Array.prototype.forEach.call(mini.children, function (c, i) {
            c.classList.toggle('selecionado', tamanhos[i] === selTam);
          });
        }));
      });
      card.appendChild(mini);
      card.appendChild(precoEl);
      var sel = document.createElement('select');
      var op0 = document.createElement('option');
      op0.value = '';
      op0.textContent = 'Item grátis: nenhum';
      sel.appendChild(op0);
      DATA.frutas.concat(DATA.acompanhamentos).forEach(function (nome) {
        var op = document.createElement('option');
        op.value = nome;
        op.textContent = 'Item grátis: ' + nome;
        sel.appendChild(op);
      });
      card.appendChild(sel);
      var btn = el('button', 'btn btn-add', 'Adicionar');
      btn.type = 'button';
      btn.style.marginTop = '10px';
      btn.addEventListener('click', function () {
        carrinho.push({ tipo: 'especial', nome: esp.nome, tamanho: selTam, gratis: sel.value || null });
        renderCarrinho();
        btn.textContent = 'Adicionado ✓';
        setTimeout(function () { btn.textContent = 'Adicionar'; }, 1200);
      });
      card.appendChild(btn);
      box.appendChild(card);
    });
  }

  /* ----- combos ----- */
  function estadoCombo(i, combo) {
    if (!comboEstado[i]) {
      comboEstado[i] = {
        copos: combo.copos.map(function (tam) {
          return { tamanho: tam, frutas: [], acomp: [], adicionais: {} };
        })
      };
    }
    return comboEstado[i];
  }
  function renderCombos() {
    var box = $('lista-combos');
    box.innerHTML = '';
    DATA.combos.forEach(function (combo, i) {
      try {
      var estado = estadoCombo(i, combo);
      var card = el('div', 'card');
      card.appendChild(el('h3', '', combo.nome + ' — ' + combo.desc));
      var precoEl = el('div', 'preco');
      card.appendChild(precoEl);
      function atualizarPreco() {
        var item = comboParaCarrinho(i, combo);
        var preco = precoCombo(DATA, item, new Date());
        precoEl.innerHTML = '';
        precoEl.appendChild(el('s', '', brl(combo.de)));
        precoEl.appendChild(document.createTextNode(' ' + brl(preco)));
      }
      var itemMontado = comboParaCarrinho(i, combo);
      combo.copos.forEach(function (tam, j) {
        /* tamanho desconhecido nunca pode quebrar a seção: usa o primeiro tamanho */
        var t = tamanhoPorNome(DATA, tam) || DATA.tamanhos[0];
        var copoBox = el('div', 'copo-combo');
        copoBox.appendChild(el('h4', '', 'Copo ' + (j + 1) + ' — ' + tam));
        /* preço deste copo: parte proporcional do combo + extras pagos dele */
        copoBox.appendChild(el('div', 'preco', brl(precoCopoCombo(DATA, itemMontado, itemMontado.copos[j], j))));
        var frutasBox = el('div', 'chips');
        DATA.frutas.forEach(function (f) {
          frutasBox.appendChild(chip(f, null, estado.copos[j].frutas.indexOf(f) >= 0, function () {
            var arr = estado.copos[j].frutas;
            var k = arr.indexOf(f);
            if (k >= 0) arr.splice(k, 1); else arr.push(f);
            renderCombos();
          }));
        });
        copoBox.appendChild(el('div', 'limite', 'Frutas (até ' + t.frutas + ' grátis):'));
        copoBox.appendChild(frutasBox);
        var acompBox = el('div', 'chips');
        DATA.acompanhamentos.forEach(function (a) {
          acompBox.appendChild(chip(a, null, estado.copos[j].acomp.indexOf(a) >= 0, function () {
            var arr = estado.copos[j].acomp;
            var k = arr.indexOf(a);
            if (k >= 0) arr.splice(k, 1); else arr.push(a);
            renderCombos();
          }));
        });
        copoBox.appendChild(el('div', 'limite', 'Acompanhamentos (até ' + t.acomp + ' grátis):'));
        copoBox.appendChild(acompBox);
        var selAd = document.createElement('select');
        var op0 = document.createElement('option');
        op0.value = '';
        op0.textContent = 'Adicionar adicional pago...';
        selAd.appendChild(op0);
        DATA.adicionais.forEach(function (ad) {
          var op = document.createElement('option');
          op.value = ad.nome;
          op.textContent = ad.nome + ' — ' + brl(ad.preco);
          selAd.appendChild(op);
        });
        selAd.addEventListener('change', function () {
          if (!selAd.value) return;
          estado.copos[j].adicionais[selAd.value] = (estado.copos[j].adicionais[selAd.value] || 0) + 1;
          renderCombos();
        });
        copoBox.appendChild(selAd);
        var adics = estado.copos[j].adicionais;
        Object.keys(adics).forEach(function (nome) {
          if (adics[nome] > 0) {
            copoBox.appendChild(el('div', 'limite', nome + ' x' + adics[nome]));
          }
        });
        card.appendChild(copoBox);
      });
      var btn = el('button', 'btn btn-add', 'Adicionar combo');
      btn.type = 'button';
      btn.style.marginTop = '12px';
      btn.addEventListener('click', function () {
        carrinho.push(comboParaCarrinho(i, combo));
        comboEstado[i] = null;
        renderCombos();
        renderCarrinho();
        btn.textContent = 'Adicionado ✓';
      });
      card.appendChild(btn);
      atualizarPreco();
      box.appendChild(card);
      } catch (e) { /* combo com dados inválidos: pula sem esvaziar a seção */ }
    });
  }
  function comboParaCarrinho(i, combo) {
    var estado = estadoCombo(i, combo);
    return {
      tipo: 'combo',
      nome: combo.nome,
      copos: estado.copos.map(function (c) {
        var adics = [];
        Object.keys(c.adicionais).forEach(function (nome) {
          if (c.adicionais[nome] > 0) adics.push({ nome: nome, qtd: c.adicionais[nome] });
        });
        return { tamanho: c.tamanho, frutas: c.frutas.slice(), acomp: c.acomp.slice(), adicionais: adics };
      })
    };
  }

  /* ----- promoções ----- */
  function renderPromocoes() {
    var hoje = new Date();
    var boxDia = $('promos-dia');
    boxDia.innerHTML = '';
    if (lojaEstaFechada(DATA)) {
      boxDia.appendChild(el('p', '', mensagemLojaFechada(DATA)));
    } else if (hoje.getDay() === 0) {
      boxDia.appendChild(el('p', '', 'Hoje a loja está fechada. Voltamos segunda às 11h!'));
    } else {
      var promos = promosDoDia(DATA, hoje);
      if (!promos.length) {
        boxDia.appendChild(el('p', '', 'Hoje não há promoção ativa.'));
      } else {
        var ul = el('ul');
        promos.forEach(function (p) {
          ul.appendChild(el('li', '', p.produto + ' por ' + brl(p.preco) + (p.obs ? ' (' + p.obs + ')' : '')));
        });
        boxDia.appendChild(ul);
      }
    }
    var tab = $('tabela-semana');
    tab.innerHTML = '';
    ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].forEach(function (dia) {
      var lista = DATA.promocoes.filter(function (p) { return p.dia === dia && promoDisponivel(DATA, p); });
      if (!lista.length) return;
      var linha = el('div', 'promo-dia');
      linha.appendChild(el('strong', '', dia + ': '));
      linha.appendChild(document.createTextNode(lista.map(function (p) {
        return p.produto + ' ' + brl(p.preco) + (p.obs ? ' (' + p.obs + ')' : '');
      }).join(' · ')));
      tab.appendChild(linha);
    });
  }

  /* ----- caixa do Pix no checkout ----- */
  function atualizarPixBox() {
    var box = $('pix-box');
    var mostrar = $('pagamento').value === 'Pix';
    box.hidden = !mostrar;
    if (mostrar) {
      $('pix-chave').textContent = DATA.config.pixChave;
      $('pix-razao').textContent = 'Razão social: ' + DATA.config.pixRazaoSocial;
    }
  }
  function copiarPix() {
    var chave = DATA.config.pixChave;
    var btn = $('btn-copiar-pix');
    function ok() {
      btn.textContent = 'Copiado ✓';
      setTimeout(function () { btn.textContent = 'Copiar'; }, 1500);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = chave;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(chave).then(ok, fallback);
    } else { fallback(); }
  }

  /* ----- caixa do troco no checkout (pagamento em dinheiro) ----- */
  function atualizarCampoTroco() {
    var sim = document.querySelector('input[name="troco"]:checked');
    $('campo-troco-valor').hidden = !(sim && sim.value === 'sim');
  }
  function atualizarTrocoBox() {
    var box = $('troco-box');
    var mostrar = $('pagamento').value === 'Dinheiro';
    box.hidden = !mostrar;
    if (mostrar) atualizarCampoTroco();
  }
  function lerTroco() {
    var raw = $('troco-valor').value.trim().replace(/R\$\s*/i, '').replace(/\./g, '').replace(',', '.');
    var v = parseFloat(raw);
    return (isNaN(v) || v <= 0) ? null : v;
  }

  /* ----- sugestão de adicional pago (uma por pedido, no carrinho) ----- */
  var sugestaoEstado = { nome: null, encerrada: false, escolhendoCopo: false, recado: '' };
  function renderSugestao() {
    var box = $('sugestao-adicional');
    if (!box) return;
    box.innerHTML = '';
    if (!carrinho.length) {
      sugestaoEstado = { nome: null, encerrada: false, escolhendoCopo: false, recado: '' };
      box.hidden = true;
      return;
    }
    if (sugestaoEstado.encerrada) {
      if (sugestaoEstado.recado) {
        box.hidden = false;
        box.appendChild(el('p', 'sugestao-recado', sugestaoEstado.recado));
      } else box.hidden = true;
      return;
    }
    var alvos = coposSemAdicionalPago(carrinho);
    var candidatos = candidatosSugestao(DATA, carrinho);
    if (!alvos.length || !candidatos.length) { box.hidden = true; return; }
    /* mantém a mesma sugestão enquanto o carrinho muda de leve; só sorteia
       outra se a atual deixar de ser válida (ex.: item pausado na planilha) */
    var atual = null;
    candidatos.forEach(function (ad) { if (ad.nome === sugestaoEstado.nome) atual = ad; });
    if (!atual) {
      atual = escolherSugestao(DATA, carrinho);
      sugestaoEstado.nome = atual ? atual.nome : null;
      sugestaoEstado.escolhendoCopo = false;
    }
    if (!atual) { box.hidden = true; return; }
    box.hidden = false;

    var totalTodos = alvos.reduce(function (s, alvo) { return s + precoSugestaoNoCopo(DATA, atual, alvo); }, 0);
    var precoUm = precoSugestaoNoCopo(DATA, atual, alvos[0]);
    var mesmoPreco = alvos.every(function (alvo) { return precoSugestaoNoCopo(DATA, atual, alvo) === precoUm; });

    box.appendChild(el('div', 'sugestao-titulo', '✨ Que tal deixar ainda melhor?'));
    var texto = 'Adicione ' + atual.nome + (atual.detalhe ? ' (' + atual.detalhe + ')' : '') +
      ' por ' + brl(precoUm) + (alvos.length > 1 && mesmoPreco ? ' em cada copo' : '') + '.';
    box.appendChild(el('p', 'sugestao-texto', texto));

    function concluir(recado) {
      sugestaoEstado.encerrada = true;
      sugestaoEstado.escolhendoCopo = false;
      sugestaoEstado.recado = recado || '';
      renderCarrinho();
    }
    function adicionar(numeros) {
      var aplicados = aplicarSugestao(carrinho, atual.nome, numeros);
      if (!aplicados.length) { concluir(''); return; }
      var onde = aplicados.length === 1
        ? 'no Copo ' + aplicados[0]
        : 'nos Copos ' + aplicados.join(', ');
      concluir('✓ ' + atual.nome + ' adicionado ' + onde + '.');
    }

    var botoes = el('div', 'sugestao-botoes');
    if (sugestaoEstado.escolhendoCopo && alvos.length > 1) {
      box.appendChild(el('p', 'sugestao-pergunta', 'Em qual copo?'));
      alvos.forEach(function (alvo) {
        var b = el('button', 'btn btn-sugestao', 'Copo ' + alvo.numero + ' · ' + alvo.copo.tamanho +
          ' — ' + brl(precoSugestaoNoCopo(DATA, atual, alvo)));
        b.type = 'button';
        b.addEventListener('click', function () { adicionar([alvo.numero]); });
        botoes.appendChild(b);
      });
      var voltar = el('button', 'btn btn-sugestao-recusar', 'Voltar');
      voltar.type = 'button';
      voltar.addEventListener('click', function () {
        sugestaoEstado.escolhendoCopo = false;
        renderSugestao();
      });
      botoes.appendChild(voltar);
    } else if (alvos.length === 1) {
      var bUm = el('button', 'btn btn-sugestao', 'Adicionar por ' + brl(precoUm));
      bUm.type = 'button';
      bUm.addEventListener('click', function () { adicionar([alvos[0].numero]); });
      botoes.appendChild(bUm);
    } else {
      var bTodos = el('button', 'btn btn-sugestao',
        'Adicionar nos ' + alvos.length + ' copos · ' + brl(totalTodos));
      bTodos.type = 'button';
      bTodos.addEventListener('click', function () {
        adicionar(alvos.map(function (a) { return a.numero; }));
      });
      botoes.appendChild(bTodos);
      var bUmCopo = el('button', 'btn btn-sugestao-secundario', 'Adicionar em 1 copo');
      bUmCopo.type = 'button';
      bUmCopo.addEventListener('click', function () {
        sugestaoEstado.escolhendoCopo = true;
        renderSugestao();
      });
      botoes.appendChild(bUmCopo);
    }
    if (!sugestaoEstado.escolhendoCopo) {
      var recusar = el('button', 'btn btn-sugestao-recusar', 'Não, obrigado');
      recusar.type = 'button';
      recusar.addEventListener('click', function () { concluir('Tudo bem, sem adicional. 👍'); });
      botoes.appendChild(recusar);
    }
    box.appendChild(botoes);
  }

  /* ----- carrinho ----- */
  function renderCarrinho() {
    var box = $('itens-carrinho');
    box.innerHTML = '';
    if (!carrinho.length) {
      box.appendChild(el('p', 'carrinho-vazio', 'Seu carrinho está vazio.'));
    }
    carrinho.forEach(function (item, i) {
      var linha = el('div', 'item-carrinho');
      var texto = el('div');
      texto.appendChild(el('div', 'nome', descricaoItem(DATA, item)[0]));
      var det = descricaoItem(DATA, item).slice(1).join('\n');
      if (det) texto.appendChild(el('div', 'detalhe', det));
      linha.appendChild(texto);
      var direita = el('div');
      direita.appendChild(el('div', 'valor', brl(precoItem(DATA, item, ctx()))));
      var rm = el('button', 'btn-remover', '×');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remover item');
      rm.addEventListener('click', function () {
        carrinho.splice(i, 1);
        renderCarrinho();
      });
      direita.appendChild(rm);
      linha.appendChild(direita);
      box.appendChild(linha);
    });
    renderSugestao();
    $('total-carrinho').textContent = brl(totalCarrinho(DATA, carrinho, ctx()));
    var flut = $('btn-carrinho-flutuante');
    if (flut) {
      flut.textContent = 'Carrinho (' + carrinho.length + ') · ' + brl(totalCarrinho(DATA, carrinho, ctx()));
    }
    /* O botão "Finalizar pedido" só aparece quando há itens no carrinho.
       O checkout (nome, WhatsApp etc.) fica escondido até o cliente tocar nele,
       para poder montar o carrinho inteiro antes de informar os dados. */
    var btnFin = $('btn-finalizar');
    if (btnFin) btnFin.hidden = !carrinho.length;
    if (!carrinho.length) $('checkout').hidden = true;
    atualizarColherBox();
    atualizarLojaFechada();
    renderTamanhos();
    atualizarBuilder();
  }

  /* ----- checkout ----- */
  function initCheckout() {
    $('btn-carrinho-flutuante').addEventListener('click', function () {
      $('carrinho').scrollIntoView({ behavior: 'smooth' });
    });
    /* Só mostra o checkout (nome, WhatsApp, entrega, pagamento) quando o
       cliente toca em "Finalizar pedido", depois de montar o carrinho.
       O botão e o checkout começam visíveis no HTML e o JS esconde na carga:
       assim, se o navegador estiver com o app.js antigo em cache, o fluxo
       antigo continua funcionando em vez de travar sem o botão. */
    var btnFin = $('btn-finalizar');
    if (btnFin) btnFin.addEventListener('click', function () {
      if (lojaEstaFechada(DATA)) { alert(mensagemLojaFechada(DATA)); return; }
      if (!carrinho.length) return;
      atualizarColherBox();
      atualizarMesmoEnderecoBox();
      $('checkout').hidden = false;
      $('checkout').scrollIntoView({ behavior: 'smooth' });
    });
    var colherCb = $('precisa-colher');
    if (colherCb) colherCb.checked = COLHER_MARCADA_POR_PADRAO;
    atualizarColherBox();
    $('pagamento').addEventListener('change', atualizarPixBox);
    $('pagamento').addEventListener('change', atualizarTrocoBox);
    $('btn-copiar-pix').addEventListener('click', copiarPix);
    atualizarPixBox();
    atualizarTrocoBox();
    Array.prototype.forEach.call(document.querySelectorAll('input[name="troco"]'), function (r) {
      r.addEventListener('change', atualizarCampoTroco);
    });
    var mesmoCb = $('mesmo-endereco');
    var mesmoBox = $('mesmo-endereco-box');
    var enderecoInput = $('endereco');
    /* preenche o último endereço digitado, salvo no navegador */
    try {
      var salvo = localStorage.getItem('acaidomorenao-endereco');
      if (salvo) enderecoInput.value = salvo;
    } catch (e) {}
    /* "mesmo endereço de sempre" só faz sentido para quem já tem endereço
       salvo neste aparelho. Sem endereço salvo, a caixinha some e fica
       desabilitada/desmarcada, para não dispensar o campo de endereço nem
       gerar pedido "mesmo endereço" sem a loja saber qual é. */
    function temEnderecoSalvo() {
      try {
        var s = localStorage.getItem('acaidomorenao-endereco');
        return !!(s && String(s).trim());
      } catch (e) { return false; }
    }
    function atualizarMesmoEnderecoBox() {
      var tem = temEnderecoSalvo();
      if (mesmoBox) mesmoBox.hidden = !tem;
      if (!tem) {
        mesmoCb.checked = false;
        mesmoCb.disabled = true;
        enderecoInput.disabled = false;
      } else {
        mesmoCb.disabled = false;
      }
      return tem;
    }
    atualizarMesmoEnderecoBox();
    /* preenche o último nome digitado, salvo no navegador */
    var nomeInput = $('nome');
    try {
      var nomeSalvo = localStorage.getItem('acaidomorenao-nome');
      if (nomeSalvo) nomeInput.value = nomeSalvo;
    } catch (e) {}
    /* preenche o último WhatsApp digitado, salvo no navegador */
    var whatsInput = $('whatsapp');
    try {
      var whatsSalvo = localStorage.getItem('acaidomorenao-whatsapp');
      if (whatsSalvo) whatsInput.value = whatsSalvo;
    } catch (e) {}
    /* ----- verificação de distância da tele-entrega -----
       Grátis até o limite da planilha (padrão 2,8 km em linha reta).
       Acima ou sem confirmação, só avisa — nunca trava o pedido.
       Uma consulta por endereço: debounce ao digitar + cache do último. */
    var entregaInfoAtual = null;      /* resultado de avaliarEntrega */
    var entregaEnderecoVerificado = null;
    var entregaTimer = null;
    var entregaSeq = 0;
    function ehTeleEntrega() {
      var r = document.querySelector('input[name="entrega"]:checked');
      return !!r && r.value === 'Tele-entrega';
    }
    function mostrarAvisoEntrega(texto, classe) {
      var aviso = $('aviso-entrega');
      if (!aviso) return;
      if (!texto) { aviso.hidden = true; aviso.textContent = ''; aviso.className = 'aviso-entrega'; return; }
      aviso.hidden = false;
      aviso.textContent = texto;
      aviso.className = 'aviso-entrega' + (classe ? ' ' + classe : '');
    }
    function atualizarObsEntrega() {
      var obs = $('obs-entrega');
      if (obs) obs.textContent = 'Entrega grátis até ' + formatarKm(limiteEntregaGratisKm(DATA)) +
        ' km da loja; acima disso, a taxa é informada na conversa do WhatsApp.';
    }
    function verificarDistancia() {
      atualizarObsEntrega();
      if (!ehTeleEntrega()) {
        entregaInfoAtual = null;
        entregaEnderecoVerificado = null;
        mostrarAvisoEntrega(null);
        return Promise.resolve(null);
      }
      var endereco = enderecoInput.value.trim();
      if (!endereco) {
        entregaInfoAtual = null;
        entregaEnderecoVerificado = null;
        mostrarAvisoEntrega(null);
        return Promise.resolve(null);
      }
      if (endereco === entregaEnderecoVerificado && entregaInfoAtual) {
        mostrarAvisoEntrega(entregaInfoAtual.textoAviso, entregaInfoAtual.status);
        return Promise.resolve(entregaInfoAtual);
      }
      var seq = ++entregaSeq;
      mostrarAvisoEntrega('Verificando a distância…', 'verificando');
      /* cache local do último endereço consultado (sobrevive ao recarregar) */
      var cache = null;
      try { cache = JSON.parse(localStorage.getItem('acaidomorenao-distancia-cache') || 'null'); } catch (e) {}
      var consulta = (cache && cache.endereco === endereco)
        ? Promise.resolve(cache.resultado)
        : geocodificarEndereco(endereco).then(function (resultado) {
            try {
              localStorage.setItem('acaidomorenao-distancia-cache',
                JSON.stringify({ endereco: endereco, resultado: resultado }));
            } catch (e) {}
            return resultado;
          });
      return consulta.then(function (resultado) {
        if (seq !== entregaSeq) return entregaInfoAtual; /* resposta velha */
        entregaInfoAtual = avaliarEntrega(DATA, resultado);
        entregaEnderecoVerificado = endereco;
        if (ehTeleEntrega()) mostrarAvisoEntrega(entregaInfoAtual.textoAviso, entregaInfoAtual.status);
        return entregaInfoAtual;
      });
    }
    function agendarVerificacao() {
      if (entregaTimer) clearTimeout(entregaTimer);
      entregaTimer = setTimeout(verificarDistancia, 900);
    }
    enderecoInput.addEventListener('input', agendarVerificacao);
    enderecoInput.addEventListener('blur', verificarDistancia);
    mesmoCb.addEventListener('change', function () {
      /* defesa extra: sem endereço salvo, a caixinha não vale mesmo se
         aparecer por algum cache antigo */
      if (!atualizarMesmoEnderecoBox()) return;
      enderecoInput.disabled = mesmoCb.checked;
      /* "mesmo endereço de sempre": verifica o endereço salvo que está no campo */
      verificarDistancia();
    });
    var radios = document.querySelectorAll('input[name="entrega"]');
    Array.prototype.forEach.call(radios, function (r) {
      r.addEventListener('change', function () {
        var escolhido = document.querySelector('input[name="entrega"]:checked');
        $('campo-endereco').hidden = !escolhido || escolhido.value !== 'Tele-entrega';
        verificarDistancia();
      });
    });
    atualizarObsEntrega();
    atualizarPrimeiraCompraBox();
    $('primeira-compra').addEventListener('change', function (e) {
      /* defesa extra: mesmo se a caixinha aparecer por algum cache antigo,
         quem já comprou pelo site não ativa o desconto */
      if (atualizarPrimeiraCompraBox()) { renderCarrinho(); return; }
      primeiraCompra = e.target.checked;
      renderCarrinho();
    });
    $('btn-add-copo').addEventListener('click', function () {
      if (!tamanhoAtual()) { alert('Copos indisponíveis no momento.'); return; }
      carrinho.push(copoDoBuilder());
      builder.frutas = [];
      builder.acomp = [];
      builder.adicionais = {};
      renderFrutas(); renderAcomp(); renderAdicionais(); renderCarrinho();
    });
    $('btn-enviar').addEventListener('click', function () {
      if (lojaEstaFechada(DATA)) { alert(mensagemLojaFechada(DATA)); return; }
      var nome = $('nome').value.trim();
      if (!carrinho.length) { alert('Seu carrinho está vazio. Monte um açaí ou escolha um item do cardápio.'); return; }
      if (!nome) { alert('Informe seu nome para o pedido.'); $('nome').focus(); return; }
      var whatsapp = whatsInput.value.trim();
      var digitos = whatsapp.replace(/\D/g, '');
      if (digitos.length < 10 || digitos.length > 11) { alert('Informe seu WhatsApp com DDD, ex.: (67) 99999-9999.'); whatsInput.focus(); return; }
      /* nenhuma opção vem pré-selecionada: o cliente precisa escolher
         retirada ou tele-entrega, para o pedido não sair como retirada
         sem ele perceber (caso Luana, 16/12/2026) */
      var entregaEscolhida = document.querySelector('input[name="entrega"]:checked');
      if (!entregaEscolhida) {
        alert('Escolha retirada ou tele-entrega.');
        if (radios && radios[0] && radios[0].focus) radios[0].focus();
        return;
      }
      /* guarda nome e WhatsApp no navegador, para já virem preenchidos no próximo pedido */
      try { localStorage.setItem('acaidomorenao-nome', nome); } catch (e) {}
      try { localStorage.setItem('acaidomorenao-whatsapp', whatsapp); } catch (e) {}
      var entrega = entregaEscolhida.value;
      /* "mesmo endereço de sempre" só vale com endereço salvo neste aparelho */
      var mesmoEndereco = mesmoCb.checked && atualizarMesmoEnderecoBox();
      var endereco = enderecoInput.value.trim();
      if (entrega === 'Tele-entrega' && !mesmoEndereco && !endereco) {
        alert('Informe o endereço para entrega.');
        enderecoInput.focus();
        return;
      }
      if (entrega === 'Tele-entrega' && !mesmoEndereco && endereco) {
        try { localStorage.setItem('acaidomorenao-endereco', endereco); } catch (e) {}
      }
      var pagamento = $('pagamento').value;
      var trocoPara = null;
      if (pagamento === 'Dinheiro') {
        var trocoSim = document.querySelector('input[name="troco"]:checked');
        if (trocoSim && trocoSim.value === 'sim') {
          trocoPara = lerTroco();
          if (!trocoPara) { alert('Informe o valor para o troco.'); $('troco-valor').focus(); return; }
          var total = totalCarrinho(DATA, carrinho, ctx());
          if (trocoPara < total) { alert('O valor do troco precisa ser maior que o total do pedido (' + brl(total) + ').'); $('troco-valor').focus(); return; }
        }
      }
      var colherEl = $('precisa-colher');
      function enviarPedido(entregaInfo) {
        var checkout = { nome: nome, whatsapp: whatsapp, entrega: entrega, endereco: endereco, mesmoEndereco: mesmoEndereco, pagamento: pagamento, trocoPara: trocoPara, colher: colherEl ? colherEl.checked : COLHER_MARCADA_POR_PADRAO, entregaInfo: entregaInfo };
        registrarPedido(DATA, carrinho, checkout, ctx());
        var msg = montarMensagem(DATA, carrinho, checkout, ctx());
        var url = 'https://wa.me/' + DATA.config.whatsapp + '?text=' + encodeURIComponent(msg);
        window.open(url, '_blank');
        /* marca neste aparelho que já houve compra pelo site: a caixinha dos
           20% (primeira compra pelo WhatsApp) não aparece nos próximos pedidos */
        try { localStorage.setItem(CHAVE_JA_COMPROU, 'sim'); } catch (e) {}
        atualizarPrimeiraCompraBox();
        /* Pedido enviado = pedido finalizado: zera o carrinho para o próximo
           pedido não trazer os itens do anterior. O nome e o WhatsApp ficam
           salvos no navegador e já vêm preenchidos da próxima vez. */
        carrinho.length = 0;
        renderCarrinho();
      }
      if (entrega === 'Tele-entrega' && endereco && entregaEnderecoVerificado !== endereco) {
        /* ainda não verificou este endereço: verifica agora (com teto de
           espera) e envia em seguida, com ou sem confirmação */
        var jaEnviou = false;
        var enviarUmaVez = function (info) { if (!jaEnviou) { jaEnviou = true; enviarPedido(info); } };
        setTimeout(function () { enviarUmaVez(avaliarEntrega(DATA, null)); }, 6000);
        verificarDistancia().then(enviarUmaVez, function () { enviarUmaVez(avaliarEntrega(DATA, null)); });
      } else if (entrega === 'Tele-entrega' && !endereco) {
        /* "mesmo endereço de sempre" sem endereço salvo no campo */
        enviarPedido(avaliarEntrega(DATA, null));
      } else {
        enviarPedido(entrega === 'Tele-entrega' ? entregaInfoAtual : null);
      }
    });
  }

  /* Depois que a planilha carrega, o tamanho/seleções escolhidos nos dados
     embutidos podem ter sido pausados: volta para um tamanho ativo e limpa
     seleções de itens que sumiram, para nada quebrar nem ir item em falta. */
  function prepararSelecoes() {
    if (DATA.tamanhos.length && !tamanhoPorNome(DATA, builder.tamanho)) {
      builder.tamanho = (tamanhoPorNome(DATA, '440 ml') || DATA.tamanhos[0]).nome;
    }
    builder.frutas = builder.frutas.filter(function (f) { return DATA.frutas.indexOf(f) >= 0; });
    builder.acomp = builder.acomp.filter(function (a) { return DATA.acompanhamentos.indexOf(a) >= 0; });
    Object.keys(builder.adicionais).forEach(function (nome) {
      if (!adicionalPorNome(DATA, nome)) delete builder.adicionais[nome];
    });
    comboEstado = {};
  }

  function renderTudo() {
    prepararSelecoes();
    renderPromoHoje();
    renderTamanhos();
    renderFrutas();
    renderAcomp();
    renderAdicionais();
    atualizarBuilder();
    renderGarrafinhas();
    renderEspeciais();
    renderCombos();
    renderPromocoes();
    renderCarrinho();
    atualizarPixBox();
    atualizarTrocoBox();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderTudo();
    initCheckout();
    carregarPlanilha().then(function (ok) {
      if (ok > 0) {
        dadosDaPlanilha = true;
        $('fonte-dados').textContent = 'Cardápio atualizado da planilha da loja.';
        renderTudo();
      } else {
        $('fonte-dados').textContent = '';
      }
    }).catch(function () { /* mantém os dados embutidos */ });
  });
}
