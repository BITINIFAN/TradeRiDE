const IST = 'Asia/Kolkata';
const MINUTE = 60000;
const SOURCES = ['Binance', 'KuCoin', 'OKX'];
// Kraken is the only tested public feed that still lists XMR/USDT (KuCoin empty, OKX/Binance delisted).
const KRAKEN_ONLY = /^XMRUSDT$/;
const KRAKEN_INTERVALS = {'15m':15,'30m':30,'1h':60,'4h':240};
const TF_MINUTES = {'15m':15,'30m':30,'1h':60,'2h':120,'4h':240};
const BASE_TFS = ['15m','30m','1h'];
const SPOT_METALS = {
  XAUUSD:{name:'Gold Spot',bfut:'XAUUSDT',yahoo:'XAUUSD=X',twelve:'XAU/USD',proxy:'GC=F',label:'Proxy: Gold Futures'},
  XAGUSD:{name:'Silver Spot',bfut:'XAGUSDT',yahoo:'XAGUSD=X',twelve:'XAG/USD',proxy:'SI=F',label:'Proxy: Silver Futures'}
};
const TREND_UP = '▲ Bullish';
const TREND_DOWN = '▼ Bearish';
const ACTIONS = ['🟢 STRONG BUY', '🟢 BUY', '🟡 WAIT', '⚪ AVOID', '🔴 SELL / STAY OUT'];
const COLORS = ['#00e676', '#acefc6', '#fff0a1', '#e5e7eb', '#ffd9da'];
const NAVY = '#142748';
const CRYPTO = 'BTC ETH SOL PENGU PEPE LINK TRX XRP DOGE XMR NEAR LTC AVAX SUI UNI SHIB ENA ONDO ASTER ALGO DOT ICP MNT PUMP KAS ETC ARB OP JUP POL RENDER ATOM CAKE BNB ADA TON HBAR APT BCH'.split(' ');
const STOCKS = 'RELIANCE.NS TCS.NS HDFCBANK.NS INFY.NS SBIN.NS'.split(' ');
const FOREX = 'EURUSD=X GBPUSD=X USDJPY=X AUDUSD=X USDINR=X'.split(' ');
const HEADERS = ['Symbol','Group','Last Price','EMA 8','EMA 50','EMA 200','Base Trend','HTF Trend','RSI 14','Volume Ratio','Distance EMA 50','ATR 14','Suggested SL','Cross','Candles Ago','Cross Time (IST)','24h Change','Score','Action','Reason','Last Updated (IST)','Status/Error','TF','Source','Name','HTF','Candle Close (IST)'];
const ENTRY_HEADERS = ['Entry Signal','Entry','SL','TP1','TP2','R:R','Qty','Margin','Valid Until (IST)','Notional','Leverage','Entry Note'];
const ENTRY_LABELS = {buy:'🟢 BUY NOW',sell:'🔴 SELL NOW',ready:'⏳ GET READY',expired:'⌛ EXPIRED',reached:'✓ ENTRY REACHED'};
const ENTRY_SETTINGS = [['Capital (USDT)',500],['Risk per trade %',1],['Leverage',3]];
// Stop-loss rule. SL_DEFAULT is the original rule (swing or 1.5 ATR, cap 3%, no minimum) and the fallback for invalid input.
// The Settings rows are added once with the owner's choice from the SL distance test (2026-12-09): 15m, Min SL 1.5%, cap 4%.
const SL_DEFAULT = {minPct:0, atrMult:1.5, maxPct:3};
const SL_SETTINGS = [
  ['Min SL distance %',1.5,'Smallest SL distance as % of entry. 0 = off (original rule). Chosen after the SL test: 1.5.'],
  ['SL ATR multiple',1.5,'SL is at least ATR x this multiple. Original rule: 1.5.'],
  ['Max SL %',4,'Largest SL distance as % of entry. Original rule: 3. Chosen after the SL test: 4.']];
const VARIANT_JOB_KEY='DASH_VARIANT_JOB_V1';
const VARIANT_FEE=0.05;
const VARIANT_MIN_TRADES=100;
const VARIANT_HEADERS=['Variant','Base TF','HTF','Min SL %','ATR ×','Max SL %','Symbols','Trades','Win Rate','Avg Net R','Total Net R',
  'Profit Factor (net)','Max Loss Streak','Max Drawdown (R)','Avg Duration (h)','Fees (R)','Best'];
const JOURNAL_HEADER_ROW=13;
const JOURNAL_COLUMNS=['Signal Time (IST)','Symbol','TF','Side','Entry','SL','TP1','TP2','Score','Reason','Status',
  'Result (R)','Result Time (IST)','Elapsed (h)','Source','Fill Time (IST)','Valid Until (IST)','Instrument','Group',
  'Signal ID','Checked Through (IST)','Last Close','Data Status',
  // Phase F (appended so existing rows keep their columns). Trade ID = Signal ID (column T).
  'Qty','Leverage','Notional (USDT)','Exit Model','TP1 Hit Time (IST)','Exit Price','Exit Time (IST)','Duration (h)',
  'P&L USDT','Fees USDT','Net P&L USDT',
  // Phase A: SHA-256 of the fixed plan (see tradeHashText_).
  'Record Hash (SHA-256)',
  // Phase B: blank = not in Supabase yet.
  'Synced At (IST)'];
const JOURNAL_SHEET='System Trades', JOURNAL_LEGACY_SHEET='Journal';
const J={qty:23,leverage:24,notional:25,model:26,tp1Time:27,exitPrice:28,exitTime:29,duration:30,pnl:31,fees:32,net:33,hash:34,synced:35};
const EXIT_MODELS=['50/50','Full TP2','Full TP1'];
const TRADE_SETTINGS=[
  ['Exit model','50/50','50/50 = close half at TP1 and move SL to entry, rest at TP2. Full TP2 or Full TP1 = whole position at that target.'],
  ['Fee % per side',0.05,'Fee on entry and exit notional for System Trades / My Trades P&L. 0.05 = 0.05% (futures taker).']];
const BACKTEST_JOB_KEY='DASH_BACKTEST_JOB_V1';
const BACKTEST_WINDOW=5000;
const BACKTEST_MIN_TRADES=30;
const BACKTEST_FEE_LABEL='Backtest fee % per side';
const BACKTEST_HEADERS=['Symbol','TF','HTF','Source','Trades','Win Rate','Avg R','Total R','Max Loss Streak','Profit Factor','Candles','Fees (R)','Sample','Status','Outcome Data'];
const BACKTEST_STATUS_COL=BACKTEST_HEADERS.indexOf('Status');
const BACKTEST_DATA_COL=BACKTEST_HEADERS.indexOf('Outcome Data');
const ENTRY_NOTE = 'Entry qualifies from closed candles. BUY/SELL NOW uses a cross at most two candles old, matching HTF, EMA 200 and RSI confirmation, and price within 1.5% of EMA 8. Crypto alts require known BTC HTF not opposed. GET READY: gap at most 0.3%, converging from the pre-cross side of matching HTF. A plan is fixed at the qualifying close and lasts three timeframe intervals. Only a subsequent closed candle can touch entry. ENTRY REACHED records a candle touch, not an execution. SL distance is the furthest of the 10-bar swing, ATR × "SL ATR multiple" and "Min SL distance %", capped at "Max SL %" (Settings). TP1/TP2 are 1.5R/2.5R. Margin is an estimate in USDT; USD is treated as equivalent to USDT and INR/JPY are converted from scanner FX quotes. Qty is raw size before exchange lot rules, fees or funding.';
const LOGIC = 'Score (0–100): +25 fast EMA above slow EMA; +20 higher-timeframe bullish; +15 price above EMA 200; +15 fresh bullish cross; +10 RSI 50–68; +10 volume ratio at least 1.3x; +5 absolute EMA 50 distance under 2%. Penalties: −15 RSI above 75; −10 absolute distance above 4%; −15 Crypto alts when BTC HTF is bearish. Volume ratio uses the previous 20 closed candles. Spot metals and Forex omit volume and scale the net score by 100/90. 80+ Strong Buy, 60–79 Buy, 40–59 Wait, 20–39 Avoid, below 20 Sell / Stay Out. Fresh bearish cross with bearish HTF overrides the score. Suggested buy stop = closed price − 1.5 × ATR. 24h change compares the latest closed price with the last available close at or before 24h earlier. Cross age is in candles of the displayed TF. A dash means unavailable.';
const NEWS_FEEDS = [
  ['Google Crypto','https://news.google.com/rss/search?q=bitcoin+OR+crypto+when:1d&hl=en-IN&gl=IN&ceid=IN:en'],
  ['Cointelegraph','https://cointelegraph.com/rss'],
  ['Google Gold / FX','https://news.google.com/rss/search?q=gold+price+OR+forex+when:1d&hl=en-IN&gl=IN&ceid=IN:en']
];
const ALIASES = 'Bitcoin|Ethereum|Solana|Pudgy Penguins|Pepe|Chainlink|Tron|XRP|Dogecoin|Monero|Near Protocol|Litecoin|Avalanche|Sui|Uniswap|Shiba Inu|Ethena|Ondo|Aster|Algorand|Polkadot|Internet Computer|Mantle|Pump.fun|Kaspa|Ethereum Classic|Arbitrum|Optimism|Jupiter|Polygon|Render|Cosmos|PancakeSwap|BNB|Cardano|Toncoin|Hedera|Aptos|Bitcoin Cash'.split('|');

function onOpen() {
  SpreadsheetApp.getUi().createMenu('📈 EMA Scanner')
    .addItem('Run scan now','runScan').addItem('Refresh news','refreshNews')
    .addSeparator().addItem('Start auto-scan','startAutoScan')
    .addItem('Stop auto-scan','stopAutoScan').addSeparator()
    .addItem('🧪 Run backtest','runBacktest')
    .addItem('🧪 Run backtest variants (SL test)','runBacktestVariants')
    .addItem('📊 Refresh reports','refreshReports')
    .addItem('🔑 Rotate API key','rotateTradeRiDEKey')
    .addItem('🌐 Create / rotate public key','rotatePublicKey')
    .addSeparator().addItem('☁️ Connect Supabase','connectSupabase').addItem('☁️ Sync now','syncNow')
    .addItem('🩺 Check database health','checkDatabaseHealth').addItem('♻️ Restore from Supabase','restoreFromSupabase')
    .addSeparator().addItem('🗄️ Turn on nightly backup (Drive)','turnOnNightlyBackup')
    .addItem('📧 Weekly email ON','turnOnWeeklyEmail').addItem('📧 Weekly email OFF','turnOffWeeklyEmail').addToUi();
}

function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('DASH_BOOK', book.getId());
  book.setSpreadsheetTimeZone(IST);
  const dashboard = getSheet_(book, 'Dashboard');
  book.setActiveSheet(dashboard);
  book.moveActiveSheet(1);
  const watch = getSheet_(book, 'Watchlist');
  if (!props.getProperty('DASH_WATCH_V2')) {
    const oldRows = watch.getDataRange().getValues().slice(1);
    const active = new Map(oldRows.map(row => [String(row[0]).toUpperCase(), row[2] !== false]));
    const rows = CRYPTO.map(base => [base + 'USDT','Crypto'])
      .concat([['PAXGUSDT','Gold'],['GC=F','Gold']], FOREX.map(s => [s,'Forex']), STOCKS.map(s => [s,'Stock']));
    const unique = Array.from(new Map(rows.map(row => [row[0],row])).values());
    watch.getRange('A:C').clearDataValidations();
    watch.clear();
    watch.getRange(2,3,unique.length,1).insertCheckboxes();
    watch.getRange(1,1,unique.length + 1,3).setValues([['Symbol','Group','Active']].concat(
      unique.map(row => row.concat(active.has(row[0]) ? active.get(row[0]) : true))));
    SpreadsheetApp.flush();
    props.setProperty('DASH_WATCH_V2','1');
  }
  watch.getRange(2,2,watch.getMaxRows()-1,1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Crypto','Gold','Forex','Stock'],true).setAllowInvalid(false).build());
  header_(watch.getRange(1,1,1,3));
  watch.setFrozenRows(1);
  watch.setColumnWidths(1,3,130);
  const settings = getSheet_(book,'Settings');
  if (!settings.getLastRow()) settings.getRange(1,1,7,2).setValues([
    ['Setting','Value'],['Fast EMA',8],['Slow EMA',50],['Timeframe','15m'],
    ['Fresh signal lookback (candles)',3],['Telegram Bot Token',''],['Telegram Chat ID','']]);
  settings.getRange('A9:B9').setValues([['Logic',LOGIC]]).setWrap(true);
  settings.getRange('B9').setNote(LOGIC);
  settings.setColumnWidth(2,460);
  settings.setRowHeight(9,155);
  getSheet_(book,'Signals');
  getSheet_(book,'News');
  onOpen();
  showSchedule_(book);
}

function installTimeframes() {
  const book=book_();
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const watch=book.getSheetByName('Watchlist');
    const rows=watch.getDataRange().getDisplayValues();
    watch.getRange(1,4).setValue('Name');
    header_(watch.getRange(1,1,1,4));
    watch.setColumnWidth(4,150);
    const absent=Object.keys(SPOT_METALS).filter(symbol=>!rows.some(row=>row[0].trim().toUpperCase()===symbol));
    if(absent.length){
      const firstGold=rows.findIndex((row,i)=>i>0&&row[1]==='Gold');
      const start=firstGold<0?rows.length+1:firstGold+1;
      watch.insertRowsBefore(start,absent.length);
      watch.getRange(start,3,absent.length,1).insertCheckboxes();
      watch.getRange(start,1,absent.length,4).setValues(absent.map(symbol=>[symbol,'Gold',true,SPOT_METALS[symbol].name]));
    }
    const settings=book.getSheetByName('Settings');
    settings.getRange('B9').setValue(LOGIC).setNote(LOGIC);
    const found=settings.getDataRange().getDisplayValues().some(row=>row[0].trim().toLowerCase()==='twelve data api key');
    if(!found){
      const row=settings.getLastRow()+1;
      settings.getRange(row,1,1,2).setNumberFormat('@').setValues([['Twelve Data API Key','']]);
      settings.getRange(row,2).setNote('Optional. Used for XAU/USD and XAG/USD only after Yahoo spot fails.');
    }
    SpreadsheetApp.flush();
    onOpen();
  } finally {lock.releaseLock();}
}

function installEntryEngine() {
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet=book_().getSheetByName('Settings');
    const labels=new Set(sheet.getDataRange().getDisplayValues().map(row=>row[0].trim().toLowerCase()));
    const missing=ENTRY_SETTINGS.filter(([name])=>!labels.has(name.toLowerCase()));
    if(missing.length)sheet.getRange(sheet.getLastRow()+1,1,missing.length,2).setValues(missing);
    const refreshed=sheet.getDataRange().getDisplayValues();
    refreshed.forEach((row,index)=>{
      if(row[0].trim().toLowerCase()==='risk per trade %')
        sheet.getRange(index+1,2).setNote('Enter 1 for 1% of capital; enter 0.5 for 0.5%.');
    });
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}

function getSheet_(book,name) {
  return book.getSheetByName(name) || book.insertSheet(name);
}

function book_() {
  const id = PropertiesService.getScriptProperties().getProperty('DASH_BOOK');
  if (!id) throw new Error('Run setup once from the bound spreadsheet.');
  return SpreadsheetApp.openById(id);
}

function header_(range) {
  return range.setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold');
}

function ist_(time) {
  return Utilities.formatDate(new Date(time), IST, 'yyyy-MM-dd HH:mm') + ' IST';
}

function readOptions_(book) {
  const data = Object.fromEntries(book.getSheetByName('Settings').getDataRange().getDisplayValues()
    .slice(1).map(row => [row[0].trim().toLowerCase(),row[1].trim()]));
  const fast = Number(data['fast ema']);
  const slow = Number(data['slow ema']);
  const lookback = Number(data['fresh signal lookback (candles)']);
  if (![fast,slow,lookback].every(Number.isInteger) || fast < 1 || slow <= fast || slow > 250 ||
      lookback < 1 || lookback > 100 || data.timeframe !== '15m') {
    throw new Error('Settings require 15m, positive EMA periods (fast < slow ≤ 250), and lookback of 1–100.');
  }
  const entry=Object.fromEntries(ENTRY_SETTINGS.map(([name,value])=>[name.toLowerCase(),data[name.toLowerCase()]||value]));
  const sl=slSettings_(book,data);
  const trade=tradeSettings_(book,data);
  const capital=Number(entry['capital (usdt)']);
  const risk=Number(String(entry['risk per trade %']).replace(/%\s*$/,''));
  const leverage=Number(entry.leverage);
  const publish=publishSettings_(book,data);
  return {fast,slow,lookback,token:data['telegram bot token'],chat:data['telegram chat id'],twelveKey:data['twelve data api key']||'',
    trade,publish,entrySizing:{capital,risk,leverage,sl,valid:[capital,risk,leverage].every(Number.isFinite)&&capital>0&&risk>0&&risk<=100&&leverage>=1}};
}

// Reads the SL rule from Settings, adding the three rows once with the original-rule values.
function slSettings_(book,data) {
  const missing=SL_SETTINGS.filter(([name])=>!(name.toLowerCase() in data));
  if(missing.length){
    const sheet=book.getSheetByName('Settings'), row=sheet.getLastRow()+1;
    sheet.getRange(row,1,missing.length,2).setValues(missing.map(([name,value])=>[name,value]));
    missing.forEach(([,,note],i)=>sheet.getRange(row+i,2).setNote(note));
  }
  const read=(name,fallback,min,max)=>{
    const raw=data[name.toLowerCase()];
    const value=raw===undefined||raw===''?fallback:Number(String(raw).replace(/%\s*$/,''));
    if(Number.isFinite(value)&&value>=min&&value<=max)return value;
    console.log('Ignoring invalid '+name+' ('+raw+'); using '+fallback);
    return fallback;
  };
  return {minPct:read('Min SL distance %',SL_DEFAULT.minPct,0,10),atrMult:read('SL ATR multiple',SL_DEFAULT.atrMult,0,5),
    maxPct:read('Max SL %',SL_DEFAULT.maxPct,0.2,10)};
}

// Exit model and fee for System Trades P&L. Adds the rows once with the defaults.
function tradeSettings_(book,data) {
  const missing=TRADE_SETTINGS.filter(([name])=>!(name.toLowerCase() in data));
  if(missing.length){
    const sheet=book.getSheetByName('Settings'), row=sheet.getLastRow()+1;
    sheet.getRange(row,1,missing.length,2).setValues(missing.map(([name,value])=>[name,value]));
    missing.forEach(([name,,note],i)=>{
      const cell=sheet.getRange(row+i,2).setNote(note);
      if(name==='Exit model')cell.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(EXIT_MODELS,true).build());
    });
  }
  const model=String(data['exit model']||'50/50').trim();
  const fee=Number(String(data['fee % per side']??'0.05').replace(/%\s*$/,''));
  return {model:EXIT_MODELS.includes(model)?model:'50/50',fee:Number.isFinite(fee)&&fee>=0&&fee<=2?fee:0.05};
}

function watchlist_(book) {
  const rows = book.getSheetByName('Watchlist').getDataRange().getValues().slice(1);
  const unique = new Map();
  rows.forEach(([name,group,on,,entriesEnabled]) => {
    const symbol = String(name).trim().toUpperCase().replace(/^MATICUSDT$/,'POLUSDT');
    if (on === true && /^[A-Z0-9][A-Z0-9.=-]{0,24}$/.test(symbol) && !unique.has(symbol)) {
      unique.set(symbol,{symbol,group,crypto:group === 'Crypto' || symbol === 'PAXGUSDT',
        entriesEnabled:entriesEnabled!==false && String(entriesEnabled).toUpperCase()!=='FALSE'});
    }
  });
  return [...unique.values()];
}

function req_(url, extra) {
  return Object.assign({url,muteHttpExceptions:true,followRedirects:true,
    headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'}},extra);
}

function fetchBatches_(requests, consume, deadline) {
  for (let i = 0; i < requests.length; i += 10) {
    const batch = requests.slice(i,i+10);
    if (deadline && Date.now() > deadline) {
      batch.forEach(item => consume(item,null,'scan time budget reached'));
      continue;
    }
    let responses;
    try {
      responses = UrlFetchApp.fetchAll(batch.map(item => item.request));
    } catch (error) {
      batch.forEach(item => consume(item,null,'network batch failed: ' + String(error.message).slice(0,130)));
      continue;
    }
    batch.forEach((item,index) => consume(item,responses[index],''));
    if (i+10 < requests.length) Utilities.sleep(180);
  }
}

function json_(response, issue) {
  if (!response) throw new Error(issue);
  if (response.getResponseCode() !== 200) throw new Error('HTTP ' + response.getResponseCode());
  return JSON.parse(response.getContentText());
}

function marketUrl_(instrument, source, tf, now, options) {
  const ticker = instrument === 'TONUSDT' ? 'GRAMUSDT' : instrument;
  const symbol = encodeURIComponent(ticker);
  const pair = encodeURIComponent(ticker.replace(/-?USDT$/, '-USDT'));
  if (source === 'Binance') return req_('https://data-api.binance.vision/api/v3/klines?symbol=' + symbol + '&interval=' + tf + '&limit=500');
  // Binance USDⓈ-M perpetual (XAUUSDT / XAGUSDT TradFi perps). Same kline format as spot.
  if (source === 'Binance Futures') return req_('https://fapi.binance.com/fapi/v1/klines?symbol=' + symbol + '&interval=' + tf + '&limit=500');
  if (source === 'KuCoin') {
    const from = Math.floor((now-TF_MINUTES[tf]*MINUTE*550)/1000);
    const interval = {'15m':'15min','30m':'30min','1h':'1hour','2h':'2hour','4h':'4hour'}[tf];
    return req_('https://api.kucoin.com/api/v1/market/candles?symbol=' + pair + '&type=' + interval + '&startAt=' + from + '&endAt=' + Math.floor(now/1000));
  }
  if (source === 'OKX') return req_('https://www.okx.com/api/v5/market/candles?instId=' + pair + '&bar=' + tf.replace('h','H') + '&limit=300');
  // Kraken has no 2h bars; an unsupported interval returns an API error and the 4h fallback runs.
  if (source === 'Kraken') return req_('https://api.kraken.com/0/public/OHLC?pair=' + symbol + '&interval=' + (KRAKEN_INTERVALS[tf] || 'unsupported'));
  if (source === 'Twelve Data') {
    const interval = {'15m':'15min','30m':'30min','1h':'1h','2h':'2h','4h':'4h'}[tf];
    return req_('https://api.twelvedata.com/time_series?symbol=' + symbol + '&interval=' + interval +
      '&outputsize=500&timezone=UTC&apikey=' + encodeURIComponent(options.twelveKey));
  }
  // Yahoo's chart endpoint is unofficial and may change.
  const host = source === 'Yahoo 2' ? 'query2' : 'query1';
  const interval = tf==='15m' ? '15m&range=1mo' : tf==='30m' ? '30m&range=1mo' : '60m&range=6mo';
  return req_('https://' + host + '.finance.yahoo.com/v8/finance/chart/' + symbol + '?interval=' +
    interval + '&includePrePost=false');
}

function candleRows_(body, source, tf, now, item) {
  const yahoo = source.startsWith('Yahoo');
  const span = (yahoo && TF_MINUTES[tf]>60 ? 60 : TF_MINUTES[tf])*MINUTE;
  let raw;
  if (source === 'Binance' || source === 'Binance Futures') {
    if (!Array.isArray(body)) throw new Error(body.msg || 'unexpected Binance response');
    raw = body.map(r => [r[0],r[2],r[3],r[4],r[5],Number(r[6])+1]);
  } else if (source === 'KuCoin') {
    if (String(body.code) !== '200000' || !Array.isArray(body.data)) throw new Error(body.msg || 'API code ' + body.code);
    raw = body.data.map(r => [Number(r[0])*1000,r[3],r[4],r[2],r[5]]);
  } else if (source === 'OKX') {
    if (String(body.code) !== '0' || !Array.isArray(body.data)) throw new Error(body.msg || 'API code ' + body.code);
    raw = body.data.filter(r => String(r[8]) === '1').map(r => [r[0],r[2],r[3],r[4],r[5]]);
  } else if (source === 'Kraken') {
    if (Array.isArray(body.error) && body.error.length) throw new Error(String(body.error[0]).slice(0,80));
    const key = body.result && Object.keys(body.result).find(k => k !== 'last');
    if (!key || !Array.isArray(body.result[key])) throw new Error('unexpected Kraken response');
    raw = body.result[key].map(r => [Number(r[0])*1000,r[2],r[3],r[4],r[6]]);
  } else if (source === 'Twelve Data') {
    if (!Array.isArray(body.values)) throw new Error('Twelve Data rejected request' + (Number.isInteger(body.code) ? ' ('+body.code+')' : ''));
    raw = body.values.map(r => [Date.parse(String(r.datetime).replace(' ','T')+'Z'),r.high,r.low,r.close,r.volume]);
  } else {
    const result = body.chart && body.chart.result && body.chart.result[0];
    if (!result || !result.timestamp || !result.indicators || !result.indicators.quote || !result.indicators.quote[0]) throw new Error('chart candles unavailable');
    const q = result.indicators.quote[0];
    raw = result.timestamp.map((t,i) => [t*1000,q.high[i],q.low[i],q.close[i],q.volume && q.volume[i]]);
  }
  const rows = new Map();
  raw.forEach(([t,h,l,c,v,end]) => {
    if ([t,h,l,c].some(x => x == null || x === '' || !Number.isFinite(Number(x)))) return;
    const time = Number(t);
    const closeTime = end || time+span;
    if (time <= 0 || closeTime > now || Number(c) <= 0 || Number(h) < Number(l)) return;
    rows.set(time,{time,closeTime,high:Number(h),low:Number(l),close:Number(c),
      vol:v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v)});
  });
  const ordered = [...rows.values()].sort((a,b) => a.time-b.time);
  return yahoo && TF_MINUTES[tf]>60 ? aggregateYahoo_(ordered,tf,item.group,now) : ordered;
}

function aggregateYahoo_(hourly,tf,group,now) {
  const hours=TF_MINUTES[tf]/60, span=hours*60*MINUTE;
  const offset=group==='Stock' ? 225*MINUTE : 0; // NSE 09:15 IST session anchor.
  const windows=new Map();
  hourly.forEach(c=>{
    const start=Math.floor((c.time-offset)/span)*span+offset;
    const groupBars=windows.get(start)||[];
    groupBars.push(c); windows.set(start,groupBars);
  });
  return [...windows].filter(([start,bars])=>start+span<=now && bars.length===hours &&
    bars.every((bar,i)=>bar.time===start+i*60*MINUTE)).map(([time,bars])=>({
      time,closeTime:time+span,high:Math.max(...bars.map(c=>c.high)),low:Math.min(...bars.map(c=>c.low)),
      close:bars[bars.length-1].close,vol:bars.every(c=>c.vol!==null)?bars.reduce((sum,c)=>sum+c.vol,0):null
    }));
}

function candidates_(item,options,prior,day) {
  const spot=SPOT_METALS[item.symbol];
  const rank=(instrument,sources,proxy='')=>BASE_TFS.flatMap(tf=>sources.map(source=>({tf,source,instrument,proxy})));
  const feeds=item.crypto ? (KRAKEN_ONLY.test(item.symbol)?['Kraken']:/^(KAS|MNT)USDT$/.test(item.symbol)?['KuCoin','OKX']:SOURCES) : ['Yahoo','Yahoo 2'];
  // Metals: Binance gold/silver perp first (24/7, same price Exness/MT5 tracks), then Yahoo spot, Twelve Data, futures proxy.
  const ordered=spot ? (spot.bfut?rank(spot.bfut,['Binance Futures']):[]).concat(rank(spot.yahoo,feeds)).concat(
    options.twelveKey?rank(spot.twelve,['Twelve Data']):[],rank(spot.proxy,feeds,spot.label)) : rank(item.symbol,feeds);
  // Metals with a Binance perp: always perp 15m → 30m → 1h first, then the older feeds as fallback.
  if (!prior || (spot && spot.bfut)) return ordered;
  const successful=ordered.find(v=>v.tf===prior.tf && v.source===prior.source && v.instrument===prior.instrument);
  if(!successful)return ordered;
  const remaining=ordered.filter(v=>v!==successful);
  if(prior.probeDay!==day || prior.twelve!==Boolean(options.twelveKey)) {
    const first=remaining.filter(v=>spot && successful.proxy ? !v.proxy :
      v.tf==='15m' && (!spot || v.source===successful.source || v.source.startsWith('Yahoo')));
    const firstSet=new Set(first);
    return first.concat(successful,remaining.filter(v=>!firstSet.has(v)));
  }
  return [successful].concat(remaining);
}

function marketData_(items, options, now, props) {
  const cached=props.getProperties();
  const day=Utilities.formatDate(new Date(now),IST,'yyyy-MM-dd');
  const tasks = items.map(item => {
    let prior;
    try {prior=JSON.parse(cached['DASH_TF_'+item.symbol]||'null');} catch (_) {prior=null;}
    if (!prior && !SPOT_METALS[item.symbol] && cached['DASH_SOURCE_'+item.symbol]) {
      prior={tf:'15m',source:cached['DASH_SOURCE_'+item.symbol],instrument:item.symbol,probeDay:day,twelve:Boolean(options.twelveKey)};
    }
    return {item,chain:candidates_(item,options,prior,day),errors:[]};
  });
  const minimum=Math.max(210,options.slow+options.lookback+1);
  const budget=now+230000;
  const update={};
  const maxRounds=Math.max(0,...tasks.map(t=>t.chain.length));
  for(let round=0;round<maxRounds;round++){
    const requests=tasks.filter(t=>!t.base && t.chain[round]).map(task=>{
      const candidate=task.chain[round];
      return {task,candidate,request:marketUrl_(candidate.instrument,candidate.source,candidate.tf,now,options)};
    });
    if (!requests.length) continue;
    fetchBatches_(requests,({task,candidate},response,error)=>{
      const {tf,source,instrument,proxy}=candidate;
      try {
        const rows=candleRows_(json_(response,error),source,tf,now,task.item);
        if (rows.length<minimum) throw new Error(rows.length+' valid closed candles; need '+minimum);
        const stale=now-rows[rows.length-1].closeTime>2*TF_MINUTES[tf]*MINUTE;
        if (task.item.crypto && stale) throw new Error('stale candles on a 24/7 market');
        task.base={source,tf,instrument,proxy,quarter:rows,closed:stale};
        update['DASH_TF_'+task.item.symbol]=JSON.stringify({source,tf,instrument,probeDay:day,twelve:Boolean(options.twelveKey)});
      } catch (failure) {
        task.errors.push(source+' '+tf+': '+safeMarketError_(failure,options));
      }
    },budget);
    if(Date.now()>budget)break;
  }
  const completed=tasks.filter(t=>t.base);
  const confirmation=(task,tf)=>({task,tf,request:marketUrl_(task.base.instrument,task.base.source,tf,now,options)});
  const confirmRows=(task,tf,body)=>{
    const base=task.base;
    if(base.source.startsWith('Yahoo')&&TF_MINUTES[tf]>60)task.htfRaw=body;
    const rows=candleRows_(body,base.source,tf,now,task.item);
    if(rows.length<options.slow)throw new Error(rows.length+' HTF candles; need '+options.slow);
    task.result={...base,hour:rows,htf:tf};
  };
  const collect=({task,tf},response,error)=>{
    try{
      confirmRows(task,tf,json_(response,error));
    }catch(failure){task.htfError=tf+': '+safeMarketError_(failure,options);}
  };
  fetchBatches_(completed.map(t=>confirmation(t,{'15m':'1h','30m':'2h','1h':'4h'}[t.base.tf])),collect,budget);
  const retries=completed.filter(t=>!t.result && t.base.tf==='30m');
  retries.filter(t=>t.htfRaw).forEach(task=>{
    try{confirmRows(task,'4h',task.htfRaw);}catch(failure){task.htfError='4h: '+safeMarketError_(failure,options);}
  });
  fetchBatches_(retries.filter(t=>!t.result&&!t.htfRaw).map(t=>confirmation(t,'4h')),collect,budget);
  completed.filter(t=>!t.result).forEach(task=>{task.result={...task.base,hour:[],htf:'',htfError:task.htfError};});
  props.setProperties(update);
  return tasks;
}

function safeMarketError_(failure,options) {
  let message=String(failure.message||failure);
  if(options.twelveKey)message=message.split(options.twelveKey).join('[redacted]');
  return message.replace(/apikey=[^\s&]*/gi,'apikey=[redacted]').slice(0,145);
}

function ema_(values,period) {
  const output = Array(values.length).fill(null);
  if (values.length < period) return output;
  let last = values.slice(0,period).reduce((a,b) => a+b,0)/period;
  output[period-1] = last;
  const k = 2/(period+1);
  for(let i=period;i<values.length;i++) output[i] = last += (values[i]-last)*k;
  return output;
}

function wilders_(values,period) {
  let value = values.slice(0,period).reduce((a,b) => a+b,0)/period;
  for(let i=period;i<values.length;i++) value += (values[i]-value)/period;
  return value;
}

function indicators_(task, options) {
  const data = task.result;
  const candles = data.quarter;
  const close = candles.map(c => c.close);
  const last = close.length-1;
  const fast = ema_(close,options.fast);
  const slow = ema_(close,options.slow);
  const e200 = ema_(close,200)[last];
  const hourly = data.hour.map(c => c.close);
  const hourUp = hourly.length ? ema_(hourly,options.fast).pop() > ema_(hourly,options.slow).pop() : null;
  const up = fast[last] > slow[last];
  let cross = '', ago = '', crossed = '', entryCross = null;
  for(let i=last;i>last-Math.max(3,options.lookback) && i>0;i--) {
    if (slow[i-1] == null) break;
    const side=fast[i]>slow[i]&&fast[i-1]<=slow[i-1]?'Bullish':
      fast[i]<slow[i]&&fast[i-1]>=slow[i-1]?'Bearish':'';
    if (side) {
      if(last-i<options.lookback){cross=side;ago=last-i;crossed=ist_(candles[i].time);}
      if(last-i<=2)entryCross={side,time:candles[i].time,age:last-i};
      break;
    }
  }
  const gains = [], losses = [], tr = [];
  for(let i=1;i<close.length;i++) {
    const diff = close[i]-close[i-1];
    gains.push(Math.max(0,diff)); losses.push(Math.max(0,-diff));
    const c = candles[i];
    tr.push(Math.max(c.high-c.low,Math.abs(c.high-close[i-1]),Math.abs(c.low-close[i-1])));
  }
  const gain = wilders_(gains,14), loss = wilders_(losses,14);
  const rsi = loss === 0 ? (gain === 0 ? 50 : 100) : 100-100/(1+gain/loss);
  const atr = wilders_(tr,14);
  const vols = candles.slice(-21,-1).map(c => c.vol);
  const avg = vols.every(v => v !== null) ? vols.reduce((a,b) => a+b,0)/20 : 0;
  const rescale = task.item.group === 'Forex' || Boolean(SPOT_METALS[task.item.symbol]);
  const volume = !rescale && avg>0 && candles[last].vol !== null ? candles[last].vol/avg : '';
  const distance = close[last]/slow[last]-1;
  const reference = candles.slice(0,-1).reverse().find(c => c.closeTime <= candles[last].closeTime-1440*MINUTE);
  const change = reference ? close[last]/reference.close-1 : '';
  return {item:task.item,source:data.source,tf:data.tf,htf:data.htf,htfError:data.htfError,closed:data.closed,
    proxy:data.proxy,instrument:data.instrument,rescale,price:close[last],fast:fast[last],slow:slow[last],
    e200,up,hourUp,rsi,volume,distance,atr,cross,ago,crossed,change,closeTime:candles[last].closeTime,
    entryCross,entryGap:(fast[last]-slow[last])/slow[last],
    entryPrevGap:(fast[last-1]-slow[last-1])/slow[last-1],entryCandles:candles};
}

// Shared pure rule evaluator for live scans and the later historical replay.
function entryDecision_(row,btc) {
  if(row.closed||row.hourUp===null||row.item.entriesEnabled===false)return {side:0,ready:false};
  const side=row.hourUp===true?1:-1;
  const cross=side>0?'Bullish':'Bearish';
  const alt=row.item.group==='Crypto'&&row.item.symbol!=='BTCUSDT';
  const btcAllows=!alt || (!btc?.closed && btc?.hourUp===(side>0));
  const near=Number.isFinite(row.fast)&&row.fast>0&&Math.abs(row.price/row.fast-1)<=.015+1e-12;
  const rsiOK=side>0?row.rsi>=50&&row.rsi<=70:row.rsi>=30&&row.rsi<=50;
  const regime=Number.isFinite(row.e200)&&side*(row.price-row.e200)>0;
  if(row.entryCross?.side===cross&&row.entryCross.age<=2&&near&&rsiOK&&regime&&btcAllows)
    return {side,ready:false};
  const gap=side*row.entryGap, prior=side*row.entryPrevGap;
  return {side:0,ready:Number.isFinite(gap)&&Number.isFinite(prior)&&gap<=0&&gap>=-.003-1e-12&&gap>prior,
    direction:side>0?'bullish':'bearish'};
}

function entryQuote_(row,fx) {
  const symbol=row.item.symbol;
  const quote=row.item.group==='Stock'?'INR':row.item.group==='Forex'?symbol.replace(/=X$/,'').slice(-3):'USD';
  if(quote==='USD')return {quote,perUsdt:1};
  const rate=fx.get('USD'+quote+'=X');
  return {quote,perUsdt:rate && !rate.closed && rate.price>0?rate.price:null};
}

function buildEntryPlan_(row,side,sizing,fx) {
  const entry=row.price;
  if(!(entry>0)||!Number.isFinite(row.atr)||row.atr<0||!TF_MINUTES[row.tf])return null;
  const recent=row.entryCandles.slice(-10);
  if(recent.length<10)return null;
  const swing=side>0?Math.min(...recent.map(c=>c.low)):Math.max(...recent.map(c=>c.high));
  const rule=sizing.sl||SL_DEFAULT;
  const risk=Math.min(entry*rule.maxPct/100,Math.max(side*(entry-swing),rule.atrMult*row.atr,entry*rule.minPct/100));
  if(!Number.isFinite(risk)||risk<=0)return null;
  const {quote,perUsdt}=entryQuote_(row,fx);
  const qty=sizing.valid&&perUsdt ? sizing.capital*(sizing.risk/100)/(risk/perUsdt) : null;
  const notional=qty===null?null:qty*entry/perUsdt;
  const margin=notional===null?null:notional/sizing.leverage;
  const warning=!sizing.valid?'Sizing unavailable: check Capital, Risk %, and Leverage':
    !perUsdt?'Sizing unavailable: missing USD/'+quote+' exchange rate':
    margin>sizing.capital*.30?'⚠ Margin exceeds 30% of capital':'';
  const sl=entry-side*risk;
  return {side,entry,sl,tp1:entry+side*1.5*risk,tp2:entry+side*2.5*risk,rr:'1:1.5 / 1:2.5',
    qty,margin,notional,leverage:sizing.valid?sizing.leverage:null,warning,timeframe:row.tf,
    openedAt:row.closeTime,validUntil:row.closeTime+3*TF_MINUTES[row.tf]*MINUTE};
}

function advanceEntry_(row,btc,prior,sizing,fx,now) {
  const decision=entryDecision_(row,btc);
  const id=decision.side?[row.tf,row.instrument,row.entryCross.time,decision.side].join(':'):'';
  let current=prior;
  if(current?.status==='pending'){
    const plan=current.plan;
    const sameSeries=row.tf===plan.timeframe&&row.instrument===current.instrument&&row.source===current.source;
    const touch=sameSeries ? row.entryCandles.find(c=>c.closeTime>plan.openedAt&&c.closeTime<=plan.validUntil&&
      c.low<=plan.entry&&c.high>=plan.entry):null;
    if(touch)current={...current,status:'reached',endedAt:touch.closeTime};
    else if(!sameSeries||now>=plan.validUntil)current={...current,status:'expired',endedAt:sameSeries?plan.validUntil:now};
  }
  if(!row.closed&&id&&id!==current?.id&&current?.status!=='pending'){
    const plan=buildEntryPlan_(row,decision.side,sizing,fx);
    if(plan&&plan.validUntil>now)current={id,source:row.source,instrument:row.instrument,status:'pending',plan};
  }
  if(row.closed)return {state:current,view:{signal:'⏸ MARKET CLOSED'}};
  if(row.item.entriesEnabled===false)return {state:current,view:{signal:'⚪ AVOID',warning:'Entries disabled in Watchlist'}};
  if(current?.status==='pending')return {state:current,view:{...current.plan,signal:current.plan.side>0?ENTRY_LABELS.buy:ENTRY_LABELS.sell}};
  if(current&&now-current.endedAt<=3*TF_MINUTES[current.plan.timeframe]*MINUTE)
    return {state:current,view:{...current.plan,signal:ENTRY_LABELS[current.status]}};
  if(decision.ready)return {state:current,view:{signal:ENTRY_LABELS.ready,warning:'EMA gap narrowing toward a '+decision.direction+' cross'}};
  return {state:current,view:{signal:[ACTIONS[3],ACTIONS[4]].includes(row.action)?'⚪ AVOID':'🟡 WAIT'}};
}

function attachEntries_(rows,btc,results,sizing,props,now) {
  const fx=new Map(results.filter(r=>r.item.group==='Forex').map(r=>[r.item.symbol,r]));
  const saved=props.getProperties();
  const updates={};
  for(const row of rows){
    const key='DASH_ENTRY_'+row.item.symbol;
    let prior=null;
    try{prior=JSON.parse(saved[key]||'null');}catch(error){console.log('Ignoring unreadable entry state for '+row.item.symbol);}
    const result=advanceEntry_(row,btc,prior,sizing,fx,now);
    row.entryPlan=result.view;
    row.entryState=result.state;
    if(result.state&&result.state!==prior)updates[key]=JSON.stringify(result.state);
  }
  return updates;
}

function entryCounts_(rows) {
  return Object.fromEntries(Object.entries(ENTRY_LABELS).map(([key,label])=>
    [key,rows.filter(row=>row.entryPlan?.signal===label).length]));
}

function score_(row,btc) {
  let score = 0;
  const reasons = [];
  if (row.closed) return Object.assign(row,{score:'',action:'',reason:'Market closed · last closed '+row.tf+' candle',stop:''});
  const distance = Math.abs(row.distance);
  if (row.up) score += 25;
  if (row.hourUp) score += 20;
  if (row.price > row.e200) score += 15;
  if (row.cross === 'Bullish') { score += 15; reasons.push('Fresh '+row.tf+' cross (' + row.ago + ' ago)'); }
  if (row.rsi >= 50 && row.rsi <= 68) score += 10;
  if (typeof row.volume === 'number' && row.volume >= 1.3) score += 10;
  if (distance < .02) score += 5;
  if (row.rsi > 75) { score -= 15; reasons.unshift('Overbought RSI ' + Math.round(row.rsi)); }
  if (distance > .04) { score -= 10; reasons.unshift('Extended ' + (distance*100).toFixed(1) + '% from EMA'); }
  if (btc && btc.hourUp===false && row.item.group === 'Crypto' && row.item.symbol !== 'BTCUSDT') {
    score -= 15; reasons.push('BTC HTF bearish');
  }
  if (row.cross === 'Bearish') reasons.unshift('Fresh bearish '+row.tf+' cross');
  reasons.push(row.hourUp===null?'HTF unavailable':row.htf+(row.hourUp?' bullish':' bearish'));
  if (typeof row.volume === 'number' && row.volume >= 1.3) reasons.push('volume ' + row.volume.toFixed(1) + 'x');
  row.score = Math.round(Math.min(100,Math.max(0,row.rescale?score*100/90:score)));
  const index = row.cross === 'Bearish' && row.hourUp===false ? 4 : row.score>=80?0:row.score>=60?1:row.score>=40?2:row.score>=20?3:4;
  row.action = ACTIONS[index];
  row.reason = reasons.join(', ');
  row.stop = index < 2 && row.price-1.5*row.atr > 0 ? row.price-1.5*row.atr : '';
  return row;
}

function runScan() {
  const start = Date.now();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) { console.log('Skipped scan: another update holds the lock'); return; }
  try {
    const book = book_();
    const settings = readOptions_(book);
    const items = watchlist_(book);
    const scanItems = items.some(item => item.symbol === 'BTCUSDT') || !items.some(item => item.group === 'Crypto') ?
      items : items.concat([{symbol:'BTCUSDT',crypto:true,group:'Crypto',reference:true}]);
    const props = PropertiesService.getScriptProperties();
    const tasks = marketData_(scanItems,settings,start,props);
    const results = [], errors = [];
    tasks.forEach(task => {
      try {
        if (!task.result) throw new Error(task.errors.join(' | '));
        results.push(indicators_(task,settings));
      } catch(error) {
        if (!task.item.reference) errors.push({item:task.item,error:error.message});
      }
    });
    const btc = results.find(row => row.item.symbol === 'BTCUSDT');
    const rows = results.filter(row => !row.item.reference).map(row => score_(row,btc))
      .sort((a,b) => Number(b.score!== '')-Number(a.score!== '') || b.score-a.score || a.item.symbol.localeCompare(b.item.symbol));
    if (btc && btc.item.reference) score_(btc,btc);
    const entryUpdates=attachEntries_(rows,btc,results,settings.entrySizing,props,Date.now());
    writeSignals_(book,rows,errors,start,settings);
    SpreadsheetApp.flush();
    if(Object.keys(entryUpdates).length)props.setProperties(entryUpdates);
    writeDashboard_(book,rows,btc,errors,start,settings,readFear_());
    let events=null;
    try {
      const stats=journalTick_(book,rows,tasks,settings,start);
      events=stats.events;
      renderJournalDashboard_(book);
      console.log('JOURNAL '+stats.total+' signals; '+stats.closed+' completed; '+stats.open+' open; '+stats.unfilled+' unfilled.');
    } catch (error) {
      console.error('JOURNAL update failed: '+safeMarketError_(error,settings));
      book.toast('Signal scan saved. Journal update needs attention.','TradeRiDE Scanner');
    }
    sendAlerts_(rows,settings,props);
    try { publishChannel_(events,settings,props); }
    catch (error) { console.error('Telegram channel publish failed: '+safeMarketError_(error,settings)); }
    const timeLeft=330000-(Date.now()-start);
    if(timeLeft>20000){
      const cloud=cloudSync_(book,Math.min(60000,timeLeft-15000));
      if(cloud.configured)console.log('CLOUD sent '+JSON.stringify(cloud.sent)+'; errors '+cloud.errors);
    } else console.log('CLOUD sync skipped this run (time limit); rows stay queued.');
    const seconds = (Date.now()-start)/1000;
    book.getSheetByName('Dashboard').getRange('A3:F3').setValue(
      'Scan: ' + rows.length + ' OK / ' + errors.length + ' errors · ' + seconds.toFixed(1) + ' seconds');
    console.log('SCAN ' + seconds.toFixed(1) + ' seconds; ' + rows.length + ' OK, ' + errors.length + ' errors. ' +
      errors.map(row => row.item.symbol + ': ' + row.error).join(' | '));
    const counts=entryCounts_(rows);
    console.log('ENTRY: BUY NOW '+counts.buy+'; SELL NOW '+counts.sell+'; GET READY '+counts.ready+
      '; REACHED '+counts.reached+'; EXPIRED '+counts.expired);
    book.toast(rows.length + ' OK · ' + errors.length + ' errors · ' + seconds.toFixed(1) + 's','EMA Scanner');
  } finally { lock.releaseLock(); }
}

function writeSignals_(book,rows,errors,start,options) {
  const sheet = book.getSheetByName('Signals');
  if (sheet.getFilter()) sheet.getFilter().remove();
  sheet.clear();
  const headers=HEADERS.concat(ENTRY_HEADERS);
  if(sheet.getMaxColumns()<headers.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),headers.length-sheet.getMaxColumns());
  const timestamp = ist_(start);
  headers[3] = 'EMA ' + options.fast; headers[4] = 'EMA ' + options.slow;
  headers[10] = 'Distance EMA ' + options.slow;
  const values = rows.map(r => {
    const source=r.source+(r.proxy?' · '+r.instrument:r.item.symbol==='TONUSDT'?' · GRAMUSDT':'');
    const status=r.closed?'⏸ MARKET CLOSED'+(r.proxy?' | '+r.proxy:''):r.proxy||'OK - '+source;
    const p=r.entryPlan||{};
    return [r.item.symbol,r.item.group,r.price,r.fast,r.slow,r.e200,r.up?TREND_UP:TREND_DOWN,
      r.hourUp===null?'':r.hourUp?TREND_UP:TREND_DOWN,r.rsi,r.volume,r.distance,r.atr,r.stop,r.cross,r.ago,r.crossed,r.change,
      r.score,r.action,r.reason,timestamp,status+(r.htfError?' | HTF unavailable: '+r.htfError:''),
      r.tf,source,SPOT_METALS[r.item.symbol]?.name||'',r.htf,ist_(r.closeTime),p.signal||'',
      p.entry??'',p.sl??'',p.tp1??'',p.tp2??'',p.rr||'',p.qty??'',p.margin??'',p.validUntil?ist_(p.validUntil):'',
      p.notional??'',p.leverage??'',p.warning||''];
  });
  errors.forEach(e => {
    const row = Array(headers.length).fill('');
    row[0]=e.item.symbol; row[1]=e.item.group; row[20]=timestamp; row[21]='ERROR: ' + e.error;
    row[24]=SPOT_METALS[e.item.symbol]?.name||'';
    values.push(row);
  });
  const needed = values.length+1;
  if (sheet.getMaxRows()<needed) sheet.insertRowsAfter(sheet.getMaxRows(),needed-sheet.getMaxRows());
  sheet.getRange(1,1,needed,headers.length).setValues([headers].concat(values)).setFontSize(11);
  sheet.getRange(1,18).setNote(LOGIC);
  sheet.getRange(1,28).setNote(ENTRY_NOTE);
  header_(sheet.getRange(1,1,1,headers.length)).setWrap(true);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(1);
  sheet.setRowHeight(1,38);
  if (needed>1) {
    const n = needed-1;
    const fmts=values.map(v=>[priceFmt_(v[2])]);
    [3,4,5,6,12,13,29,30,31,32].forEach(col => sheet.getRange(2,col,n,1).setNumberFormats(fmts));
    sheet.getRange(2,34,n,1).setNumberFormat('0.########');
    [35,37].forEach(col=>sheet.getRange(2,col,n,1).setNumberFormat('0.00 "USDT"'));
    sheet.getRange(2,38,n,1).setNumberFormat('0.##"x"');
    [11,17].forEach(col => sheet.getRange(2,col,n,1).setNumberFormat('0.00%'));
    sheet.getRange(2,9,n,1).setNumberFormat('0.0');
    sheet.getRange(2,10,n,1).setNumberFormat('0.00"x"');
    sheet.getRange(2,7,n,13).setHorizontalAlignment('center');
    sheet.getRange(1,1,needed,headers.length).createFilter();
    sheet.setRowHeights(2,n,26);
    const area = sheet.getRange(2,1,n,headers.length);
    const trend = sheet.getRange(2,7,n,2);
    const band=sheet.getRange(2,28,n,1);
    const entryColors={[ENTRY_LABELS.buy]:'#00e676',[ENTRY_LABELS.sell]:'#ff8398',[ENTRY_LABELS.ready]:'#ffec8a',
      [ENTRY_LABELS.expired]:'#d5dde9',[ENTRY_LABELS.reached]:'#bde1f7'};
    sheet.setConditionalFormatRules([
      ...Object.entries(entryColors).map(([label,color])=>SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(label)
        .setBackground(color).setBold(true).setRanges([band]).build()),
      ...[TREND_UP,TREND_DOWN].map((t,i) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t)
        .setFontColor(i?'#aa1720':'#075e2e').setBold(true).setRanges([trend]).build()),
      ...ACTIONS.map((action,i) => SpreadsheetApp.newConditionalFormatRule()
        .whenFormulaSatisfied('=$S2="' + action + '"').setBackground(COLORS[i]).setRanges([area]).build())
    ]);
    // Use direct backgrounds so trend and row formatting also combine on clients that stop after one rule.
    sheet.getRange(2,1,n,headers.length).setBackgrounds(values.map(row => {
      const colors=Array(headers.length).fill(COLORS[ACTIONS.indexOf(row[18])]||'#ffffff');
      colors[27]=entryColors[row[27]]||'#f2f4f8';
      return colors;
    }));
    band.setFontWeight('bold').setHorizontalAlignment('center');
  } else sheet.setConditionalFormatRules([]);
  [115,88,100,92,92,92,110,110,74,90,100,92,105,92,78,158,94,76,175,370,158,400,62,140,125,65,168,148,95,95,95,95,121,110,115,170,121,78,310]
    .forEach((width,i) => sheet.setColumnWidth(i+1,width));
}

function installJournal() {
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book=book_();
    const sheet=journalSheet_(book);
    formatJournalIntro_(sheet);
    if(sheet.getLastRow()===JOURNAL_HEADER_ROW)writeJournalSummary_(sheet,journalStats_([]));
    renderJournalDashboard_(book);
    SpreadsheetApp.flush();
  } finally {lock.releaseLock();}
}

function journalSheet_(book) {
  let sheet=book.getSheetByName(JOURNAL_SHEET);
  if(!sheet){
    const legacy=book.getSheetByName(JOURNAL_LEGACY_SHEET);
    sheet=legacy?legacy.setName(JOURNAL_SHEET):book.insertSheet(JOURNAL_SHEET);
  }
  if(sheet.getRange(JOURNAL_HEADER_ROW,1).getValue()===JOURNAL_COLUMNS[0]){
    upgradeJournalHeaders_(sheet);
    return sheet;
  }
  if(sheet.getLastRow()>0)throw new Error('Existing Journal has a different layout; no rows were overwritten.');
  sheet.setHiddenGridlines(true);
  sheet.setFrozenRows(JOURNAL_HEADER_ROW);
  sheet.setFrozenColumns(2);
  sheet.setTabColor('#24624f');
  formatJournalIntro_(sheet);
  header_(sheet.getRange(JOURNAL_HEADER_ROW,1,1,JOURNAL_COLUMNS.length)).setValues([JOURNAL_COLUMNS]).setWrap(true);
  sheet.setRowHeight(JOURNAL_HEADER_ROW,34);
  [155,128,70,98,108,100,100,100,75,335,153,95,156,100,122,155,155,118,102,230,165,105,242]
    .forEach((width,index)=>sheet.setColumnWidth(index+1,width));
  sheet.hideColumns(18,5);
  const statuses={'AWAITING ENTRY':'#fff0a1',OPEN:'#d9ecfb','TP1 HIT':'#b8efcf','TP2 HIT':'#91e8bc','SL HIT':'#ffd9da',
    'EXPIRED (48h)':'#e5e7eb','ENTRY EXPIRED':'#e5e7eb'};
  const statusCells=sheet.getRange(JOURNAL_HEADER_ROW+1,11,sheet.getMaxRows()-JOURNAL_HEADER_ROW,1);
  sheet.setConditionalFormatRules(Object.entries(statuses).map(([status,color])=>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(status).setBackground(color).setBold(true).setRanges([statusCells]).build()));
  return sheet;
}

// Phase F upgrade: writes only the new header cells (X13 onward) and intro text; trade rows are untouched.
function upgradeJournalHeaders_(sheet) {
  const from=J.qty+1, count=JOURNAL_COLUMNS.length-J.qty;
  if(sheet.getMaxColumns()<JOURNAL_COLUMNS.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),JOURNAL_COLUMNS.length-sheet.getMaxColumns());
  if(sheet.getRange(JOURNAL_HEADER_ROW,JOURNAL_COLUMNS.length).getValue()===JOURNAL_COLUMNS[JOURNAL_COLUMNS.length-1])return;
  header_(sheet.getRange(JOURNAL_HEADER_ROW,from,1,count)).setValues([JOURNAL_COLUMNS.slice(J.qty)]).setWrap(true);
  [95,70,110,90,140,110,140,90,100,90,110,230,130].forEach((w,i)=>sheet.setColumnWidth(from+i,w));
  sheet.getRange(JOURNAL_HEADER_ROW+1,J.hash+1,sheet.getMaxRows()-JOURNAL_HEADER_ROW,1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP).setFontFamily('Roboto Mono');
  formatJournalIntro_(sheet);
}

function formatJournalIntro_(sheet) {
  sheet.getRange('A2:B3').clearContent();
  sheet.getRange('A2').setValue('TradeRiDE System Trades · System (paper)').setFontSize(14).setFontWeight('bold').setFontColor(NAVY);
  sheet.getRange('A2:N2').setBorder(null,null,true,null,null,null,'#7891aa',SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange('A3').setValue('Every BUY NOW / SELL NOW is recorded automatically (paper, not real money). Entry, SL, TPs and the record hash never change; every change is written to the Audit Log.');
  sheet.getRange('A10:C11').setValues([
    ['Model','','Paper entry on a later candle touch. Exit model and fee from Settings (50/50: half at TP1 + SL to entry, rest at TP2). SL first if SL and a target share a candle.'],
    ['Results','','Win rate uses completed, filled plans. An unfilled entry has no R.']
  ]).setWrapStrategy(SpreadsheetApp.WrapStrategy.OVERFLOW);
  sheet.getRange('C10:C11').setFontColor('#4a6177').setFontStyle('italic');
  sheet.setRowHeights(10,2,25);
}

// model: exit model for System Trades; omitted (backtest replay) = legacy rule (full exit at the first target hit).
function journalSignal_(row,model) {
  const state=row.entryState;
  if(row.closed||!state||state.status!=='pending')return null;
  const p=state.plan;
  const id=row.item.symbol+'|'+state.id;
  const num=v=>Number.isFinite(v)?v:'';
  const record=[new Date(p.openedAt),row.item.symbol,p.timeframe,p.side>0?'BUY NOW':'SELL NOW',p.entry,p.sl,p.tp1,p.tp2,
    row.score,row.reason,'AWAITING ENTRY','','','',state.source,'',new Date(p.validUntil),state.instrument,row.item.group,
    id,new Date(p.openedAt),p.entry,'',num(p.qty),num(p.leverage),num(p.notional),model||'','','','','','','',''];
  record.push(model?systemRecordHash_(record):'','');
  return record;
}

function journalSourceKey_(source,instrument,tf) {
  return [source,instrument,tf].join('|');
}

function journalUpdate_(record,candles,now,trade) {
  if(EXIT_MODELS.includes(record[J.model]))return systemTradeUpdate_(record,candles,now,trade||{fee:0});
  const next=record.slice();
  const phase=record[10];
  if(phase!=='AWAITING ENTRY'&&phase!=='OPEN')return next;
  const signalTime=+record[0], validUntil=+record[16];
  let fillTime=record[15]?+record[15]:null;
  let checked=+record[20]||signalTime, last=record[21];
  const side=record[3]==='BUY NOW'?1:-1, entry=record[4], stop=record[5], tp1=record[6], tp2=record[7];
  const interval=TF_MINUTES[record[2]]*MINUTE, risk=Math.abs(entry-stop);
  const continuous=record[18]==='Crypto'||record[1]==='PAXGUSDT';
  const finish=(status,at,result)=>{
    next[10]=status;next[11]=result;next[12]=new Date(at);next[13]=(at-signalTime)/3600000;
  };
  if(!candles?.length){next[22]='Original feed unavailable';return next;}
  next[22]='';
  for(const bar of candles){
    if(bar.closeTime<=checked||bar.closeTime>now)continue;
    const deadline=fillTime?fillTime+48*3600000:validUntil;
    if(bar.closeTime>deadline)break;
    if(continuous&&bar.closeTime-checked>interval+1000){
      next[22]='Missing closed candles from original feed';break;
    }
    checked=bar.closeTime;
    last=bar.close;
    const newlyFilled=!fillTime;
    if(newlyFilled){
      if(bar.low>entry||bar.high<entry)continue;
      fillTime=bar.closeTime;
      next[10]='OPEN';next[15]=new Date(fillTime);
    }
    const hitSL=side>0?bar.low<=stop:bar.high>=stop;
    const hitTP2=side>0?bar.high>=tp2:bar.low<=tp2;
    const hitTP1=side>0?bar.high>=tp1:bar.low<=tp1;
    if(hitSL){finish('SL HIT',bar.closeTime,-1);break;}
    if(!newlyFilled&&hitTP2){finish('TP2 HIT',bar.closeTime,2.5);break;}
    if(!newlyFilled&&hitTP1){finish('TP1 HIT',bar.closeTime,1.5);break;}
  }
  next[20]=new Date(checked);
  next[21]=last;
  if(next[10]!=='AWAITING ENTRY'&&next[10]!=='OPEN')return next;
  const deadline=fillTime?fillTime+48*3600000:validUntil;
  if(now<deadline||next[22])return next;
  if(continuous&&checked<deadline){
    next[22]='Waiting for closed candle at cutoff';
    return next;
  }
  if(!fillTime)finish('ENTRY EXPIRED',deadline,'');
  else if(risk>0&&Number.isFinite(last))finish('EXPIRED (48h)',deadline,side*(last-entry)/risk);
  return next;
}

// Phase F exit models. Same fill rule as the legacy journal; TP only on a candle after the fill candle;
// SL first when SL and a target share a candle. 50/50: half at TP1, stop moves to entry, rest at TP2.
function systemTradeUpdate_(record,candles,now,trade) {
  const next=record.slice();
  const phase=record[10];
  if(phase!=='AWAITING ENTRY'&&phase!=='OPEN')return next;
  const model=record[J.model], signalTime=+record[0], validUntil=+record[16];
  const side=record[3]==='BUY NOW'?1:-1, entry=record[4], stop0=record[5], tp1=record[6], tp2=record[7];
  const risk=Math.abs(entry-stop0), interval=TF_MINUTES[record[2]]*MINUTE;
  const continuous=record[18]==='Crypto'||record[1]==='PAXGUSDT';
  let fillTime=record[15]?+record[15]:null, tp1Time=record[J.tp1Time]?+record[J.tp1Time]:null;
  let checked=+record[20]||signalTime, last=record[21];
  const close=(status,at,legs)=>{
    // legs: [[portion, exitPrice]]; R is gross, before fees.
    const r=legs.reduce((sum,[portion,price])=>sum+portion*side*(price-entry)/risk,0);
    next[10]=status;next[11]=Math.round(r*1000)/1000;next[12]=new Date(at);next[13]=(at-signalTime)/3600000;
    next[J.exitPrice]=legs.reduce((sum,[portion,price])=>sum+portion*price,0)/legs.reduce((sum,[portion])=>sum+portion,0);
    next[J.exitTime]=new Date(at);next[J.duration]=fillTime?(at-fillTime)/3600000:'';
    Object.assign(next,tradePnl_(next,legs,trade));
  };
  if(!candles?.length){next[22]='Original feed unavailable';return next;}
  next[22]='';
  for(const bar of candles){
    if(bar.closeTime<=checked||bar.closeTime>now)continue;
    const deadline=fillTime?fillTime+48*3600000:validUntil;
    if(bar.closeTime>deadline)break;
    if(continuous&&bar.closeTime-checked>interval+1000){next[22]='Missing closed candles from original feed';break;}
    checked=bar.closeTime;last=bar.close;
    const newlyFilled=!fillTime;
    if(newlyFilled){
      if(bar.low>entry||bar.high<entry)continue;
      fillTime=bar.closeTime;next[10]='OPEN';next[15]=new Date(fillTime);
    }
    const stop=tp1Time&&model==='50/50'?entry:stop0;
    const hit=level=>side>0?bar.high>=level:bar.low<=level;
    const hitStop=side>0?bar.low<=stop:bar.high>=stop;
    if(hitStop){
      if(tp1Time)close('TP1 HIT',bar.closeTime,[[.5,tp1],[.5,entry]]);
      else close('SL HIT',bar.closeTime,[[1,stop0]]);
      break;
    }
    if(newlyFilled)continue;
    if(model==='Full TP1'&&hit(tp1)){close('TP1 HIT',bar.closeTime,[[1,tp1]]);break;}
    if(model==='Full TP2'&&hit(tp2)){close('TP2 HIT',bar.closeTime,[[1,tp2]]);break;}
    if(model==='50/50'){
      if(hit(tp2)){if(!tp1Time){tp1Time=bar.closeTime;next[J.tp1Time]=new Date(tp1Time);}close('TP2 HIT',bar.closeTime,[[.5,tp1],[.5,tp2]]);break;}
      if(!tp1Time&&hit(tp1)){tp1Time=bar.closeTime;next[J.tp1Time]=new Date(tp1Time);}
    }
  }
  next[20]=new Date(checked);next[21]=last;
  if(next[10]!=='AWAITING ENTRY'&&next[10]!=='OPEN')return next;
  const deadline=fillTime?fillTime+48*3600000:validUntil;
  if(now<deadline||next[22])return next;
  if(continuous&&checked<deadline){next[22]='Waiting for closed candle at cutoff';return next;}
  if(!fillTime){next[10]='ENTRY EXPIRED';next[11]='';next[12]=new Date(deadline);next[13]=(deadline-signalTime)/3600000;return next;}
  if(risk>0&&Number.isFinite(last))close('EXPIRED (48h)',deadline,tp1Time&&model==='50/50'?[[.5,tp1],[.5,last]]:[[1,last]]);
  return next;
}

// USDT P&L for a closed record. Qty from the plan; if missing (rows logged before Phase F), from Settings capital x risk %.
// usdPerUnit converts quote currency (INR/JPY) to USDT using the plan's own notional.
function tradePnl_(record,legs,trade) {
  const entry=record[4], risk=Math.abs(record[4]-record[5]), side=record[3]==='BUY NOW'?1:-1;
  let qty=Number(record[J.qty]), notional=Number(record[J.notional]);
  let usdPerUnit=qty>0&&notional>0?notional/(qty*entry):null;
  if(!(qty>0)&&trade.sizing?.valid&&risk>0&&(record[18]==='Crypto'||record[1]==='PAXGUSDT')){
    qty=trade.sizing.capital*(trade.sizing.risk/100)/risk;usdPerUnit=1;
  }
  if(!(qty>0)||!usdPerUnit)return {[J.pnl]:'',[J.fees]:'',[J.net]:''};
  const gross=legs.reduce((sum,[portion,price])=>sum+portion*qty*side*(price-entry),0)*usdPerUnit;
  const turnover=(qty*entry+legs.reduce((sum,[portion,price])=>sum+portion*qty*price,0))*usdPerUnit;
  const fees=turnover*(trade.fee||0)/100;
  const round=v=>Math.round(v*100)/100;
  return {[J.qty]:qty,[J.pnl]:round(gross),[J.fees]:round(fees),[J.net]:round(gross-fees)};
}

function formatTradeColumns_(sheet,row,count) {
  sheet.getRange(row,J.qty+1,count,1).setNumberFormat('0.######');
  [J.tp1Time,J.exitTime].forEach(i=>sheet.getRange(row,i+1,count,1).setNumberFormat('yyyy-mm-dd hh:mm'));
  sheet.getRange(row,J.exitPrice+1,count,1).setNumberFormat('[>=1]0.0000;[>=0.0001]0.00000;0.00000000');
  [J.notional,J.duration,J.pnl,J.fees,J.net].forEach(i=>sheet.getRange(row,i+1,count,1).setNumberFormat('0.00'));
}

function journalStats_(records) {
  const closed=records.filter(row=>Number.isFinite(row[11]));
  const aggregate=rows=>{
    const scored=rows.filter(row=>Number.isFinite(row[11]));
    const totalR=scored.reduce((sum,row)=>sum+row[11],0);
    return {total:rows.length,closed:scored.length,win_rate:scored.length?scored.filter(row=>row[11]>0).length/scored.length:null,
      avg_r:scored.length?totalR/scored.length:null,total_r:totalR};
  };
  const bySymbol=new Map();
  closed.forEach(row=>bySymbol.set(row[1],(bySymbol.get(row[1])||0)+row[11]));
  const ranked=[...bySymbol].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const pair=entry=>entry?{symbol:entry[0],total_r:entry[1]}:null;
  return {...aggregate(records),open:records.filter(row=>['OPEN','AWAITING ENTRY'].includes(row[10])).length,
    unfilled:records.filter(row=>row[10]==='ENTRY EXPIRED').length,best:pair(ranked[0]),worst:pair(ranked[ranked.length-1]),
    by_timeframe:BASE_TFS.map(tf=>({timeframe:tf,...aggregate(records.filter(row=>row[2]===tf))}))};
}

function writeJournalSummary_(sheet,stats) {
  const defaultMissing=value=>value??'—';
  header_(sheet.getRange('A5:G5')).setValues([['Signals','Open','Completed','Win Rate','Avg R','Total R','Unfilled']]);
  sheet.getRange('A6:G6').setValues([[stats.total,stats.open,stats.closed,defaultMissing(stats.win_rate),
    defaultMissing(stats.avg_r),stats.total_r,stats.unfilled]]).setBackground('#e5f3ed').setFontWeight('bold');
  sheet.getRange('D6').setNumberFormat('0.0%');
  sheet.getRange('E6:F6').setNumberFormat('0.00');
  sheet.getRange('A8:D9').setValues([['Best by total R',stats.best?.symbol||'—',stats.best?.total_r??'—',''],
    ['Worst by total R',stats.worst?.symbol||'—',stats.worst?.total_r??'—','']]);
  sheet.getRange('C8:C9').setNumberFormat('0.00');
  header_(sheet.getRange('H5:M5')).setValues([['TF','Signals','Completed','Win Rate','Avg R','Total R']]);
  sheet.getRange('H6:M8').setValues(stats.by_timeframe.map(r=>[r.timeframe,r.total,r.closed,
    defaultMissing(r.win_rate),defaultMissing(r.avg_r),r.total_r]));
  sheet.getRange('K6:K8').setNumberFormat('0.0%');
  sheet.getRange('L6:M8').setNumberFormat('0.00');
}

function journalTick_(book,rows,tasks,options,start) {
  const sheet=journalSheet_(book);
  const rowCount=Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW);
  const first=JOURNAL_HEADER_ROW+1;
  const existing=rowCount?sheet.getRange(first,1,rowCount,JOURNAL_COLUMNS.length).getValues():[];
  const known=new Set(existing.map(r=>r[19]).filter(Boolean));
  const created=[], audit=rowCount?backfillRecordHashes_(sheet,existing,first):[], closedNow=[];
  for(const row of rows){
    const r=journalSignal_(row,options.trade.model);
    if(r&&!known.has(r[19])){known.add(r[19]);created.push(r);}
  }
  // Save newly created trades before looking up older open positions.
  if(created.length){
    const row=first+rowCount;
    if(row+created.length-1>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),row+created.length-1-sheet.getMaxRows());
    sheet.getRange(row,1,created.length,JOURNAL_COLUMNS.length).setValues(created);
    [1,13,16,17,21].forEach(col=>sheet.getRange(row,col,created.length,1).setNumberFormat('yyyy-mm-dd hh:mm'));
    [5,6,7,8,22].forEach(col=>sheet.getRange(row,col,created.length,1)
      .setNumberFormat('[>=1]0.0000;[>=0.0001]0.00000;0.00000000'));
    [12,14].forEach(col=>sheet.getRange(row,col,created.length,1).setNumberFormat('0.00'));
    formatTradeColumns_(sheet,row,created.length);
    SpreadsheetApp.flush();
    created.forEach(r=>audit.push([r[19],BOOK_SYSTEM,'(created)','',r[3]+' '+r[1]+' '+r[2]+' · entry '+r[4]+' · SL '+r[5]+
      ' · TP1 '+r[6]+' · TP2 '+r[7]+' · model '+r[J.model]+' · hash '+r[J.hash],'scan']));
  }
  const prices=new Map();
  tasks.forEach(t=>{
    const r=t.result;
    if(r?.quarter?.length)prices.set(journalSourceKey_(r.source,r.instrument,r.tf),r.quarter);
  });
  const open=existing.map((record,index)=>({record,index})).filter(({record:r})=>
    r[19]&&['OPEN','AWAITING ENTRY'].includes(r[10]));
  const absent=new Map();
  const now=start;
  for(const {record:r} of open){
    const [source,instrument,tf]=[r[14],r[17],r[2]];
    const key=journalSourceKey_(source,instrument,tf);
    if(prices.has(key)||absent.has(key)||!BASE_TFS.includes(tf)||
      !SOURCES.concat(['Kraken','Yahoo','Yahoo 2','Twelve Data']).includes(source)||
      !/^[A-Z0-9.=/\-]{1,28}$/.test(instrument)||(source==='Twelve Data'&&!options.twelveKey))continue;
    absent.set(key,{key,source,tf,group:r[18],request:marketUrl_(instrument,source,tf,now,options)});
  }
  fetchBatches_([...absent.values()],(job,response,issue)=>{
    try{prices.set(job.key,candleRows_(json_(response,issue),job.source,job.tf,now,{group:job.group}));}
    catch(e){console.log('Journal original feed unavailable: '+safeMarketError_(e,options));}
  },start+255000);
  const changed=[];
  for(const {record,index} of open){
    const key=journalSourceKey_(record[14],record[17],record[2]);
    // Rows logged before Phase F have no exit model; while still open they follow the current Settings model.
    const current=record[J.model]?record:Object.assign(record.slice(),{[J.model]:options.trade.model});
    const updated=journalUpdate_(current,prices.get(key),now,{...options.trade,sizing:options.entrySizing});
    if(updated.some((value,i)=>value instanceof Date ? +value!==+record[i] : value!==record[i])){
      audit.push(...auditDiff_(record[19],BOOK_SYSTEM,JOURNAL_COLUMNS,record,updated,'scan',AUDIT_QUIET));
      if(FINAL_STATUSES.includes(updated[10]))closedNow.push(updated);
      updated[J.synced]='';
      existing[index]=updated;changed.push(index);
    }
  }
  // Update consecutive changed rows together and leave historic rows intact.
  for(let a=0;a<changed.length;){
    let b=a+1;
    while(b<changed.length&&changed[b]===changed[b-1]+1)b++;
    const at=changed[a],end=changed[b-1]+1;
    sheet.getRange(first+at,11,end-at,JOURNAL_COLUMNS.length-10).setValues(existing.slice(at,end).map(row=>row.slice(10)));
    formatTradeColumns_(sheet,first+at,end-at);
    a=b;
  }
  auditAppend_(book,audit);
  const stats=journalStats_(existing.concat(created).filter(r=>r[19]));
  writeJournalSummary_(sheet,stats);
  stats.events={created,closed:closedNow};
  return stats;
}

function renderJournalDashboard_(book) {
  const sheet=book.getSheetByName('Dashboard');
  if(sheet.getRange('A47').getValue()!=='SIGNAL JOURNAL'){
    dashboardBand_(sheet,'A47:F47','SIGNAL JOURNAL');
    header_(sheet.getRange('A48:F48')).setValues([['Signals','Open','Closed','Win Rate','Avg R','Total R']]);
    sheet.getRange('A49:F49').setFormulas([["='System Trades'!"+'A6',"='System Trades'!"+'B6',"='System Trades'!"+'C6',"='System Trades'!"+'D6',"='System Trades'!"+'E6',"='System Trades'!"+'F6']])
      .setBackground('#e5f3ed').setFontWeight('bold');
    sheet.getRange('D49').setNumberFormat('0.0%');
    sheet.getRange('E49:F49').setNumberFormat('0.00');
    sheet.getRange('A51:C52').setFormulas([["='System Trades'!"+'A8',"='System Trades'!"+'B8',"='System Trades'!"+'C8'],
      ["='System Trades'!"+'A9',"='System Trades'!"+'B9',"='System Trades'!"+'C9']]);
    sheet.getRange('C51:C52').setNumberFormat('0.00');
    header_(sheet.getRange('A54:F54')).setValues([['TF','Signals','Closed','Win Rate','Avg R','Total R']]);
    sheet.getRange('A55:F57').setFormulas([6,7,8].map(row=>['H','I','J','K','L','M'].map(col=>"='System Trades'!"+''+col+row)));
    sheet.getRange('D55:D57').setNumberFormat('0.0%');
    sheet.getRange('E55:F57').setNumberFormat('0.00');
    sheet.setRowHeights(47,11,29);
  }
}

function journalSummaryJson_(book) {
  const sheet=book.getSheetByName(JOURNAL_SHEET)||book.getSheetByName(JOURNAL_LEGACY_SHEET);
  if(!sheet||sheet.getRange(JOURNAL_HEADER_ROW,1).getValue()!==JOURNAL_COLUMNS[0])return null;
  const cells=sheet.getRange('A5:M9').getValues();
  const totals=cells[1];
  const numeric=value=>Number.isFinite(value)?value:null;
  const symbolResult=row=>row[1]&&Number.isFinite(row[2])?{symbol:row[1],total_r:row[2]}:null;
  return {total:numeric(totals[0]),open:numeric(totals[1]),closed:numeric(totals[2]),
    win_rate:numeric(totals[3]),avg_r:numeric(totals[4]),total_r:numeric(totals[5]),unfilled:numeric(totals[6]),
    best:symbolResult(cells[3]),worst:symbolResult(cells[4]),
    by_timeframe:cells.slice(1,4).map(row=>({timeframe:row[7],total:numeric(row[8]),closed:numeric(row[9]),
      win_rate:numeric(row[10]),avg_r:numeric(row[11]),total_r:numeric(row[12])})),
    trades:journalTradesJson_(sheet)};
}

// Completed journal trades in result-time order (Performance tab equity curve). Latest 1,000 only.
function journalTradesJson_(sheet) {
  const count=Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW);
  if(!count)return [];
  const rows=sheet.getRange(JOURNAL_HEADER_ROW+1,1,count,13).getValues();
  return rows.filter(r=>r[1]&&Number.isFinite(r[11])&&r[12] instanceof Date)
    .sort((a,b)=>a[12]-b[12]).slice(-1000)
    .map(r=>({time:tradeRideDate_(r[12]),symbol:String(r[1]),timeframe:String(r[2]),side:r[3]==='SELL NOW'?'sell':'buy',
      status:String(r[10]),r:Math.round(r[11]*1000)/1000}));
}

// Backtest tab as JSON: totals plus one row per symbol. Outcome data is not sent.
function backtestJson_(book) {
  const sheet=book.getSheetByName('Backtest');
  if(!sheet)return null;
  const header=sheet.getRange(9,1,1,BACKTEST_HEADERS.length).getDisplayValues()[0];
  if(header.join('|')!==BACKTEST_HEADERS.join('|'))return null;
  const n=v=>tradeRideNumber_(v);
  const pf=v=>v==='∞'?null:n(v);
  const totals=sheet.getRange('A5:J5').getValues()[0];
  const count=Math.max(0,sheet.getLastRow()-9);
  const rows=count?sheet.getRange(10,1,count,BACKTEST_DATA_COL+1).getValues():[];
  // Per-trade outcomes for the Backtest Lab: [close time (unix s), gross R, fee R, hours held].
  const outcomes=v=>{try{return JSON.parse(v||'[]').filter(o=>Array.isArray(o)&&Number.isFinite(+o[0])&&Number.isFinite(+o[1]))
    .map(o=>[Math.round(+o[0]/1000),Math.round(+o[1]*1000)/1000,Math.round((+o[2]||0)*1000)/1000,Number.isFinite(+o[3])?+o[3]:null]);}catch(e){return [];}};
  return {status:String(sheet.getRange('A2').getDisplayValue()),window:BACKTEST_WINDOW,min_trades:BACKTEST_MIN_TRADES,
    totals:{symbols:n(totals[0]),trades:n(totals[1]),win_rate:n(totals[2]),avg_r:n(totals[3]),total_r:n(totals[4]),
      max_loss_streak:n(totals[5]),profit_factor:pf(totals[6]),skipped:n(totals[7]),fees_r:n(totals[8]),sample_ok:String(totals[9]||'')},
    symbols:rows.filter(r=>r[0]).map(r=>({symbol:String(r[0]),timeframe:String(r[1]),htf_timeframe:String(r[2]),source:String(r[3]),
      trades:n(r[4]),win_rate:n(r[5]),avg_r:n(r[6]),total_r:n(r[7]),max_loss_streak:n(r[8]),
      profit_factor:pf(r[9]),profit_factor_infinite:r[9]==='∞',fees_r:n(r[11]),sample:String(r[12]||''),
      status:String(r[BACKTEST_STATUS_COL]||''),outcomes:outcomes(r[BACKTEST_DATA_COL])}))};
}

function installBacktest() {
  const book=book_();
  installEntryToggle_(book);
  getBacktestSheet_(book);
  SpreadsheetApp.flush();
  onOpen();
}

function installEntryToggle_(book) {
  const sheet=book.getSheetByName('Watchlist');
  const header=sheet.getRange('E1');
  if(header.getValue()==='Enabled for entries')return;
  if(sheet.getLastColumn()>=5)throw new Error('Watchlist column E is in use. Entry switch was not written.');
  const count=sheet.getLastRow()-1;
  if(count>0){
    const cells=sheet.getRange(2,5,count,1);
    cells.insertCheckboxes();
    cells.setValues(Array.from({length:count},()=>[true]));
  }
  header_(header).setValue('Enabled for entries');
  sheet.getRange(2,5,sheet.getMaxRows()-1,1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
  sheet.setColumnWidth(5,162);
}

function backtestRequest_(job,asOf) {
  const instrument=job.instrument==='TONUSDT'?'GRAMUSDT':job.instrument;
  const spot=encodeURIComponent(instrument);
  const pair=encodeURIComponent(instrument.replace(/-?USDT$/,'-USDT'));
  const tf=job.tf, end=job.cursor||asOf;
  if(job.source==='Binance Futures')return req_('https://fapi.binance.com/fapi/v1/klines?symbol='+spot+
    '&interval='+tf+'&limit='+Math.min(1500,job.wanted-job.rows.size+2)+'&endTime='+end);
  if(job.source==='Binance')return req_('https://data-api.binance.vision/api/v3/klines?symbol='+spot+
    '&interval='+tf+'&limit='+Math.min(1000,job.wanted-job.rows.size+2)+'&endTime='+end);
  if(job.source==='KuCoin'){
    const span=TF_MINUTES[tf]*MINUTE;
    const interval={'15m':'15min','30m':'30min','1h':'1hour','2h':'2hour','4h':'4hour'}[tf];
    const limit=Math.min(1490,job.wanted-job.rows.size+110);
    return req_('https://api.kucoin.com/api/v1/market/candles?symbol='+pair+'&type='+interval+
      '&startAt='+Math.floor((end-limit*span)/1000)+'&endAt='+Math.floor(end/1000));
  }
  return req_('https://www.okx.com/api/v5/market/candles?instId='+pair+'&bar='+tf.replace('h','H')+
    '&limit=300'+(job.cursor?'&after='+job.cursor:''));
}

function backtestHistory_(definitions,asOf,deadline) {
  const jobs=definitions.map(def=>({...def,cursor:0,rows:new Map(),error:''}));
  for(let page=0;page<9;page++){
    const pending=jobs.filter(job=>!job.error&&job.rows.size<job.wanted);
    if(!pending.length||Date.now()>deadline)break;
    const batch=pending.map(job=>({job,request:backtestRequest_(job,asOf)}));
    fetchBatches_(batch,({job},response,issue)=>{
      try{
        const rows=candleRows_(json_(response,issue),job.source,job.tf,asOf,{group:'Crypto'});
        if(!rows.length)throw new Error('No closed candles');
        const before=job.rows.size;
        rows.forEach(row=>job.rows.set(row.time,row));
        if(job.rows.size===before)throw new Error('History cursor did not advance');
        job.cursor=rows[0].time-1;
      }catch(error){job.error=String(error.message).slice(0,105);}
    },deadline);
  }
  return jobs.map(job=>({...job,candles:[...job.rows.values()].sort((a,b)=>a.time-b.time).slice(-job.wanted)}));
}

function backtestSeries_(candles,settings) {
  const closes=candles.map(c=>c.close);
  const fast=ema_(closes,settings.fast), slow=ema_(closes,settings.slow), e200=ema_(closes,200);
  let gain=0,loss=0,atr=0,cross=null;
  return candles.map((c,i)=>{
    if(i){
      const change=c.close-candles[i-1].close;
      const up=Math.max(0,change), down=Math.max(0,-change);
      const range=Math.max(c.high-c.low,Math.abs(c.high-candles[i-1].close),Math.abs(c.low-candles[i-1].close));
      if(i<=14){gain+=up/14;loss+=down/14;atr+=range/14;}
      else {gain+=(up-gain)/14;loss+=(down-loss)/14;atr+=(range-atr)/14;}
    }
    if(i&&slow[i-1]!==null){
      if(fast[i]>slow[i]&&fast[i-1]<=slow[i-1])cross={side:'Bullish',time:c.time,index:i};
      else if(fast[i]<slow[i]&&fast[i-1]>=slow[i-1])cross={side:'Bearish',time:c.time,index:i};
    }
    const rsi=loss===0?(gain===0?50:100):100-100/(1+gain/loss);
    const trend=fast[i]!==null&&slow[i]!==null?fast[i]>slow[i]:null;
    return {price:c.close,closeTime:c.closeTime,fast:fast[i],e200:e200[i],atr,rsi,trend,
      entryCross:cross&&i-cross.index<=2?{side:cross.side,time:cross.time,age:i-cross.index}:null,
      entryGap:slow[i]>0?(fast[i]-slow[i])/slow[i]:null,
      entryPrevGap:i&&slow[i-1]>0?(fast[i-1]-slow[i-1])/slow[i-1]:null};
  });
}

function backtestTrendCursor_(trend,maxAge=Infinity) {
  let cursor=-1;
  return time=>{
    while(cursor+1<trend.length&&trend[cursor+1].closeTime<=time)cursor++;
    return cursor<0||time-trend[cursor].closeTime>maxAge?null:trend[cursor].trend;
  };
}

function replayBacktest_(item,source,tf,base,higher,btc,settings,htf,btcHtf) {
  const series=backtestSeries_(base,settings);
  const market=backtestTrendCursor_(backtestSeries_(higher,settings),2*TF_MINUTES[htf]*MINUTE);
  const anchor=backtestTrendCursor_(backtestSeries_(btc,settings),2*TF_MINUTES[btcHtf]*MINUTE);
  const from=series.length-BACKTEST_WINDOW, first=series[from];
  if(from<Math.max(200,settings.slow)||!first||market(first.closeTime)===null||
    (item.symbol!=='BTCUSDT'&&anchor(first.closeTime)===null))
    throw new Error('Insufficient warm-up before the '+BACKTEST_WINDOW.toLocaleString('en-US')+'-candle window');
  const outcomes=[], open=[];
  let state=null, unfilled=0, unresolved=0;
  for(let i=from;i<series.length;i++){
    const c=base[i], now=c.closeTime;
    for(let k=open.length-1;k>=0;k--){
      const updated=journalUpdate_(open[k],[c],now);
      if(['OPEN','AWAITING ENTRY'].includes(updated[10]))open[k]=updated;
      else{
        if(Number.isFinite(updated[11]))outcomes.push([+updated[12],updated[11],backtestFeeR_(updated,settings.fee),
          Math.round(updated[13]*100)/100]);
        else if(updated[10]==='ENTRY EXPIRED')unfilled++;
        open.splice(k,1);
      }
    }
    const row={...series[i],item:{...item,entriesEnabled:true},source,tf,instrument:item.symbol,
      hourUp:market(now),closed:false,entryCandles:base.slice(i-9,i+1),score:0,reason:''};
    const wasId=state?.id;
    const out=advanceEntry_(row,{hourUp:anchor(now)},state,{valid:false,sl:settings.sl},new Map(),now);
    state=out.state;
    if(state?.status==='pending'&&state.id!==wasId){
      row.entryState=state;
      const record=journalSignal_(row);
      if(record)open.push(record);
    }
  }
  unresolved=open.length;
  return {outcomes,unfilled,unresolved};
}

// Round-trip taker fee in R: fee x (entry + exit notional) / risk. Exit = entry + side x R x risk.
function backtestFeeR_(record,feePct) {
  const fee=Number(feePct)/100, entry=record[4], risk=Math.abs(record[4]-record[5]);
  const side=record[3]==='BUY NOW'?1:-1, r=record[11];
  if(!(fee>0)||!(risk>0)||!(entry>0)||!Number.isFinite(r))return 0;
  return fee*(2*entry+side*r*risk)/risk;
}

function backtestSample_(trades) {
  return trades>=BACKTEST_MIN_TRADES?'✓ Sample OK':trades>=15?'⚠ Small sample':'✗ Too few trades';
}

// Results are net of fees. Older outcome rows without a fee value count as zero fee.
function backtestStats_(outcomes) {
  const rows=outcomes.slice().sort((a,b)=>a[0]-b[0]);
  let totalR=0, wins=0, grossWins=0, grossLoss=0, streak=0, maxStreak=0, fees=0;
  rows.forEach(([,gross,fee])=>{
    const cost=Number.isFinite(fee)?fee:0, r=gross-cost;
    fees+=cost;
    totalR+=r;
    if(r>0){wins++;grossWins+=r;}
    if(r<0){grossLoss-=r;streak++;maxStreak=Math.max(streak,maxStreak);}
    else streak=0;
  });
  return {trades:rows.length,win_rate:rows.length?wins/rows.length:'—',avg_r:rows.length?totalR/rows.length:'—',
    total_r:totalR,max_loss_streak:maxStreak,
    profit_factor:grossLoss?grossWins/grossLoss:grossWins?'∞':'—',fees_r:fees,sample:backtestSample_(rows.length)};
}

function getBacktestSheet_(book) {
  const sheet=getSheet_(book,'Backtest');
  if(sheet.getMaxColumns()<BACKTEST_HEADERS.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),BACKTEST_HEADERS.length-sheet.getMaxColumns());
  const current=sheet.getRange(9,1,1,BACKTEST_HEADERS.length).getDisplayValues()[0];
  if(current.join('|')===BACKTEST_HEADERS.join('|'))return sheet;
  const oldLayout=current[0]==='Symbol'&&current[11]==='Status'&&current[12]==='Outcome Data';
  if(sheet.getLastRow()&&!oldLayout)throw new Error('Existing Backtest has another layout. No rows were overwritten.');
  if(oldLayout){
    // Phase C upgrade: old 1,000-candle results are replaced by the next full run.
    PropertiesService.getScriptProperties().deleteProperty(BACKTEST_JOB_KEY);
    sheet.showColumns(1,Math.max(sheet.getMaxColumns(),BACKTEST_HEADERS.length));
    sheet.getRange(1,1,sheet.getMaxRows(),sheet.getMaxColumns()).clear();
    sheet.setConditionalFormatRules([]);
  }
  sheet.setFrozenRows(9);
  sheet.setFrozenColumns(1);
  sheet.setHiddenGridlines(true);
  sheet.setTabColor('#24624f');
  sheet.getRange('A1').setValue('TradeRiDE Crypto Backtest').setFontSize(16).setFontWeight('bold').setFontColor(NAVY);
  sheet.getRange('A2').setValue('Run the backtest from EMA Scanner.');
  sheet.getRange('A7').setValue('Latest '+BACKTEST_WINDOW.toLocaleString('en-US')+' closed candles per symbol. Warm-up excluded. SL first on a shared candle. '+
    'Win rate, Avg R, Total R and Profit Factor are after the round-trip fee in Settings ("'+BACKTEST_FEE_LABEL+'"). '+
    'Sample OK = at least '+BACKTEST_MIN_TRADES+' closed trades. Open and unfilled entries are excluded.');
  sheet.getRange('A7').setFontColor('#526881');
  header_(sheet.getRange('A4:J4')).setValues([['Symbols','Completed','Win Rate','Avg R','Total R','Max Loss Streak','Profit Factor','Skipped','Fees (R)','Sample OK']]);
  header_(sheet.getRange(9,1,1,BACKTEST_HEADERS.length)).setValues([BACKTEST_HEADERS]).setWrap(true);
  sheet.setRowHeight(9,34);
  [152,70,70,90,80,90,80,90,110,110,90,90,130,420,120].forEach((w,i)=>sheet.setColumnWidth(i+1,w));
  sheet.hideColumns(BACKTEST_DATA_COL+1);
  const pf=sheet.getRange('J10:J'), sample=sheet.getRange('M10:M');
  sheet.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(1.3).setBackground('#b8efcf').setRanges([pf]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('∞').setBackground('#b8efcf').setRanges([pf]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(1).setBackground('#ffd9da').setRanges([pf]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith('✓').setFontColor('#0b7a43').setRanges([sample]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextStartsWith('✗').setFontColor('#b3261e').setRanges([sample]).build()
  ]);
  return sheet;
}

function backtestSettings_(book,props) {
  const live=readOptions_(book), cached=props.getProperties();
  const btc=backtestCachedFeed_(cached,'BTCUSDT');
  const symbols=watchlist_(book).filter(item=>item.group==='Crypto').map(item=>{
    return {symbol:item.symbol,...backtestCachedFeed_(cached,item.symbol)};
  });
  return {asOf:Date.now(),next:0,window:BACKTEST_WINDOW,symbols,btc,
    options:{fast:live.fast,slow:live.slow,fee:backtestFee_(book),sl:live.entrySizing.sl}};
}

// Adds the fee setting once (default 0.1% per side, Binance spot taker) and returns its value.
function backtestFee_(book) {
  const sheet=book.getSheetByName('Settings');
  const rows=sheet.getDataRange().getDisplayValues();
  const index=rows.findIndex(row=>row[0].trim().toLowerCase()===BACKTEST_FEE_LABEL.toLowerCase());
  if(index<0){
    const row=sheet.getLastRow()+1;
    sheet.getRange(row,1,1,2).setValues([[BACKTEST_FEE_LABEL,0.1]]);
    sheet.getRange(row,2).setNote('Taker fee charged on entry and on exit. 0.1 = 0.1% (Binance spot). Futures taker is about 0.05.');
    return 0.1;
  }
  const value=Number(String(rows[index][1]).replace(/%\s*$/,''));
  if(!Number.isFinite(value)||value<0||value>2)throw new Error(BACKTEST_FEE_LABEL+' must be a number from 0 to 2.');
  return value;
}

function backtestCachedFeed_(cached,symbol) {
  try {
    const hit=JSON.parse(cached['DASH_TF_'+symbol]||'null');
    if(hit&&SOURCES.includes(hit.source)&&BASE_TFS.includes(hit.tf))return {source:hit.source,tf:hit.tf};
  } catch(error){console.log('Ignoring unreadable timeframe cache for '+symbol);}
  return {source:'',tf:''};
}

function backtestBtcHistory_(ready,job,deadline) {
  const alts=ready.filter(item=>item.higher&&item.symbol!=='BTCUSDT');
  if(!alts.length)return null;
  const from=Math.min(...alts.map(item=>item.base[item.base.length-BACKTEST_WINDOW].closeTime));
  const base=job.btc||{};
  const tf=({'15m':'1h','30m':'2h','1h':'4h'})[base.tf]||'1h';
  const order=[base.source,...SOURCES.filter(source=>source!==base.source)].filter(Boolean);
  for(const interval of tf==='2h'?['2h','4h']:[tf]){
    const need=Math.ceil((job.asOf-from)/(TF_MINUTES[interval]*MINUTE))+job.options.slow+15;
    for(const source of order){
      if(Date.now()>deadline)return null;
      const [history]=backtestHistory_([{source,tf:interval,instrument:'BTCUSDT',wanted:Math.max(360,need)}],job.asOf,deadline);
      const first=backtestSeries_(history.candles,job.options).find(mark=>mark.trend!==null);
      if(first&&first.closeTime<=from)return {candles:history.candles,tf:interval};
    }
  }
  return null;
}

function backtestBatch_(items,job,deadline) {
  const {todo,btc}=backtestFetch_(items,job,deadline);
  return todo.map(item=>{
    const failed=note=>[item.symbol,item.tf||'—',item.htf||'—',item.source||'—','','','','','','','','','','SKIPPED · '+note,''];
    if(!item.base||!item.higher)return failed(item.error||'Insufficient closed-candle history');
    const btcSeries=item.symbol==='BTCUSDT'?item.higher:btc?.candles;
    if(!btcSeries)return failed('BTC confirmation history unavailable');
    try{
      const result=replayBacktest_({symbol:item.symbol,group:'Crypto'},item.source,item.tf,item.base,item.higher,btcSeries,
        job.options,item.htf,item.symbol==='BTCUSDT'?item.htf:btc.tf);
      const s=backtestStats_(result.outcomes), status='OK'+(result.unresolved?' · '+result.unresolved+' open':'')+
        (result.unfilled?' · '+result.unfilled+' unfilled':'');
      return [item.symbol,item.tf,item.htf,item.source,s.trades,s.win_rate,s.avg_r,s.total_r,s.max_loss_streak,
        s.profit_factor,BACKTEST_WINDOW,s.fees_r,s.sample,status,JSON.stringify(result.outcomes)];
    }catch(error){return failed(error.message);}
  });
}

// Downloads base, HTF and BTC-anchor candles for a batch. item.tf forces the base timeframe.
function backtestFetch_(items,job,deadline) {
  const sourceOrder=s=>/^(KAS|MNT)USDT$/.test(s)?['KuCoin','OKX']:SOURCES;
  const todo=items.map(item=>{
    if(KRAKEN_ONLY.test(item.symbol))return {...item,chain:[],base:null,
      error:'Kraken only · public API gives 720 candles; need '+(BACKTEST_WINDOW+Math.max(200,job.options.slow)).toLocaleString('en-US')+' (limited history)'};
    const sources=sourceOrder(item.symbol);
    const order=[item.source,...sources.filter(s=>s!==item.source)].filter(Boolean);
    const chain=(item.tf?[item.tf]:BASE_TFS).flatMap(tf=>order.map(source=>({tf,source})));
    return {...item,chain,base:null,error:''};
  });
  const needed=BACKTEST_WINDOW+Math.max(200,job.options.slow);
  const attempts=Math.max(1,...todo.map(item=>item.chain.length));
  for(let cursor=0;cursor<attempts;cursor++){
    const pending=todo.filter(item=>!item.base&&item.chain[cursor]);
    if(!pending.length||Date.now()>deadline)break;
    const histories=backtestHistory_(pending.map(item=>({...item.chain[cursor],instrument:item.symbol,wanted:needed+20})),job.asOf,deadline);
    histories.forEach((r,i)=>{
      const item=pending[i], recent=r.candles[r.candles.length-1];
      if(!recent||r.candles.length<needed||job.asOf-recent.closeTime>2*TF_MINUTES[r.tf]*MINUTE){
        item.error=r.source+' '+r.tf+' · '+(r.error||(!recent||r.candles.length<needed?r.candles.length+' closed candles; need '+needed:'stale candles'));
      }else{item.base=r.candles;item.tf=r.tf;item.source=r.source;item.htf=({'15m':'1h','30m':'2h','1h':'4h'})[item.tf];}
    });
  }
  const ready=todo.filter(item=>item.base);
  const addHigher=(subset,tfFor)=>{
    if(!subset.length)return;
    const depth=(item,tf)=>job.options.slow+Math.ceil(BACKTEST_WINDOW*TF_MINUTES[item.tf]/TF_MINUTES[tf]);
    const series=backtestHistory_(subset.map(item=>({source:item.source,tf:tfFor(item),instrument:item.symbol,
      wanted:Math.max(720,depth(item,tfFor(item))+20)})),job.asOf,deadline);
    series.forEach((r,i)=>{
      const item=subset[i];
      if(r.candles.length>=depth(item,r.tf)){
        item.higher=r.candles;item.htf=r.tf;
      } else item.error=r.source+' '+r.tf+' · insufficient HTF history';
    });
  };
  addHigher(ready,item=>item.htf);
  addHigher(ready.filter(item=>!item.higher&&item.tf==='30m'),()=> '4h');
  const btc=backtestBtcHistory_(ready,job,deadline);
  return {todo,btc};
}

function runBacktest() {
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1000)){console.log('Backtest or setup is already running');return;}
  try {
    const start=Date.now(), deadline=start+235000;
    const book=book_(), props=PropertiesService.getScriptProperties();
    installEntryToggle_(book);
    const sheet=getBacktestSheet_(book);
    let job;
    try{job=JSON.parse(props.getProperty(BACKTEST_JOB_KEY)||'null');}catch(error){job=null;}
    if(!job||job.window!==BACKTEST_WINDOW||job.next>=job.symbols.length){
      job=backtestSettings_(book,props);
      if(sheet.getLastRow()>=10)sheet.getRange(10,1,sheet.getLastRow()-9,BACKTEST_HEADERS.length).clearContent();
      props.setProperty(BACKTEST_JOB_KEY,JSON.stringify(job));
    }
    const total=job.symbols.length;
    while(job.next<total&&Date.now()<deadline-12000){
      const items=job.symbols.slice(job.next,job.next+6);
      const rows=backtestBatch_(items,job,deadline);
      if(Date.now()>deadline&&rows.some(row=>!backtestPassed_(row)))break;
      const startRow=10+job.next;
      sheet.getRange(startRow,1,rows.length,BACKTEST_HEADERS.length).setValues(rows);
      sheet.getRange(startRow,6,rows.length,1).setNumberFormat('0.0%');
      sheet.getRange(startRow,7,rows.length,2).setNumberFormat('0.00');
      sheet.getRange(startRow,10,rows.length,1).setNumberFormat('0.00');
      sheet.getRange(startRow,12,rows.length,1).setNumberFormat('0.00');
      SpreadsheetApp.flush();
      job.next+=rows.length;
      props.setProperty(BACKTEST_JOB_KEY,JSON.stringify(job));
    }
    const records=job.next?sheet.getRange(10,1,job.next,BACKTEST_HEADERS.length).getValues():[];
    const tested=records.filter(backtestPassed_);
    const stats=backtestStats_(tested.flatMap(r=>JSON.parse(r[BACKTEST_DATA_COL]||'[]')));
    const sampleOk=tested.filter(r=>String(r[12]).startsWith('✓')).length;
    sheet.getRange('A5:J5').setValues([[tested.length,stats.trades,stats.win_rate,stats.avg_r,stats.total_r,
      stats.max_loss_streak,stats.profit_factor,records.length-tested.length,stats.fees_r,sampleOk+' / '+tested.length]])
      .setFontWeight('bold').setBackground('#e5f3ed');
    sheet.getRange('C5').setNumberFormat('0.0%');
    sheet.getRange('D5:E5').setNumberFormat('0.00');
    sheet.getRange('G5').setNumberFormat('0.00');
    sheet.getRange('I5').setNumberFormat('0.00');
    const message=(job.next<total?'Paused; run again to resume ':'Complete ')+job.next+' / '+total+' symbols as of '+ist_(job.asOf);
    sheet.getRange('A2').setValue(message);
    console.log('BACKTEST '+message+'; '+stats.trades+' closed trades; '+(records.length-tested.length)+' skipped; '+
      ((Date.now()-start)/1000).toFixed(1)+'s');
    book.toast(message,'TradeRiDE Backtest');
  }finally{lock.releaseLock();}
}

// ---------- SL distance test: same 5,000-candle replay under several SL rules and two base timeframes ----------
function variantList_() {
  const list=[];
  [['15m','1h'],['1h','4h']].forEach(([tf,htf])=>{
    list.push({id:tf+'|current',tf,htf,label:tf+' · current rule (no min, cap 3%)',sl:{...SL_DEFAULT}});
    [0.5,0.8,1,1.5,2].forEach(minPct=>list.push({id:tf+'|min'+minPct,tf,htf,label:tf+' · Min SL '+minPct+'%',
      sl:{minPct,atrMult:1.5,maxPct:4}}));
  });
  return list;
}

// Pure part (no sheet access): fetch once per symbol for one base TF, replay every variant of that TF.
function variantBatch_(symbols,tf,job,deadline) {
  const variants=variantList_().filter(v=>v.tf===tf);
  const fetchJob={...job,btc:{source:job.btc?.source||'',tf}};
  const items=symbols.map(item=>({symbol:item.symbol,source:item.source,tf}));
  const {todo,btc}=backtestFetch_(items,fetchJob,deadline);
  const rows=[];
  todo.forEach(item=>{
    const btcSeries=item.symbol==='BTCUSDT'?item.higher:btc?.candles;
    const issue=!item.base||!item.higher?(item.error||'Insufficient closed-candle history'):!btcSeries?'BTC confirmation history unavailable':'';
    variants.forEach(v=>{
      if(issue){rows.push([v.id,item.symbol,'','SKIPPED · '+issue]);return;}
      try{
        const result=replayBacktest_({symbol:item.symbol,group:'Crypto'},item.source,item.tf,item.base,item.higher,btcSeries,
          {...job.options,fee:VARIANT_FEE,sl:v.sl},item.htf,item.symbol==='BTCUSDT'?item.htf:btc.tf);
        rows.push([v.id,item.symbol,JSON.stringify(result.outcomes),'OK']);
      }catch(error){rows.push([v.id,item.symbol,'','SKIPPED · '+String(error.message).slice(0,120)]);}
    });
  });
  return rows;
}

// Aggregates per-variant outcomes [closeTime, grossR, feeR, hours] across symbols.
function variantSummary_(variant,records) {
  const ok=records.filter(r=>r[3]==='OK');
  const outcomes=ok.flatMap(r=>JSON.parse(r[2]||'[]')).sort((a,b)=>a[0]-b[0]);
  const s=backtestStats_(outcomes);
  let equity=0,peak=0,drawdown=0,hours=0,timed=0;
  outcomes.forEach(o=>{
    equity+=o[1]-(Number.isFinite(o[2])?o[2]:0);peak=Math.max(peak,equity);drawdown=Math.max(drawdown,peak-equity);
    if(Number.isFinite(o[3])){hours+=o[3];timed++;}
  });
  return [variant.label,variant.tf,variant.htf,variant.sl.minPct,variant.sl.atrMult,variant.sl.maxPct,ok.length+' / '+records.length,
    s.trades,s.win_rate,s.avg_r,s.total_r,s.profit_factor,s.max_loss_streak,drawdown,timed?hours/timed:'—',s.fees_r,''];
}

function variantSheets_(book) {
  const data=getSheet_(book,'Variant Data');
  if(!data.isSheetHidden())data.hideSheet();
  const out=getSheet_(book,'Variant Results');
  return {data,out};
}

function runBacktestVariants() {
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1000)){console.log('Backtest or setup is already running');return;}
  try{
    const start=Date.now(), deadline=start+235000;
    const book=book_(), props=PropertiesService.getScriptProperties();
    const {data,out}=variantSheets_(book);
    let job;
    try{job=JSON.parse(props.getProperty(VARIANT_JOB_KEY)||'null');}catch(error){job=null;}
    if(!job||job.next>=job.queue.length){
      const base=backtestSettings_(book,props);
      const symbols=base.symbols.filter(item=>!KRAKEN_ONLY.test(item.symbol));
      job={asOf:base.asOf,btc:base.btc,options:{fast:base.options.fast,slow:base.options.slow},next:0,
        queue:['15m','1h'].flatMap(tf=>symbols.map(item=>({symbol:item.symbol,source:item.source,tf}))),
        skipped:base.symbols.filter(item=>KRAKEN_ONLY.test(item.symbol)).map(item=>item.symbol)};
      data.clearContents();
      data.getRange(1,1,1,4).setValues([['Variant','Symbol','Outcome Data','Status']]);
      props.setProperty(VARIANT_JOB_KEY,JSON.stringify(job));
    }
    while(job.next<job.queue.length&&Date.now()<deadline-15000){
      const tf=job.queue[job.next].tf;
      const chunk=[];
      for(let i=job.next;i<job.queue.length&&chunk.length<5&&job.queue[i].tf===tf;i++)chunk.push(job.queue[i]);
      const rows=variantBatch_(chunk,tf,job,deadline);
      if(Date.now()>deadline&&rows.some(r=>r[3]!=='OK'))break;
      data.getRange(data.getLastRow()+1,1,rows.length,4).setValues(rows);
      SpreadsheetApp.flush();
      job.next+=chunk.length;
      props.setProperty(VARIANT_JOB_KEY,JSON.stringify(job));
    }
    const done=job.next>=job.queue.length;
    const message=(done?'Complete ':'Paused; run again to resume ')+job.next+' / '+job.queue.length+' symbol-timeframe runs as of '+ist_(job.asOf);
    writeVariantResults_(out,data,message,job);
    console.log('VARIANTS '+message+'; '+((Date.now()-start)/1000).toFixed(1)+'s');
    book.toast(message,'TradeRiDE SL test');
  }finally{lock.releaseLock();}
}

function writeVariantResults_(sheet,data,message,job) {
  const records=data.getLastRow()>1?data.getRange(2,1,data.getLastRow()-1,4).getValues():[];
  const rows=variantList_().map(v=>variantSummary_(v,records.filter(r=>r[0]===v.id)));
  let best=-1;
  rows.forEach((row,i)=>{
    const pf=row[11]==='∞'?Infinity:row[11];
    if(row[7]>=VARIANT_MIN_TRADES&&Number.isFinite(Number(pf))&&(best<0||pf>rows[best][11]))best=i;
  });
  if(best>=0)rows[best][16]='★ BEST';
  sheet.clear();
  sheet.setHiddenGridlines(true);
  sheet.setTabColor('#7b5cff');
  sheet.getRange('A1').setValue('TradeRiDE SL Distance Test').setFontSize(16).setFontWeight('bold').setFontColor(NAVY);
  sheet.getRange('A2').setValue(message);
  sheet.getRange('A3').setValue('Same entry rules, latest '+BACKTEST_WINDOW.toLocaleString('en-US')+' closed candles per symbol, fee '+VARIANT_FEE+
    '% per side. R values are net of fees. Final SL = furthest of swing, ATR × multiple and Min SL %, capped at Max SL %. TP1/TP2 = 1.5R/2.5R. '+
    '★ BEST = highest net profit factor with at least '+VARIANT_MIN_TRADES+' trades. Live settings are NOT changed by this test.'+
    (job.skipped.length?' Skipped (no long history): '+job.skipped.join(', ')+'.':''));
  sheet.getRange('A3:Q3').merge().setWrap(true).setFontColor('#526881');
  sheet.setRowHeight(3,48);
  header_(sheet.getRange(5,1,1,VARIANT_HEADERS.length)).setValues([VARIANT_HEADERS]).setWrap(true);
  sheet.getRange(6,1,rows.length,VARIANT_HEADERS.length).setValues(rows);
  sheet.getRange(6,9,rows.length,1).setNumberFormat('0.0%');
  sheet.getRange(6,10,rows.length,2).setNumberFormat('0.00');
  sheet.getRange(6,12,rows.length,1).setNumberFormat('0.00');
  sheet.getRange(6,14,rows.length,3).setNumberFormat('0.0');
  sheet.getRange(6,1,rows.length,VARIANT_HEADERS.length).setBackground(null).setFontWeight('normal');
  rows.forEach((row,i)=>{
    if(Number(row[11])<1)sheet.getRange(6+i,12).setBackground('#ffd9da');
    else if(Number(row[11])>1.3)sheet.getRange(6+i,12).setBackground('#b8efcf');
  });
  if(best>=0)sheet.getRange(6+best,1,1,VARIANT_HEADERS.length).setBackground('#b8efcf').setFontWeight('bold');
  [250,60,50,70,55,70,80,70,75,85,95,100,95,110,100,80,70].forEach((w,i)=>sheet.setColumnWidth(i+1,w));
  sheet.setFrozenRows(5);
}

function backtestPassed_(row) {
  const status=String(row[BACKTEST_STATUS_COL]);
  return row[10]===BACKTEST_WINDOW&&(status==='OK'||status.startsWith('OK · '));
}

function readFear_() {
  const url = 'https://api.alternative.me/fng/?limit=7';
  try {
    const data = json_(UrlFetchApp.fetch(url,req_(url)),'').data;
    if (!data || !data.length) throw new Error('index missing');
    return {value:Number(data[0].value),label:data[0].value_classification,series:data.slice().reverse().map(d => Number(d.value))};
  } catch(error) { return {error:'Fear & Greed unavailable: ' + error.message}; }
}

function dashboardBand_(sheet,range,text,color) {
  const row = sheet.getRange(range).merge();
  row.setValue(text).setBackground(color||NAVY).setFontColor('#ffffff').setFontWeight('bold').setFontSize(14);
  return row;
}

function scanStatus_() {
  const handlers = new Set(ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction()));
  return 'AUTO SCAN ' + (handlers.has('runScan')?'ON · 15m':'OFF') + '   |   NEWS ' + (handlers.has('refreshNews')?'ON · 30m':'OFF');
}

function showSchedule_(book) {
  book.getSheetByName('Dashboard').getRange('A4').setValue(scanStatus_());
}

function writeDashboard_(book,rows,btc,errors,start,options,fear) {
  const sheet = book.getSheetByName('Dashboard');
  sheet.getRange('A1:N45').breakApart().clear();
  sheet.setHiddenGridlines(true);
  [122,108,104,151,226,132].forEach((width,i)=>sheet.setColumnWidth(i+1,width));
  sheet.setRowHeights(1,45,29);
  sheet.getRange('A1:F45').setBackground('#f0f5fc').setFontFamily('Arial').setFontSize(12).setVerticalAlignment('middle');
  dashboardBand_(sheet,'A1:F1','MARKET DASHBOARD').setFontSize(23);
  sheet.setRowHeight(1,48);
  dashboardBand_(sheet,'A2:F2','Last update  ' + ist_(start),'#26466e');
  dashboardBand_(sheet,'A3:F3','Scan in progress','#26466e');
  dashboardBand_(sheet,'A4:F4',scanStatus_(),'#26466e');
  dashboardBand_(sheet,'A5:C5','CRYPTO FEAR & GREED');
  dashboardBand_(sheet,'D5:F5','BTC MARKET MOOD');
  const fearBlock=sheet.getRange('A6:C6').merge().setFontSize(20).setFontWeight('bold');
  sheet.setRowHeight(6,42);
  if (!fear.error) {
    const v=fear.value;
    fearBlock.setValue(v + '  ·  ' + fear.label).setBackground(v<25?'#ff808b':v<45?'#ffb066':v<56?'#ffdf6a':v<76?'#acf097':'#25da72');
    sheet.getRange(6,8,1,fear.series.length).setValues([fear.series]).setNumberFormat(';;;');
    sheet.getRange('A7:C7').merge().setFormula('=SPARKLINE(H6:N6,{"color","#1b6d78";"linewidth",2})');
  } else fearBlock.setValue('Unavailable').setNote(fear.error);
  sheet.getRange('D6:F6').merge().setValue(btc ? btc.tf+': '+(btc.up?TREND_UP:TREND_DOWN)+'   ·   '+
    (btc.htf||'HTF')+': '+(btc.hourUp===null?'—':btc.hourUp?TREND_UP:TREND_DOWN) : 'BTC data unavailable').setFontWeight('bold');
  sheet.getRange('D7:F7').merge().setValue(btc?'Score: '+btc.score+'/100':'Score: —').setFontWeight('bold');
  const entry=entryCounts_(rows);
  dashboardBand_(sheet,'A8:F8','Entry · BUY NOW '+entry.buy+'  |  SELL NOW '+entry.sell+'  |  GET READY '+entry.ready,'#24624f').setFontSize(11);
  const tally = predicate => rows.filter(r=>!r.closed && predicate(r)).length;
  sheet.getRange('A9:F9').setValues([['Bullish','Bearish','Strong Buy','Buy','Sell','Errors']]);
  header_(sheet.getRange('A9:F9')).setHorizontalAlignment('center');
  sheet.getRange('A10:F10').setValues([[tally(r=>r.up),tally(r=>!r.up),tally(r=>r.action===ACTIONS[0]),
    tally(r=>r.action===ACTIONS[1]),tally(r=>r.action===ACTIONS[4]),errors.length]])
    .setFontWeight('bold').setFontSize(20).setHorizontalAlignment('center')
    .setBackgrounds([['#acefc6','#ffd9da','#00e676','#acefc6','#ffd9da','#ffe0a4']]);
  dashboardBand_(sheet,'A12:F12','🔥 TOP 5 SETUPS');
  const ranked = rows.filter(r=>r.action && r.action!==ACTIONS[3] && r.action!==ACTIONS[4]).slice(0,5);
  dashboardTable_(sheet,13,ranked);
  dashboardBand_(sheet,'A20:F20','⛔ AVOID / SELL');
  dashboardTable_(sheet,21,rows.filter(r=>r.action===ACTIONS[3] || r.action===ACTIONS[4]).slice(-5).reverse());
  dashboardBand_(sheet,'A28:F28','GOLD & FOREX');
  const metalOrder=['XAUUSD','XAGUSD','PAXGUSDT','GC=F'];
  const priority=r=>metalOrder.includes(r.item.symbol)?metalOrder.indexOf(r.item.symbol):metalOrder.length;
  dashboardTable_(sheet,29,rows.filter(r=>['Gold','Forex'].includes(r.item.group)).sort((a,b)=>priority(a)-priority(b)||b.score-a.score).slice(0,9));
  dashboardBand_(sheet,'A40:F40','LATEST HEADLINES');
  for(let i=0;i<5;i++) sheet.getRange(41+i,1,1,6).merge();
  renderNewsDashboard_(book);
  sheet.getRange('A12').setNote(LOGIC);
  sheet.setFrozenRows(1);
}

function dashboardTable_(sheet,at,rows) {
  header_(sheet.getRange(at,1,1,6)).setWrap(true).setValues([['Symbol','Price','Score / bar','Action','Reason','Suggested SL']]);
  if (!rows.length) { sheet.getRange(at+1,1).setValue('No matches'); return; }
  const n=rows.length;
  sheet.getRange(at+1,1,n,6).setValues(rows.map(r=>[r.item.symbol+' · '+r.tf,r.price,r.score,r.closed?'⏸ MARKET CLOSED':r.action,
    r.proxy?r.proxy+' · '+r.reason:r.reason,r.stop]))
    .setBackgrounds(rows.map(r=>Array(6).fill(COLORS[ACTIONS.indexOf(r.action)])));
  const fmts=rows.map(r=>[priceFmt_(r.price)]);
  [2,6].forEach(col=>sheet.getRange(at+1,col,n,1).setNumberFormats(fmts));
  sheet.getRange(at+1,3,n,1).setHorizontalAlignment('center').setFontWeight('bold')
    .setNumberFormats(rows.map(r=>['0"' + ' ' + '▰'.repeat(Math.round((Number(r.score)||0)/20)) + '"']));
  sheet.getRange(at+1,4,n,2).setWrap(true);
  sheet.setRowHeights(at+1,n,41);
}

function tags_(title,symbols) {
  const found=[];
  symbols.forEach(symbol=>{
    const base=symbol.replace(/USDT$/,'').replace(/\.NS$/,'');
    const ix=CRYPTO.indexOf(base);
    const alias=ix>=0?ALIASES[ix]:(symbol==='PAXGUSDT'?'PAX Gold':null);
    const quote=word=>word.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
    if (new RegExp('(?:^|[^A-Za-z0-9])'+quote(base)+'(?![A-Za-z0-9])').test(title) ||
        (alias && new RegExp('(?:^|[^A-Za-z0-9])'+quote(alias)+'(?![A-Za-z0-9])','i').test(title))) found.push(base);
  });
  return [...new Set(found)].join(', ');
}

function linkFormula_(url,title) {
  const clean = value => String(value).replace(/"/g,'""').replace(/[\r\n]+/g,' ');
  return /^https?:\/\//i.test(url) ? '=HYPERLINK("' + clean(url) + '","' + clean(title) + '")' : "'" + title;
}

function refreshNews() {
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(1000)) { console.log('Skipped news: another update holds the lock'); return; }
  try {
    const book=book_(), sheet=book.getSheetByName('News');
    const articles=[], failures=[];
    fetchBatches_(NEWS_FEEDS.map(([name,url])=>({name,request:req_(url)})),(feed,response,issue)=>{
      try {
        if (!response) throw new Error(issue);
        if (response.getResponseCode()!==200) throw new Error('HTTP '+response.getResponseCode());
        const channel=XmlService.parse(response.getContentText()).getRootElement().getChild('channel');
        if (!channel) throw new Error('RSS channel missing');
        channel.getChildren('item').forEach(item=>{
          const title=(item.getChildText('title')||'').trim();
          const time=Date.parse(item.getChildText('pubDate'));
          const source=item.getChildText('source')||feed.name;
          if (title && Number.isFinite(time)) articles.push({title,time,source,url:item.getChildText('link')||''});
        });
      } catch(error) { failures.push(feed.name+': '+error.message); }
    });
    if (failures.length===NEWS_FEEDS.length) {
      sheet.getRange('F1').setValue(failures.join(' | '));
      renderNewsDashboard_(book);
      return;
    }
    const seen=new Set();
    const newest=articles.sort((a,b)=>b.time-a.time).filter(a=>{
      const title=a.title.toLowerCase().replace(/\s+-\s+[^-]+$/,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
      if (seen.has(title)) return false;
      seen.add(title); return true;
    }).slice(0,40);
    sheet.clear();
    const symbols=watchlist_(book).filter(item=>item.crypto).map(item=>item.symbol);
    const rows=newest.map(a=>[ist_(a.time),"'" + a.source,linkFormula_(a.url,a.title),tags_(a.title,symbols)]);
    sheet.getRange(1,1,rows.length+1,4).setValues([['Time (IST)','Source','Headline','Coins mentioned']].concat(rows));
    header_(sheet.getRange('A1:D1'));
    sheet.setFrozenRows(1);
    [170,140,620,175].forEach((w,i)=>sheet.setColumnWidth(i+1,w));
    sheet.getRange('F1').setValue(failures.length?failures.join(' | '):'OK · 3 feeds').setWrap(true);
    sheet.setColumnWidth(6,310);
    renderNewsDashboard_(book);
    console.log('NEWS ' + newest.length + ' rows. ' + failures.join(' | '));
    book.toast(newest.length+' headlines · '+failures.length+' unavailable feeds','EMA News');
  } finally { lock.releaseLock(); }
}

function renderNewsDashboard_(book) {
  const dashboard=book.getSheetByName('Dashboard'), news=book.getSheetByName('News');
  const n=Math.min(5,Math.max(0,news.getLastRow()-1));
  const formulas=n?news.getRange(2,3,n,1).getFormulas():[];
  for(let i=0;i<5;i++) {
    const cell=dashboard.getRange(41+i,1);
    if (i<n && formulas[i][0]) cell.setFormula(formulas[i][0]);
    else cell.setValue(i===0?'No headlines loaded':'');
  }
  dashboard.getRange('A41:F45').setWrap(true);
  dashboard.setRowHeights(41,5,38);
  dashboard.getRange('A40').setNote(news.getRange('F1').getDisplayValue() || 'Use Refresh news to load headlines.');
}

function sendAlerts_(rows,settings,props) {
  if (!settings.token || !settings.chat || !/^\d+:[A-Za-z0-9_-]+$/.test(settings.token)) return;
  const state=props.getProperties(), updates={}, requests=[];
  const endpoint='https://api.telegram.org/bot'+settings.token+'/sendMessage';
  rows.filter(row=>!row.closed&&row.htf).forEach(row=>{
    const key='DASH_ALERT_'+row.item.symbol;
    const action=row.action;
    if (state[key]===action) return;
    if (!state[key] || (action!==ACTIONS[0] && action!==ACTIONS[4])) { updates[key]=action; return; }
    const price=n=>n===''?'—':Number(n).toFixed(priceDigits_(n));
    const text=[action,row.item.symbol,'Price: '+price(row.price),'Score: '+row.score,
      row.reason,'SL: '+price(row.stop)].join(' | ');
    requests.push({key,action,request:{url:endpoint,method:'post',muteHttpExceptions:true,payload:{chat_id:settings.chat,text}}});
  });
  rows.filter(row=>!row.closed&&row.entryState?.status==='pending'&&
    [ENTRY_LABELS.buy,ENTRY_LABELS.sell].includes(row.entryPlan?.signal)).forEach(row=>{
    const key='DASH_ENTRY_ALERT_'+row.item.symbol, id=row.entryState.id;
    if (state[key]===id) return;
    requests.push({key,action:id,request:{url:endpoint,method:'post',muteHttpExceptions:true,
      payload:{chat_id:settings.chat,text:entryAlertText_(row)}}});
  });
  fetchBatches_(requests,(job,response,issue)=>{
    try { if (json_(response,issue).ok) updates[job.key]=job.action; }
    catch(error) { console.log('Telegram delivery failed for ' + job.key); }
  },Date.now()+20000);
  props.setProperties(updates);
}

// "🟢 BUY NOW | SOLUSDT | 15m | Entry 0 | SL 0 | TP1 0 | TP2 0 | Score 0 | Reason"
function entryAlertText_(row) {
  const p=row.entryPlan, digits=priceDigits_;
  const price=v=>Number.isFinite(v)?Number(v).toFixed(digits(v)):'—';
  return [p.signal,row.item.symbol,p.timeframe||row.tf,'Entry '+price(p.entry),'SL '+price(p.sl),'TP1 '+price(p.tp1),
    'TP2 '+price(p.tp2),'Score '+(row.score===''?'—':row.score),row.reason||'—',BOOK_SYSTEM].join(' | ')+
    '\n🔒 SHA-256 '+planHash_(row);
}

function startAutoScan() {
  const book=book_();
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(2000)) throw new Error('An update is running. Try again after it finishes.');
  try {
    [['runScan',15],['refreshNews',30]].forEach(([handler,minutes])=>{
      const current=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===handler);
      const replacement=ScriptApp.newTrigger(handler).timeBased().everyMinutes(minutes).create();
      current.filter(t=>t.getUniqueId()!==replacement.getUniqueId()).forEach(t=>ScriptApp.deleteTrigger(t));
    });
    showSchedule_(book);
    book.toast('Market scan: 15 minutes · News: 30 minutes','EMA Scanner');
  } finally { lock.releaseLock(); }
}

function stopAutoScan() {
  const book=book_(), lock=LockService.getScriptLock();
  if (!lock.tryLock(2000)) throw new Error('An update is running. Try again after it finishes.');
  try {
    ScriptApp.getProjectTriggers().filter(t=>['runScan','refreshNews'].includes(t.getHandlerFunction()))
      .forEach(t=>ScriptApp.deleteTrigger(t));
    showSchedule_(book);
    book.toast('Market and news triggers stopped','EMA Scanner');
  } finally { lock.releaseLock(); }
}

/**
 * TradeRiDE Scanner read-only API, schema 1.0.
 * GET /exec?key=SECRET&view=all|signals|dashboard|news; default all.
 * All: schema_version, generated_at, scan, market, summary, signals, news.
 * Signals: schema_version, generated_at, scan, signals.
 * Dashboard: schema_version, generated_at, scan, market, summary.
 * News: schema_version, generated_at, news.
 * scan = {last_run, auto_scan, run_seconds}; market = {fear_greed, btc}.
 * fear_greed = {value, label, history_7d}; btc = {price, trend_15m, trend_1h, score}.
 * summary = {bullish, bearish, strong_buy, buy, wait, avoid, sell}.
 * signals rows = {symbol, group, source, price, change_24h_pct, ema8, ema50,
 *   ema200, timeframe, htf_timeframe, trend_15m, trend_htf, trend_1h, rsi14, volume_ratio, dist_ema50_pct, atr14,
 *   suggested_sl, cross:{type,candles_ago,time}, score, action, reason, status}.
 * news rows = {time, source, title, url, coins}. Times are ISO 8601 with +05:30.
 * Percentage values use percentage points; missing measurements are null.
 * trend_15m is the selected base trend; trend_1h aliases trend_htf.
 * market_closed marks expired session candles; candle_close is the selected candle end.
 * entry = {signal, entry, sl, tp1, tp2, rr, qty, margin, valid_until, timeframe,
 *   notional, leverage, note, signal_id}. Position inputs remain in Settings; missing quantities are null.
 * Phase G-I (additive, still 1.0): view=my_trades -> {my_trades:[...]}; view=reports -> {reports:{system,me,comparison}};
 *   POST (text/plain JSON) actions open_trade / close_trade / update_trade write only to "My Trades".
 * Dashboard and all may include journal totals and per-TF metrics. Win rate is a fraction.
 * Phase D (additive, still 1.0): journal.trades = [{time, symbol, timeframe, side, status, r}] (latest 1,000 closed);
 *   backtest = {status, window, min_trades, totals, symbols:[{symbol, timeframe, trades, win_rate, avg_r, total_r,
 *   profit_factor, fees_r, sample, status}]}; win rates are fractions and R values are after fees.
 * Settings and script properties are never included in HTTP responses.
 */
const TRADERIDE_KEY = 'TRADERIDE_API_KEY_V1';

function setupTradeRiDEApi() {
  writeTradeRiDEKey_(false);
}

function rotateTradeRiDEKey() {
  writeTradeRiDEKey_(true);
  book_().toast('New key in Settings. The previous key is invalid.','TradeRiDE Scanner');
}

function writeTradeRiDEKey_(rotate) {
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let key = props.getProperty(TRADERIDE_KEY);
    if (rotate || !key) {
      key = (Utilities.getUuid().replace(/-/g,'').slice(0,12) +
        Utilities.getUuid().replace(/-/g,'').slice(0,12));
      // Commit the new key after the Settings write succeeds.
    }
    const settings = book_().getSheetByName('Settings');
    const labels = settings.getRange(1,1,Math.max(1,settings.getLastRow()),1).getDisplayValues();
    const index = labels.findIndex(row => row[0] === 'TradeRiDE API Key');
    const row = index < 0 ? settings.getLastRow()+1 : index+1;
    settings.getRange(row,1,1,2).setNumberFormat('@').setValues([['TradeRiDE API Key', key]]);
    settings.getRange(row,2).setNote('Private bearer key for the TradeRiDE Scanner API. Share only with trusted clients.');
    SpreadsheetApp.flush();
    props.setProperty(TRADERIDE_KEY,key);
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const args = e && e.parameter || {};
  if (args.view === 'public') {
    const publicKey = PropertiesService.getScriptProperties().getProperty(TRADERIDE_PUBLIC_KEY);
    if (!tradeRideKeyMatches_(publicKey,args.key)) return tradeRideJson_({error:'unauthorized'});
    try { return tradeRideJson_(publicJson_(book_())); }
    catch (error) { console.error('TradeRiDE public view failed: ' + error.message); return tradeRideJson_({error:'data_unavailable'}); }
  }
  const key = PropertiesService.getScriptProperties().getProperty(TRADERIDE_KEY);
  if (!tradeRideKeyMatches_(key,args.key)) return tradeRideJson_({error:'unauthorized'});
  const view = args.view || 'all';
  if (!['all','signals','dashboard','news','my_trades','reports'].includes(view)) return tradeRideJson_({error:'invalid_view'});
  if (view === 'reports') {
    try { return tradeRideJson_({schema_version:'1.0',generated_at:tradeRideDate_(new Date()),reports:reportsJson_(book_())}); }
    catch (error) { console.error('TradeRiDE reports failed: ' + error.message); return tradeRideJson_({error:'data_unavailable'}); }
  }
  if (view === 'my_trades') {
    try { return tradeRideJson_({schema_version:'1.0',generated_at:tradeRideDate_(new Date()),my_trades:myTradesJson_(book_())}); }
    catch (error) { console.error('TradeRiDE my_trades failed: ' + error.message); return tradeRideJson_({error:'data_unavailable'}); }
  }
  try {
    return tradeRideJson_(tradeRideSnapshot_(book_(),view));
  } catch (error) {
    console.error('TradeRiDE API failed: ' + error.message);
    return tradeRideJson_({error:'data_unavailable'});
  }
}

// ---------- Phase G: My Trades (real trades the owner records) ----------
// POST body (text/plain JSON): {key, action:'open_trade'|'close_trade'|'update_trade', ...fields}. The key may also be ?key=.
// doPost writes only to the "My Trades" tab. Responses never include Settings or script properties.
const MY_TRADES_SHEET='My Trades';
const MY_TRADE_COLUMNS=['Trade ID','Open Time (IST)','Symbol','Group','TF','Side','Entry','SL','TP1','TP2','Qty','Leverage','Score','Reason',
  'Status','Exit Price','Exit Time (IST)','Result R','P&L USDT','Fees USDT','Net P&L USDT','Duration (h)',
  'Linked Signal ID','Exchange','Notes','Followed system?','Emotion','Test','Initial SL','Quote','USDT per Quote','Updated (IST)',
  'Synced At (IST)'];
const MT=Object.fromEntries(MY_TRADE_COLUMNS.map((name,i)=>[name,i]));
const EMOTIONS=['Planned','FOMO','Revenge','Early exit'];
const MY_TRADE_TFS=['15m','30m','1h','2h','4h','1d',''];

function doPost(e) {
  let body;
  try {
    const raw=e&&e.postData&&e.postData.contents||'';
    if(raw.length>10000)return tradeRideJson_({ok:false,error:'payload_too_large'});
    body=JSON.parse(raw);
    if(!body||typeof body!=='object'||Array.isArray(body))throw new Error();
  } catch (error) { return tradeRideJson_({ok:false,error:'invalid_json'}); }
  const key=PropertiesService.getScriptProperties().getProperty(TRADERIDE_KEY);
  const supplied=typeof body.key==='string'?body.key:(e.parameter&&e.parameter.key);
  if(!tradeRideKeyMatches_(key,supplied))return tradeRideJson_({ok:false,error:'unauthorized'});
  const actions={open_trade:myTradeOpen_,close_trade:myTradeClose_,update_trade:myTradeUpdate_};
  if(!Object.prototype.hasOwnProperty.call(actions,body.action))return tradeRideJson_({ok:false,error:'invalid_action'});
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(15000))return tradeRideJson_({ok:false,error:'busy_try_again'});
  try {
    const book=book_(), result=actions[body.action](book,body);
    // Phase B: copy this trade (and its audit rows) to Supabase now; if that fails the next scan retries.
    try { const c=cloudSync_(book,8000,['mine','audit']); result.cloud=c.configured?(c.errors?'pending':'synced'):'off'; }
    catch (error) { result.cloud='pending'; }
    return tradeRideJson_(result);
  } catch (error) {
    if(error.userFacing)return tradeRideJson_({ok:false,error:'invalid_input',message:error.message});
    console.error('TradeRiDE doPost failed: '+error.message);
    return tradeRideJson_({ok:false,error:'server_error'});
  } finally { lock.releaseLock(); }
}

function inputError_(message) { const error=new Error(message); error.userFacing=true; return error; }

function myNumber_(value,name,{required=false,min=0,max=Infinity,exclusiveMin=true}={}) {
  if(value===undefined||value===null||value===''){if(required)throw inputError_(name+' is required');return null;}
  const n=typeof value==='number'?value:typeof value==='string'&&/^\s*-?\d+(\.\d+)?\s*$/.test(value)?Number(value):NaN;
  if(!Number.isFinite(n)||(exclusiveMin?n<=min:n<min)||n>max)throw inputError_(name+' must be a number '+(exclusiveMin?'above ':'from ')+min+(max<Infinity?' up to '+max:''));
  return n;
}

// Plain text only; a leading = + - @ is escaped so the sheet never treats it as a formula.
function myText_(value,name,maxLength) {
  if(value===undefined||value===null)return '';
  if(typeof value!=='string')throw inputError_(name+' must be text');
  const text=value.replace(/[\u0000-\u001f\u007f]/g,' ').trim();
  if(text.length>maxLength)throw inputError_(name+' is longer than '+maxLength+' characters');
  return /^[=+\-@]/.test(text)?"'"+text:text;
}

function myChoice_(value,name,choices,fallback) {
  if(value===undefined||value===null||value==='')return fallback;
  if(!choices.includes(value))throw inputError_(name+' must be one of: '+choices.filter(Boolean).join(', '));
  return value;
}

function myTime_(value,name,fallback) {
  if(value===undefined||value===null||value==='')return fallback;
  const t=typeof value==='string'?Date.parse(value):NaN;
  if(!Number.isFinite(t))throw inputError_(name+' must be an ISO date-time, for example 2026-12-09T10:30:00+05:30');
  if(t>Date.now()+5*MINUTE)throw inputError_(name+' cannot be in the future');
  return new Date(t);
}

function myTradesSheet_(book) {
  const sheet=getSheet_(book,MY_TRADES_SHEET);
  if(sheet.getRange(1,1).getValue()===MY_TRADE_COLUMNS[0]){
    // Phase B: add the "Synced At (IST)" header once; rows are untouched.
    const last=MY_TRADE_COLUMNS.length;
    if(sheet.getRange(1,last).getValue()!==MY_TRADE_COLUMNS[last-1]){
      if(sheet.getMaxColumns()<last)sheet.insertColumnsAfter(sheet.getMaxColumns(),last-sheet.getMaxColumns());
      header_(sheet.getRange(1,last)).setValue(MY_TRADE_COLUMNS[last-1]);
    }
    return sheet;
  }
  if(sheet.getLastRow()>0)throw new Error('My Trades has another layout; nothing was written.');
  if(sheet.getMaxColumns()<MY_TRADE_COLUMNS.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),MY_TRADE_COLUMNS.length-sheet.getMaxColumns());
  header_(sheet.getRange(1,1,1,MY_TRADE_COLUMNS.length)).setValues([MY_TRADE_COLUMNS]).setWrap(true);
  sheet.setFrozenRows(1);sheet.setFrozenColumns(3);sheet.setRowHeight(1,34);sheet.setTabColor('#2979ff');
  [150,130,110,70,50,55,95,95,95,95,90,70,55,220,90,95,130,70,85,75,95,80,230,90,220,90,90,55,95,55,70,130,130]
    .forEach((w,i)=>sheet.setColumnWidth(i+1,w));
  const rows=sheet.getMaxRows()-1;
  sheet.getRange(2,MT['Followed system?']+1,rows,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['YES','NO'],true).build());
  sheet.getRange(2,MT['Emotion']+1,rows,1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(EMOTIONS,true).setAllowInvalid(true).build());
  sheet.hideColumns(MT['Initial SL']+1,3);
  return sheet;
}

function myTradeFormats_(sheet,row) {
  [MT['Open Time (IST)'],MT['Exit Time (IST)'],MT['Updated (IST)']].forEach(i=>sheet.getRange(row,i+1).setNumberFormat('yyyy-mm-dd hh:mm'));
  ['Entry','SL','TP1','TP2','Exit Price','Initial SL'].forEach(n=>sheet.getRange(row,MT[n]+1).setNumberFormat('[>=1]0.0000;[>=0.0001]0.00000;0.00000000'));
  ['Result R','P&L USDT','Fees USDT','Net P&L USDT','Duration (h)'].forEach(n=>sheet.getRange(row,MT[n]+1).setNumberFormat('0.00'));
}

// Quote currency and USDT conversion from the latest scanner quotes (Signals is read, never written).
function myQuote_(book,symbol,group) {
  const quote=group==='Stock'?'INR':group==='Forex'?symbol.replace(/=X$/,'').slice(-3):'USD';
  if(quote==='USD')return {quote,usdtPerQuote:1};
  const sheet=book.getSheetByName('Signals');
  const rows=sheet?sheet.getDataRange().getValues():[];
  const h=rows.length?rows[0].indexOf('Last Price'):-1;
  const fx=rows.find(r=>String(r[0]).toUpperCase()==='USD'+quote+'=X');
  const rate=fx&&h>=0?Number(fx[h]):NaN;
  return {quote,usdtPerQuote:rate>0?1/rate:''};
}

function myWatchlistGroup_(book,symbol) {
  const rows=book.getSheetByName('Watchlist').getDataRange().getValues().slice(1);
  const hit=rows.find(r=>String(r[0]).trim().toUpperCase()===symbol);
  return hit?String(hit[1]):null;
}

function myFindTrade_(sheet,id) {
  if(typeof id!=='string'||!/^MT-\d{8}-\d{6}-[A-Z0-9]{4}$/.test(id))throw inputError_('trade_id is not valid');
  const count=Math.max(0,sheet.getLastRow()-1);
  const ids=count?sheet.getRange(2,1,count,1).getValues().map(r=>r[0]):[];
  const index=ids.indexOf(id);
  if(index<0)throw inputError_('trade_id not found');
  const row=index+2;
  return {row,values:sheet.getRange(row,1,1,MY_TRADE_COLUMNS.length).getValues()[0]};
}

function mySideCheck_(side,entry,sl,tp1,tp2) {
  const dir=side==='BUY'?1:-1;
  if(dir*(entry-sl)<=0)throw inputError_('SL must be '+(dir>0?'below':'above')+' entry for a '+side);
  [['TP1',tp1],['TP2',tp2]].forEach(([name,v])=>{if(v!==null&&dir*(v-entry)<=0)throw inputError_(name+' must be '+(dir>0?'above':'below')+' entry for a '+side);});
}

function myTradeOpen_(book,b) {
  const sheet=myTradesSheet_(book);
  const symbol=typeof b.symbol==='string'?b.symbol.trim().toUpperCase():'';
  if(!/^[A-Z0-9][A-Z0-9.=\-]{1,24}$/.test(symbol))throw inputError_('symbol is not valid');
  const group=myWatchlistGroup_(book,symbol);
  if(!group)throw inputError_('symbol is not in the Watchlist');
  const side=myChoice_(b.side,'side',['BUY','SELL'],null);
  if(!side)throw inputError_('side is required (BUY or SELL)');
  const entry=myNumber_(b.entry,'entry',{required:true}), sl=myNumber_(b.sl,'sl',{required:true});
  const tp1=myNumber_(b.tp1,'tp1'), tp2=myNumber_(b.tp2,'tp2');
  mySideCheck_(side,entry,sl,tp1,tp2);
  const qty=myNumber_(b.qty,'qty',{required:true}), leverage=myNumber_(b.leverage,'leverage',{min:1,max:125,exclusiveMin:false})||1;
  const signalId=myText_(b.signal_id,'signal_id',140);
  if(signalId&&!myKnownSignal_(book,signalId))throw inputError_('signal_id not found in System Trades');
  const score=myNumber_(b.score,'score',{min:0,max:100,exclusiveMin:false});
  const {quote,usdtPerQuote}=myQuote_(book,symbol,group);
  const now=new Date(), opened=myTime_(b.open_time,'open_time',now);
  const id='MT-'+Utilities.formatDate(now,IST,'yyyyMMdd-HHmmss')+'-'+Utilities.getUuid().replace(/-/g,'').slice(0,4).toUpperCase();
  const row=Array(MY_TRADE_COLUMNS.length).fill('');
  const set=(name,value)=>{row[MT[name]]=value;};
  set('Trade ID',id);set('Open Time (IST)',opened);set('Symbol',symbol);set('Group',group);
  set('TF',myChoice_(b.timeframe,'timeframe',MY_TRADE_TFS,''));set('Side',side);set('Entry',entry);set('SL',sl);
  set('TP1',tp1??'');set('TP2',tp2??'');set('Qty',qty);set('Leverage',leverage);set('Score',score??'');
  set('Reason',myText_(b.reason,'reason',300));set('Status','OPEN');set('Linked Signal ID',signalId);
  set('Exchange',myText_(b.exchange,'exchange',40));set('Notes',myText_(b.notes,'notes',500));
  set('Followed system?',myChoice_(b.followed_system,'followed_system',['YES','NO'],signalId?'YES':'NO'));
  set('Emotion',myChoice_(b.emotion,'emotion',EMOTIONS.concat(['']),''));set('Test',b.test===true?'TEST':'');
  set('Initial SL',sl);set('Quote',quote);set('USDT per Quote',usdtPerQuote);set('Updated (IST)',now);
  const at=sheet.getLastRow()+1;
  sheet.getRange(at,1,1,row.length).setValues([row]);
  myTradeFormats_(sheet,at);
  auditAppend_(book,[[id,myBook_(row),'(created)','',side+' '+symbol+' · entry '+entry+' · SL '+sl+' · TP1 '+(tp1??'—')+' · TP2 '+(tp2??'—')+
    ' · qty '+qty+' · '+leverage+'x'+(signalId?' · signal '+signalId:''),'dashboard: I took this trade']]);
  return {ok:true,action:'open_trade',trade:myTradeJson_(row)};
}

function myBook_(row) { return row[MT['Test']]==='TEST'?BOOK_MINE+' · TEST':BOOK_MINE; }

function myKnownSignal_(book,id) {
  const sheet=book.getSheetByName(JOURNAL_SHEET)||book.getSheetByName(JOURNAL_LEGACY_SHEET);
  const count=sheet?Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW):0;
  return count>0&&sheet.getRange(JOURNAL_HEADER_ROW+1,20,count,1).getValues().some(r=>r[0]===id);
}

function myTradeClose_(book,b) {
  const sheet=myTradesSheet_(book);
  const {row,values}=myFindTrade_(sheet,b.trade_id);
  const v=name=>values[MT[name]];
  if(v('Status')!=='OPEN')throw inputError_('only OPEN trades can be closed');
  const exit=myNumber_(b.exit_price,'exit_price',{required:true});
  const opened=v('Open Time (IST)') instanceof Date?v('Open Time (IST)'):new Date();
  let exitTime=myTime_(b.exit_time,'exit_time',new Date());
  // The dashboard sends whole minutes, so an exit in the same minute as the open may read a few seconds earlier.
  if(exitTime<opened&&opened-exitTime<MINUTE)exitTime=opened;
  if(exitTime<opened)throw inputError_('exit_time is before the open time');
  const r=myTradeResult_(values,exit,b.fees);
  const next=values.slice();
  const set=(name,value)=>{next[MT[name]]=value;};
  set('Status',r.status);set('Exit Price',exit);set('Exit Time (IST)',exitTime);set('Result R',r.r);set('P&L USDT',r.pnl);
  set('Fees USDT',r.fees);set('Net P&L USDT',r.net);set('Duration (h)',Math.round((exitTime-opened)/36000)/100);
  if(b.notes!==undefined)set('Notes',myText_(b.notes,'notes',500));
  if(b.emotion!==undefined)set('Emotion',myChoice_(b.emotion,'emotion',EMOTIONS.concat(['']),''));
  if(b.followed_system!==undefined)set('Followed system?',myChoice_(b.followed_system,'followed_system',['YES','NO'],v('Followed system?')));
  set('Updated (IST)',new Date());set('Synced At (IST)','');
  sheet.getRange(row,1,1,next.length).setValues([next]);
  myTradeFormats_(sheet,row);
  auditAppend_(book,auditDiff_(v('Trade ID'),myBook_(next),MY_TRADE_COLUMNS,values,next,'dashboard: close trade',new Set(['Updated (IST)','Synced At (IST)'])));
  return {ok:true,action:'close_trade',trade:myTradeJson_(next)};
}

// R uses the initial SL. Fees: the value sent (USDT) or Settings "Fee % per side" on entry + exit notional.
function myTradeResult_(values,exit,feesInput) {
  const v=name=>values[MT[name]];
  const dir=v('Side')==='BUY'?1:-1, entry=Number(v('Entry')), qty=Number(v('Qty'));
  const initial=Number(v('Initial SL'))||Number(v('SL')), risk=Math.abs(entry-initial);
  const per=Number(v('USDT per Quote'));
  const round=x=>Math.round(x*100)/100;
  const pnl=per>0?round(dir*(exit-entry)*qty*per):'';
  let fees=myNumber_(feesInput,'fees',{min:0,exclusiveMin:false});
  if(fees===null)fees=per>0?round((entry+exit)*qty*per*myFeePct_()/100):'';
  const r=risk>0?Math.round(dir*(exit-entry)/risk*1000)/1000:'';
  const near=(a,b)=>Number.isFinite(a)&&Number(b)>0&&Math.abs(a-b)<=Math.abs(entry)*0.0005;
  const tp1=Number(v('TP1')), tp2=Number(v('TP2')), sl=Number(v('SL'));
  const status=near(exit,sl)||near(exit,initial)?'SL HIT':tp2>0&&dir*(exit-tp2)>=-Math.abs(entry)*0.0005?'TP2 HIT':
    tp1>0&&dir*(exit-tp1)>=-Math.abs(entry)*0.0005?'TP1 HIT':'CLOSED';
  return {status,r,pnl,fees,net:pnl===''||fees===''?'':round(pnl-fees)};
}

function myFeePct_() {
  const rows=book_().getSheetByName('Settings').getDataRange().getDisplayValues();
  const hit=rows.find(r=>r[0].trim().toLowerCase()==='fee % per side');
  const fee=hit?Number(String(hit[1]).replace(/%\s*$/,'')):0.05;
  return Number.isFinite(fee)&&fee>=0&&fee<=2?fee:0.05;
}

function myTradeUpdate_(book,b) {
  const sheet=myTradesSheet_(book);
  const {row,values}=myFindTrade_(sheet,b.trade_id);
  const v=name=>values[MT[name]];
  if(v('Status')!=='OPEN')throw inputError_('only OPEN trades can be updated');
  const allowed=['key','action','trade_id','sl','tp1','tp2','notes'];
  const extra=Object.keys(b).filter(k=>!allowed.includes(k));
  if(extra.length)throw inputError_('update_trade can change only sl, tp1, tp2, notes (got: '+extra.join(', ')+')');
  const next=values.slice();
  const sl=b.sl===undefined?Number(v('SL')):myNumber_(b.sl,'sl',{required:true});
  const tp1=b.tp1===undefined?(v('TP1')===''?null:Number(v('TP1'))):myNumber_(b.tp1,'tp1');
  const tp2=b.tp2===undefined?(v('TP2')===''?null:Number(v('TP2'))):myNumber_(b.tp2,'tp2');
  const entry=Number(v('Entry')), dir=v('Side')==='BUY'?1:-1;
  // The stop may be trailed to breakeven or into profit, so only the TP sides are checked against entry.
  [['TP1',tp1],['TP2',tp2]].forEach(([name,x])=>{if(x!==null&&dir*(x-entry)<=0)throw inputError_(name+' must be '+(dir>0?'above':'below')+' entry');});
  next[MT['SL']]=sl;next[MT['TP1']]=tp1??'';next[MT['TP2']]=tp2??'';
  if(b.notes!==undefined)next[MT['Notes']]=myText_(b.notes,'notes',500);
  next[MT['Updated (IST)']]=new Date();next[MT['Synced At (IST)']]='';
  sheet.getRange(row,1,1,next.length).setValues([next]);
  myTradeFormats_(sheet,row);
  auditAppend_(book,auditDiff_(v('Trade ID'),myBook_(next),MY_TRADE_COLUMNS,values,next,'dashboard: update trade',new Set(['Updated (IST)','Synced At (IST)'])));
  return {ok:true,action:'update_trade',trade:myTradeJson_(next)};
}

function myTradeJson_(r) {
  const v=name=>r[MT[name]];
  const n=x=>tradeRideNumber_(typeof x==='string'&&x!==''?Number(x):x);
  return {trade_id:v('Trade ID'),open_time:tradeRideDate_(v('Open Time (IST)')),symbol:v('Symbol'),group:v('Group'),timeframe:v('TF'),
    side:v('Side'),entry:n(v('Entry')),sl:n(v('SL')),tp1:n(v('TP1')),tp2:n(v('TP2')),qty:n(v('Qty')),leverage:n(v('Leverage')),
    score:n(v('Score')),reason:String(v('Reason')||''),status:v('Status'),exit_price:n(v('Exit Price')),exit_time:tradeRideDate_(v('Exit Time (IST)')),
    result_r:n(v('Result R')),pnl_usdt:n(v('P&L USDT')),fees_usdt:n(v('Fees USDT')),net_pnl_usdt:n(v('Net P&L USDT')),
    duration_h:n(v('Duration (h)')),signal_id:String(v('Linked Signal ID')||''),exchange:String(v('Exchange')||''),
    notes:String(v('Notes')||''),followed_system:v('Followed system?'),emotion:String(v('Emotion')||''),test:v('Test')==='TEST',
    quote:v('Quote'),usdt_per_quote:n(v('USDT per Quote'))};
}

function myTradesJson_(book) {
  const sheet=book.getSheetByName(MY_TRADES_SHEET);
  if(!sheet||sheet.getRange(1,1).getValue()!==MY_TRADE_COLUMNS[0])return [];
  const count=Math.max(0,sheet.getLastRow()-1);
  return count?sheet.getRange(2,1,count,MY_TRADE_COLUMNS.length).getValues().filter(r=>r[0]).map(myTradeJson_):[];
}

// ---------- Phase H: Reports (System Trades and My Trades; month, quarter, all-time) ----------
// A trade counts once it is closed with a numeric R. Period = IST month/quarter of the exit time.
// Win/loss use net P&L USDT when present, otherwise R. Breakeven = |R| <= 0.05. My Trades rows marked TEST are excluded.
const REPORT_BE_R=0.05;
const REPORT_METRICS=[['trades','Trades'],['wins','Wins'],['losses','Losses'],['breakevens','Breakevens'],['sl_hits','SL hits'],
  ['tp1_hits','TP1 hits'],['tp2_hits','TP2 hits'],['win_rate','Win rate %'],['gross_profit','Gross profit USDT'],['gross_loss','Gross loss USDT'],
  ['fees','Fees USDT'],['net_pnl','Net P&L USDT'],['avg_win','Avg win USDT'],['avg_loss','Avg loss USDT'],['profit_factor','Profit factor'],
  ['total_r','Total R'],['avg_r','Avg R'],['max_drawdown','Max drawdown USDT'],['best_trade','Best trade'],['worst_trade','Worst trade'],
  ['best_symbol','Best symbol'],['worst_symbol','Worst symbol'],['longest_losing_streak','Longest losing streak']];

function reportPeriod_(ms) {
  const d=Utilities.formatDate(new Date(ms),IST,'yyyy-MM');
  return {month:d,quarter:d.slice(0,4)+'-Q'+(Math.floor((Number(d.slice(5,7))-1)/3)+1)};
}

function reportNum_(v) { return typeof v==='number'&&Number.isFinite(v)?v:null; }

function reportRecords_(book) {
  const system=[], me=[], signals=[];
  const sys=book.getSheetByName(JOURNAL_SHEET)||book.getSheetByName(JOURNAL_LEGACY_SHEET);
  const sysCount=sys?Math.max(0,sys.getLastRow()-JOURNAL_HEADER_ROW):0;
  if(sysCount)sys.getRange(JOURNAL_HEADER_ROW+1,1,sysCount,JOURNAL_COLUMNS.length).getValues().forEach(r=>{
    if(!r[19])return;
    const signalTime=r[0] instanceof Date?+r[0]:null;
    signals.push({id:String(r[19]),signalTime,filled:Boolean(r[15])||['OPEN','TP1 HIT','TP2 HIT','SL HIT','EXPIRED (48h)'].includes(r[10])});
    const exit=r[J.exitTime] instanceof Date?+r[J.exitTime]:r[12] instanceof Date?+r[12]:null;
    if(!Number.isFinite(r[11])||!exit)return;
    system.push({id:String(r[19]),symbol:String(r[1]),group:String(r[18]),tf:String(r[2]),side:r[3]==='SELL NOW'?'Sell':'Buy',
      status:String(r[10]),r:r[11],gross:reportNum_(r[J.pnl]),fees:reportNum_(r[J.fees]),net:reportNum_(r[J.net]),exit});
  });
  const mine=book.getSheetByName(MY_TRADES_SHEET);
  const myCount=mine&&mine.getRange(1,1).getValue()===MY_TRADE_COLUMNS[0]?Math.max(0,mine.getLastRow()-1):0;
  const opened=[];
  if(myCount)mine.getRange(2,1,myCount,MY_TRADE_COLUMNS.length).getValues().forEach(r=>{
    const v=name=>r[MT[name]];
    if(!v('Trade ID')||v('Test')==='TEST')return;
    const base={id:String(v('Trade ID')),symbol:String(v('Symbol')),group:String(v('Group')),tf:String(v('TF')||'—'),
      side:v('Side')==='SELL'?'Sell':'Buy',signalId:String(v('Linked Signal ID')||''),followed:v('Followed system?')};
    opened.push({...base,open:v('Open Time (IST)') instanceof Date?+v('Open Time (IST)'):null});
    const exit=v('Exit Time (IST)') instanceof Date?+v('Exit Time (IST)'):null;
    if(v('Status')==='OPEN'||!Number.isFinite(v('Result R'))||!exit)return;
    me.push({...base,status:String(v('Status')),r:v('Result R'),gross:reportNum_(v('P&L USDT')),fees:reportNum_(v('Fees USDT')),
      net:reportNum_(v('Net P&L USDT')),exit});
  });
  return {system,me,signals,opened};
}

function reportStats_(list) {
  const trades=list.slice().sort((a,b)=>a.exit-b.exit);
  const round=v=>v===null?null:Math.round(v*100)/100;
  const value=t=>t.net!==null?t.net:null;
  const outcome=t=>Math.abs(t.r)<=REPORT_BE_R?0:(t.net!==null?Math.sign(t.net):Math.sign(t.r));
  let wins=0,losses=0,bes=0,gp=0,gl=0,fees=0,net=0,usdt=0,totalR=0,streak=0,longest=0,equity=0,peak=0,dd=0;
  const bySymbol=new Map();
  trades.forEach(t=>{
    const o=outcome(t);
    if(o>0){wins++;streak=0;}else if(o<0){losses++;streak++;longest=Math.max(longest,streak);}else{bes++;streak=0;}
    totalR+=t.r;
    if(value(t)!==null){
      usdt++;net+=t.net;fees+=t.fees||0;
      if(t.net>0)gp+=t.net;else gl-=t.net;
      equity+=t.net;peak=Math.max(peak,equity);dd=Math.max(dd,peak-equity);
    }
    bySymbol.set(t.symbol,(bySymbol.get(t.symbol)||0)+(value(t)!==null?t.net:0));
  });
  const winners=trades.filter(t=>outcome(t)>0&&value(t)!==null), losers=trades.filter(t=>outcome(t)<0&&value(t)!==null);
  const pick=(cmp)=>trades.filter(t=>value(t)!==null).sort(cmp)[0];
  const best=pick((a,b)=>b.net-a.net), worst=pick((a,b)=>a.net-b.net);
  const symbols=[...bySymbol].filter(([,v])=>Number.isFinite(v)).sort((a,b)=>b[1]-a[1]);
  const label=t=>t?t.symbol+' '+(t.net>=0?'+':'')+t.net.toFixed(2):'—';
  const symLabel=e=>e?e[0]+' '+(e[1]>=0?'+':'')+e[1].toFixed(2):'—';
  return {trades:trades.length,wins,losses,breakevens:bes,
    sl_hits:trades.filter(t=>t.status==='SL HIT').length,tp1_hits:trades.filter(t=>t.status==='TP1 HIT').length,
    tp2_hits:trades.filter(t=>t.status==='TP2 HIT').length,win_rate:trades.length?Math.round(wins/trades.length*1000)/10:null,
    gross_profit:round(gp),gross_loss:round(gl),fees:round(fees),net_pnl:round(net),
    avg_win:winners.length?round(winners.reduce((s,t)=>s+t.net,0)/winners.length):null,
    avg_loss:losers.length?round(losers.reduce((s,t)=>s+t.net,0)/losers.length):null,
    profit_factor:gl>0?round(gp/gl):gp>0?'∞':null,total_r:round(totalR),avg_r:trades.length?round(totalR/trades.length):null,
    max_drawdown:round(dd),best_trade:label(best),worst_trade:label(worst),
    best_symbol:symLabel(symbols[0]),worst_symbol:symLabel(symbols[symbols.length-1]),longest_losing_streak:longest,
    usdt_trades:usdt};
}

function reportBreakdown_(list,key) {
  const groups=new Map();
  list.forEach(t=>{const k=t[key]||'—';(groups.get(k)||groups.set(k,[]).get(k)).push(t);});
  return [...groups].map(([name,rows])=>({name,...reportStats_(rows)})).sort((a,b)=>(b.net_pnl??-1e15)-(a.net_pnl??-1e15)||b.total_r-a.total_r);
}

function reportBlock_(list) {
  const months=new Map(), quarters=new Map();
  list.forEach(t=>{
    const p=reportPeriod_(t.exit);
    (months.get(p.month)||months.set(p.month,[]).get(p.month)).push(t);
    (quarters.get(p.quarter)||quarters.set(p.quarter,[]).get(p.quarter)).push(t);
  });
  const withBreakdowns=rows=>({...reportStats_(rows),by_symbol:reportBreakdown_(rows,'symbol'),by_timeframe:reportBreakdown_(rows,'tf'),
    by_group:reportBreakdown_(rows,'group'),by_side:reportBreakdown_(rows,'side')});
  const sortKeys=m=>[...m.keys()].sort();
  return {all:withBreakdowns(list),
    months:sortKeys(months).map(k=>({period:k,...withBreakdowns(months.get(k))})),
    quarters:sortKeys(quarters).map(k=>({period:k,...withBreakdowns(quarters.get(k))})),
    equity:list.slice().sort((a,b)=>a.exit-b.exit).map(t=>({time:tradeRideDate_(new Date(t.exit)),symbol:t.symbol,net:t.net,r:t.r}))};
}

// System vs Me per month: net difference, filled signals with no linked My Trade, my trades without a signal,
// and net P&L of my closed trades marked Followed system = NO.
function reportComparison_(data) {
  const linked=new Set(data.opened.map(t=>t.signalId).filter(Boolean));
  const months=new Set();
  const add=(map,key,v)=>{months.add(key);map.set(key,(map.get(key)||0)+v);};
  const sysNet=new Map(), meNet=new Map(), skipped=new Map(), noSignal=new Map(), notFollowed=new Map();
  data.system.forEach(t=>add(sysNet,reportPeriod_(t.exit).month,t.net||0));
  data.me.forEach(t=>{
    const m=reportPeriod_(t.exit).month;add(meNet,m,t.net||0);
    if(t.followed==='NO')add(notFollowed,m,t.net||0);
  });
  data.signals.forEach(sg=>{if(sg.filled&&sg.signalTime&&!linked.has(sg.id))add(skipped,reportPeriod_(sg.signalTime).month,1);});
  data.opened.forEach(t=>{if(!t.signalId&&t.open)add(noSignal,reportPeriod_(t.open).month,1);});
  const r=v=>Math.round((v||0)*100)/100;
  return [...months].sort().map(m=>({month:m,system_net:r(sysNet.get(m)),my_net:r(meNet.get(m)),
    difference:r((meNet.get(m)||0)-(sysNet.get(m)||0)),signals_skipped:skipped.get(m)||0,trades_without_signal:noSignal.get(m)||0,
    not_followed_net:r(notFollowed.get(m))}));
}

function reportsJson_(book) {
  const data=reportRecords_(book);
  return {notes:'Closed trades only, by IST exit month/quarter. Net = after fees. Breakeven = |R| <= '+REPORT_BE_R+'. TEST rows excluded.',
    system:reportBlock_(data.system),me:reportBlock_(data.me),comparison:reportComparison_(data)};
}

function refreshReports() {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(10000))throw new Error('An update is running. Try again after it finishes.');
  try{
    const book=book_();
    writeReportsSheet_(book,reportsJson_(book));
    book.toast('Reports updated','TradeRiDE Reports');
  }finally{lock.releaseLock();}
}

function writeReportsSheet_(book,rep) {
  const sheet=getSheet_(book,'Reports');
  sheet.clear();sheet.setHiddenGridlines(true);sheet.setTabColor('#00b36b');
  let row=1;
  const title=(text,size=13)=>{sheet.getRange(row,1).setValue(text).setFontSize(size).setFontWeight('bold').setFontColor(NAVY);row++;};
  const table=(headers,rows,money=[])=>{
    header_(sheet.getRange(row,1,1,headers.length)).setValues([headers]).setWrap(true);
    if(rows.length){
      sheet.getRange(row+1,1,rows.length,headers.length).setValues(rows.map(r=>r.map(v=>v===null||v===undefined?'—':v)));
      money.forEach(c=>{
        const range=sheet.getRange(row+1,c+1,rows.length,1);
        range.setNumberFormat('#,##0.00;[Red]-#,##0.00');
      });
    } else sheet.getRange(row+1,1).setValue('No closed trades yet.').setFontColor('#526881');
    row+=Math.max(1,rows.length)+2;
  };
  const metricKeys=REPORT_METRICS.map(([k])=>k);
  const money=['gross_profit','gross_loss','fees','net_pnl','avg_win','avg_loss','max_drawdown','total_r','avg_r'].map(k=>metricKeys.indexOf(k)+1);
  title('TradeRiDE Reports',16);
  sheet.getRange(row,1).setValue('Updated '+ist_(Date.now())+' · '+rep.notes).setFontColor('#526881');row+=2;
  [['System Trades (every BUY NOW / SELL NOW, paper)',rep.system],['My Trades (real, TEST rows excluded)',rep.me]].forEach(([name,block])=>{
    title(name);
    const line=(label,stats)=>[label].concat(metricKeys.map(k=>stats[k]));
    table(['Period'].concat(REPORT_METRICS.map(([,l])=>l)),
      [line('All-time',block.all)].concat(block.quarters.map(q=>line(q.period,q)),block.months.map(m=>line(m.period,m))),money);
  });
  title('System vs Me (by month)');
  table(['Month','System net USDT','My net USDT','Me − System','Filled signals I skipped','My trades without a signal','Net of "Followed system = NO"'],
    rep.comparison.map(c=>[c.month,c.system_net,c.my_net,c.difference,c.signals_skipped,c.trades_without_signal,c.not_followed_net]),[1,2,3,6]);
  const bd=['Trades','Wins','Losses','Win rate %','Net P&L USDT','Total R','Profit factor','Max drawdown USDT'];
  const bdRow=r=>[r.name,r.trades,r.wins,r.losses,r.win_rate,r.net_pnl,r.total_r,r.profit_factor,r.max_drawdown];
  [['System',rep.system.all],['Me',rep.me.all]].forEach(([who,all])=>{
    [['Symbol','by_symbol'],['Timeframe','by_timeframe'],['Group','by_group'],['Side','by_side']].forEach(([label,key])=>{
      title(who+' · all-time by '+label);
      table([label].concat(bd),all[key].map(bdRow),[5,6,8]);
    });
  });
  sheet.setFrozenColumns(1);
  sheet.setColumnWidth(1,170);
  sheet.setColumnWidths(2,REPORT_METRICS.length,105);
}

function tradeRideKeyMatches_(key, supplied) {
  if (!key || typeof supplied !== 'string' || supplied.length !== key.length) return false;
  let difference = 0;
  for (let i=0;i<key.length;i++) difference |= key.charCodeAt(i) ^ supplied.charCodeAt(i);
  return difference === 0;
}

function tradeRideJson_(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(ContentService.MimeType.JSON);
}

function tradeRideNumber_(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function tradeRideDate_(value) {
  if (value instanceof Date && !isNaN(value)) {
    return Utilities.formatDate(value,IST,"yyyy-MM-dd'T'HH:mm:ss") + '+05:30';
  }
  const match = String(value||'').match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})(?::(\d{2}))?\s+IST/);
  return match ? match[1]+'T'+match[2]+':'+(match[3]||'00')+'+05:30' : '';
}

function tradeRideTrend_(value) {
  return /bullish/i.test(value) ? 'bullish' : /bearish/i.test(value) ? 'bearish' : '';
}

function tradeRideSignals_(sheet) {
  const actionNames = ['STRONG_BUY','BUY','WAIT','AVOID','SELL'];
  const grid = sheet.getDataRange().getValues();
  const h = new Map(grid[0].map((value,index) => [String(value),index]));
  if (!h.has('Score') || !h.has('Status/Error')) return [];
  return grid.slice(1).filter(row => row[0] && row[h.get('Status/Error')]).map(row => {
    const at = name => row[h.get(name)];
    const n = name => tradeRideNumber_(at(name));
    const pct = name => n(name) === null ? null : n(name)*100;
    const status = String(at('Status/Error'));
    return {
      symbol:String(at('Symbol')), group:String(at('Group')), source:String(at('Source') || (status.startsWith('OK - ') ? status.slice(5) : '')),
      name:String(at('Name')||''), timeframe:String(at('TF')||(!h.has('TF')&&status.startsWith('OK - ')?'15m':'')),
      htf_timeframe:String(at('HTF')||(!h.has('HTF')&&status.startsWith('OK - ')?'1h':'')),
      candle_close:tradeRideDate_(at('Candle Close (IST)')), market_closed:status.startsWith('⏸ MARKET CLOSED'),
      price:n('Last Price'), change_24h_pct:pct('24h Change'), ema8:n('EMA 8'), ema50:n('EMA 50'), ema200:n('EMA 200'),
      trend_15m:tradeRideTrend_(at('Base Trend')||at('15m Trend')),
      trend_htf:tradeRideTrend_(at('HTF Trend')||at('1H Trend')),
      trend_1h:tradeRideTrend_(at('HTF Trend')||at('1H Trend')), rsi14:n('RSI 14'),
      volume_ratio:n('Volume Ratio'), dist_ema50_pct:pct('Distance EMA 50'), atr14:n('ATR 14'), suggested_sl:n('Suggested SL'),
      cross:{type:tradeRideTrend_(at('Cross'))||'none',candles_ago:n('Candles Ago'),time:tradeRideDate_(at('Cross Time (IST)'))},
      score:n('Score'), action:actionNames[ACTIONS.indexOf(at('Action'))]||'',reason:String(at('Reason')||''),
      entry:{signal:String(at('Entry Signal')||''),entry:n('Entry'),sl:n('SL'),tp1:n('TP1'),tp2:n('TP2'),
        rr:String(at('R:R')||''),qty:n('Qty'),margin:n('Margin'),valid_until:tradeRideDate_(at('Valid Until (IST)')),
        timeframe:String(at('TF')||''),notional:n('Notional'),leverage:n('Leverage'),note:String(at('Entry Note')||'')},
      status:status.startsWith('OK - ') ? ('OK'+(status.includes(' | HTF')?' | HTF unavailable':'')) : status
    };
  });
}

function tradeRideNews_(sheet) {
  const count = Math.min(Math.max(0,sheet.getLastRow()-1),40);
  if (!count) return [];
  const range = sheet.getRange(2,1,count,4);
  const links = range.getFormulas();
  return range.getDisplayValues().map((row,i) => {
    const m = links[i][2].match(/^=HYPERLINK\("((?:[^"]|"")*)"\s*[,;]/i);
    const url = m ? m[1].replace(/""/g,'"') : '';
    return {time:tradeRideDate_(row[0]),source:row[1],title:row[2],url:/^https?:\/\//i.test(url)?url:'',
      coins:row[3].split(',').map(s=>s.trim()).filter(Boolean)};
  }).filter(row=>row.title);
}

// Phase I: entry.signal_id = the System Trades Signal ID of the live plan (same symbol, side and entry), or ''.
function linkSignalIds_(book,signals) {
  const sheet=book.getSheetByName(JOURNAL_SHEET)||book.getSheetByName(JOURNAL_LEGACY_SHEET);
  const count=sheet?Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW):0;
  const rows=count?sheet.getRange(JOURNAL_HEADER_ROW+1,1,count,20).getValues()
    .filter(r=>r[19]&&['AWAITING ENTRY','OPEN'].includes(r[10])):[];
  signals.forEach(row=>{
    if(!row.entry)return;
    const side=/SELL/.test(row.entry.signal)?'SELL NOW':'BUY NOW';
    const hit=rows.filter(r=>r[1]===row.symbol&&r[3]===side&&Math.abs(Number(r[4])-row.entry.entry)<=Math.abs(row.entry.entry)*1e-9).pop();
    row.entry.signal_id=hit?String(hit[19]):'';
  });
}

function tradeRideSnapshot_(book,view) {
  const output = {schema_version:'1.0',generated_at:tradeRideDate_(new Date()),cloud:cloudStatusJson_()};
  if (view === 'news') {
    output.news = tradeRideNews_(book.getSheetByName('News'));
    output.news_status = String(book.getSheetByName('News')?.getRange('F1').getDisplayValue()||'').slice(0,200);
    return output;
  }
  const dashboard = book.getSheetByName('Dashboard');
  const update = dashboard.getRange('A2:A4').getDisplayValues().flat();
  const elapsed = update[1].match(/([\d.]+) seconds?/);
  output.scan = {last_run:tradeRideDate_(update[0]),auto_scan:/AUTO SCAN ON/i.test(update[2]),
    run_seconds:elapsed ? Number(elapsed[1]) : null};
  const signals = tradeRideSignals_(book.getSheetByName('Signals'));
  linkSignalIds_(book,signals);
  if (view !== 'dashboard') output.signals = signals;
  if (view !== 'signals') {
    const fearText = dashboard.getRange('A6').getDisplayValue();
    const fear = fearText.match(/^(\d+)\s*·\s*(.+)$/);
    const btc = signals.find(row => row.symbol === 'BTCUSDT' && row.status === 'OK');
    const mood = dashboard.getRange('D6:D7').getDisplayValues().flat();
    const moodParts = mood[0].split('·');
    const btcScore = mood[1].match(/(\d+)\/100/);
    output.market = {fear_greed:{value:fear ? Number(fear[1]) : null,label:fear ? fear[2] : '',
      history_7d:dashboard.getRange('H6:N6').getValues()[0].filter(value=>tradeRideNumber_(value)!==null)},
      btc:btc ? {price:btc.price,trend_15m:btc.trend_15m,trend_htf:btc.trend_htf,trend_1h:btc.trend_htf,
        timeframe:btc.timeframe,htf_timeframe:btc.htf_timeframe,score:btc.score} :
        {price:null,trend_15m:tradeRideTrend_(moodParts[0]),trend_htf:tradeRideTrend_(moodParts[1]),
          trend_1h:tradeRideTrend_(moodParts[1]),timeframe:'',htf_timeframe:'',score:btcScore?Number(btcScore[1]):null}};
    const summary = {bullish:0,bearish:0,strong_buy:0,buy:0,wait:0,avoid:0,sell:0};
    signals.forEach(row => {
      if (row.market_closed || /^ERROR/i.test(row.status)) return;
      if (row.trend_15m) summary[row.trend_15m]++;
      if (row.action) summary[row.action.toLowerCase()]++;
    });
    output.summary = summary;
  }
  if (view === 'all' || view === 'dashboard') {
    output.journal = journalSummaryJson_(book);
    output.backtest = backtestJson_(book);
  }
  if (view === 'all') output.news = tradeRideNews_(book.getSheetByName('News'));
  if (view === 'all' || view === 'news') output.news_status = String(book.getSheetByName('News')?.getRange('F1').getDisplayValue()||'').slice(0,200);
  return output;
}

function testTradeRiDEApi() {
  const key = PropertiesService.getScriptProperties().getProperty(TRADERIDE_KEY);
  const invalid = JSON.parse(doGet({parameter:{key:'wrong'}}).getContent());
  if (invalid.error !== 'unauthorized') throw new Error('Wrong-key test failed');
  ['all','signals','dashboard','news'].forEach(view => {
    const result = JSON.parse(doGet({parameter:{key,view}}).getContent());
    if (result.error || result.schema_version !== '1.0') throw new Error('View failed: ' + view);
    console.log(view + ' OK. ' + Object.keys(result).join(', ') + ' | ' +
      (result.signals ? result.signals.length + ' signals; ' : '') + (result.news ? result.news.length + ' headlines' : ''));
  });
}

// ---------- Sheet formulas for checking data (read-only; the scanner does not use them) ----------
// Same public endpoint as the scanner (data-api.binance.vision; api.binance.com often refuses Google servers).
// =BINANCE_TICKER("BTCUSDT") -> Price | 24h High | 24h Low | 24h Volume | 24h Change %
// =BINANCE_KLINES("BTCUSDT","15m",100) -> closed candles only (the running candle is left out, like the scanner).
const CHECK_INTERVALS=['1m','3m','5m','15m','30m','1h','2h','4h','6h','8h','12h','1d','3d','1w'];
function checkSymbol_(symbol) {
  const s=String(symbol||'').trim().toUpperCase();
  if(!/^[A-Z0-9]{2,20}$/.test(s))throw new Error('Symbol like BTCUSDT');
  return s==='TONUSDT'?'GRAMUSDT':s;
}
function checkFetch_(url) {
  const response=UrlFetchApp.fetch(url,{muteHttpExceptions:true});
  if(response.getResponseCode()!==200)throw new Error('Binance HTTP '+response.getResponseCode());
  return JSON.parse(response.getContentText());
}
/** Live 24h ticker from Binance public market data. @customfunction */
function BINANCE_TICKER(symbol) {
  const d=checkFetch_('https://data-api.binance.vision/api/v3/ticker/24hr?symbol='+encodeURIComponent(checkSymbol_(symbol)));
  return [[Number(d.lastPrice),Number(d.highPrice),Number(d.lowPrice),Number(d.volume),Number(d.priceChangePercent)/100]];
}
/** Closed OHLCV candles from Binance public market data, IST times. @customfunction */
function BINANCE_KLINES(symbol,interval,limit) {
  const tf=String(interval||'15m').trim();
  if(!CHECK_INTERVALS.includes(tf))throw new Error('Interval: '+CHECK_INTERVALS.join(', '));
  const n=Math.max(1,Math.min(999,Math.floor(Number(limit)||100)));
  const raw=checkFetch_('https://data-api.binance.vision/api/v3/klines?symbol='+encodeURIComponent(checkSymbol_(symbol))+
    '&interval='+tf+'&limit='+(n+1));
  const closed=raw.filter(k=>Number(k[6])<Date.now()).slice(-n);
  return [['Open Time (IST)','Open','High','Low','Close','Volume']].concat(closed.map(k=>
    [Utilities.formatDate(new Date(Number(k[0])),IST,'yyyy-MM-dd HH:mm'),Number(k[1]),Number(k[2]),Number(k[3]),Number(k[4]),Number(k[5])]));
}

// ---------- Phase A: proof & audit ----------
// Audit Log: one row per created trade and per changed field on System Trades and My Trades. The script only appends.
// Record Hash: SHA-256 of the fixed plan (ID, signal time, symbol, side, entry, SL, TP1, TP2), sent in Telegram at signal time,
// so anyone can later recompute it from the row and see the plan was not changed afterwards.
const AUDIT_SHEET='Audit Log';
const AUDIT_COLUMNS=['Time (IST)','Trade ID','Book','Field','Old','New','Source','Synced At (IST)'];
// Per-scan housekeeping on open System Trades (not trade data); logging them would add a row every 15 minutes per open trade.
const AUDIT_QUIET=new Set(['Checked Through (IST)','Last Close','Data Status','Synced At (IST)']);
const BOOK_SYSTEM='System (paper)', BOOK_MINE='My Trades (real)';
const PUBLISH_SETTINGS=[
  ['Publish signals to Telegram channel',false,'Tick to post every BUY NOW / SELL NOW and its final result (with the SHA-256 record hash) to the channel below. Uses the same bot token; add the bot to the channel as an admin.'],
  ['Telegram channel ID','','Channel username like @traderide_signals, or numeric ID like -1001234567890.']];
const CHANNEL_QUEUE='DASH_CHANNEL_QUEUE_V1';
const TRADERIDE_PUBLIC_KEY='TRADERIDE_PUBLIC_KEY_V1';
const FINAL_STATUSES=['TP1 HIT','TP2 HIT','SL HIT','EXPIRED (48h)','ENTRY EXPIRED'];

function auditSheet_(book) {
  let sheet=book.getSheetByName(AUDIT_SHEET);
  if(sheet&&sheet.getRange(1,1).getValue()===AUDIT_COLUMNS[0]){
    if(sheet.getRange(1,AUDIT_COLUMNS.length).getValue()!==AUDIT_COLUMNS[AUDIT_COLUMNS.length-1])
      header_(sheet.getRange(1,AUDIT_COLUMNS.length)).setValue(AUDIT_COLUMNS[AUDIT_COLUMNS.length-1]);
    return sheet;
  }
  if(sheet&&sheet.getLastRow()>0)throw new Error('Audit Log has another layout; nothing was written.');
  sheet=sheet||book.insertSheet(AUDIT_SHEET);
  if(sheet.getMaxColumns()<AUDIT_COLUMNS.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),AUDIT_COLUMNS.length-sheet.getMaxColumns());
  header_(sheet.getRange(1,1,1,AUDIT_COLUMNS.length)).setValues([AUDIT_COLUMNS]);
  sheet.setFrozenRows(1);sheet.setTabColor('#8d6e63');
  [140,250,130,170,200,200,190,130].forEach((w,i)=>sheet.setColumnWidth(i+1,w));
  try {
    // Only the owner (and this script, which runs as the owner) can write here.
    const protection=sheet.protect().setDescription('Audit Log is append-only: rows are added by the script and never edited.');
    protection.addEditor(Session.getEffectiveUser());
    protection.removeEditors(protection.getEditors());
    if(protection.canDomainEdit())protection.setDomainEdit(false);
  } catch (error) { console.log('Audit Log protection not set: '+error.message); }
  return sheet;
}

function auditValue_(value) {
  if(value instanceof Date)return Utilities.formatDate(value,IST,'yyyy-MM-dd HH:mm:ss');
  if(value===null||value===undefined)return '';
  if(typeof value==='number'||value==='')return value;
  const text=String(value).slice(0,500);
  return /^[=+\-@]/.test(text)?"'"+text:text;
}

function auditSame_(a,b) {
  if(a instanceof Date||b instanceof Date)return a instanceof Date&&b instanceof Date&&+a===+b;
  return a===b||(a===''&&b===null)||(a===null&&b==='');
}

// entries: [tradeId, book, field, old, new, source]. Never throws: a failed audit write must not undo a saved trade.
function auditAppend_(book,entries) {
  if(!entries.length)return;
  try {
    const sheet=auditSheet_(book), now=new Date(), at=sheet.getLastRow()+1;
    if(at+entries.length-1>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),at+entries.length-1-sheet.getMaxRows());
    sheet.getRange(at,1,entries.length,AUDIT_COLUMNS.length)
      .setValues(entries.map(e=>[now].concat(e.slice(0,2),[e[2]],e.slice(3,5).map(auditValue_),[e[5],''])));
    sheet.getRange(at,1,entries.length,1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  } catch (error) { console.error('AUDIT write failed ('+entries.length+' rows): '+error.message); }
}

function auditDiff_(id,bookLabel,columns,before,after,source,skip) {
  const out=[];
  columns.forEach((name,i)=>{
    if(skip&&skip.has(name)||auditSame_(before[i],after[i]))return;
    out.push([id,bookLabel,name,before[i],after[i],source]);
  });
  return out;
}

// ---- record hash ----
function hashNum_(value) {
  const n=Number(value);
  return value===''||value===null||!Number.isFinite(n)?'':String(Number(n.toPrecision(12)));
}
function hashTime_(value) {
  const ms=value instanceof Date?+value:Number(value);
  return Number.isFinite(ms)?new Date(Math.round(ms/MINUTE)*MINUTE).toISOString().slice(0,16)+'Z':'';
}
// Text that is hashed, e.g. "TRADERIDE-V1|BTCUSDT|...|2026-12-09T05:45Z|BTCUSDT|BUY NOW|47470.81|47180.81|47905.81|48195.81"
function tradeHashText_(id,time,symbol,side,entry,sl,tp1,tp2) {
  return ['TRADERIDE-V1',id,hashTime_(time),symbol,side,hashNum_(entry),hashNum_(sl),hashNum_(tp1),hashNum_(tp2)].join('|');
}
function sha256Hex_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8)
    .map(b=>((b+256)%256).toString(16).padStart(2,'0')).join('');
}
function systemRecordHash_(r) { return sha256Hex_(tradeHashText_(r[19],r[0],r[1],r[3],r[4],r[5],r[6],r[7])); }
function planHash_(row) {
  const s=row.entryState, p=s&&s.plan;
  if(!p)return '';
  return sha256Hex_(tradeHashText_(row.item.symbol+'|'+s.id,p.openedAt,row.item.symbol,p.side>0?'BUY NOW':'SELL NOW',p.entry,p.sl,p.tp1,p.tp2));
}

// Fills the hash for rows logged before Phase A (the hashed fields never change, so the value is the same).
function backfillRecordHashes_(sheet,existing,first) {
  const filled=[];
  existing.forEach((r,i)=>{ if(r[19]&&!r[J.hash]){r[J.hash]=systemRecordHash_(r);filled.push(i);} });
  if(!filled.length)return [];
  sheet.getRange(first,J.hash+1,existing.length,1).setValues(existing.map(r=>[r[J.hash]]));
  return filled.map(i=>[existing[i][19],BOOK_SYSTEM,JOURNAL_COLUMNS[J.hash],'',existing[i][J.hash],'backfill (hash added after the signal)']);
}

// ---- Telegram channel ----
function publishSettings_(book,data) {
  const missing=PUBLISH_SETTINGS.filter(([name])=>!(name.toLowerCase() in data));
  if(missing.length){
    const sheet=book.getSheetByName('Settings'), row=sheet.getLastRow()+1;
    sheet.getRange(row,1,missing.length,2).setValues(missing.map(([name,value])=>[name,value]));
    missing.forEach(([name,,note],i)=>{
      const cell=sheet.getRange(row+i,2).setNote(note);
      if(name===PUBLISH_SETTINGS[0][0])try{cell.insertCheckboxes();}catch(e){}
      else cell.setNumberFormat('@');
    });
  }
  const on=String(data['publish signals to telegram channel']||'').trim().toUpperCase()==='TRUE';
  const channel=String(data['telegram channel id']||'').trim();
  return {on,channel:/^(@[A-Za-z][A-Za-z0-9_]{4,31}|-?\d{5,20})$/.test(channel)?channel:''};
}

// QA 2026-12-10: decimals follow the price size, same rule as the dashboard (EURUSD 1.0886, gold 3790.30, ARB 0.1032).
function priceDigits_(v) { const a=Math.abs(Number(v)); return !Number.isFinite(a)?2:a>=100?2:a>=10?3:a>=0.1?4:a>=0.01?5:a>=0.0001?6:8; }
function priceFmt_(v) { return '0.'+'0'.repeat(priceDigits_(v===''?0:v)); }

function channelPrice_(v) {
  const n=Number(v);
  if(v===''||!Number.isFinite(n))return '—';
  return n.toFixed(priceDigits_(n));
}
function channelTime_(v) { return v instanceof Date?Utilities.formatDate(new Date(Math.round(+v/MINUTE)*MINUTE),IST,'yyyy-MM-dd HH:mm')+' IST':'—'; }

function channelSignalText_(r) {
  return ['📣 TradeRiDE · '+BOOK_SYSTEM,
    (r[3]==='BUY NOW'?'🟢 ':'🔴 ')+r[3]+' · '+r[1]+' · '+r[2],
    'Entry '+channelPrice_(r[4])+' | SL '+channelPrice_(r[5])+' | TP1 '+channelPrice_(r[6])+' | TP2 '+channelPrice_(r[7]),
    'Score '+(r[8]===''?'—':r[8])+' · '+String(r[9]||'—'),
    'Signal time '+channelTime_(r[0]),'ID '+r[19],'🔒 SHA-256 '+r[J.hash]].join('\n');
}

function channelResultText_(r) {
  const status=String(r[10]);
  const icon=status==='SL HIT'?'❌':status==='ENTRY EXPIRED'?'⌛':status==='EXPIRED (48h)'?'⏱':'✅';
  const result=Number.isFinite(r[11])?(r[11]>0?'+':'')+r[11].toFixed(2)+'R (before fees)':'not filled, no result';
  return ['🏁 TradeRiDE · '+BOOK_SYSTEM+' · RESULT',icon+' '+status+' · '+r[1]+' · '+r[2]+' · '+(r[3]==='BUY NOW'?'BUY':'SELL'),
    status==='ENTRY EXPIRED'?'Entry '+channelPrice_(r[4])+' was not reached in time':'Entry '+channelPrice_(r[4])+' → Exit '+channelPrice_(r[J.exitPrice]),
    'Result '+result,'Closed '+channelTime_(r[J.exitTime] instanceof Date?r[J.exitTime]:r[12]),'ID '+r[19],'🔒 SHA-256 '+r[J.hash]].join('\n');
}

// Sends queued channel posts in order (signal before its result). Failed posts stay queued for the next scan.
function publishChannel_(events,settings,props) {
  const pub=settings.publish||{};
  const ready=pub.on&&pub.channel&&/^\d+:[A-Za-z0-9_-]+$/.test(settings.token||'');
  if(!ready){props.deleteProperty(CHANNEL_QUEUE);return;}
  let queue=[];
  try{queue=JSON.parse(props.getProperty(CHANNEL_QUEUE)||'[]');}catch(e){queue=[];}
  (events&&events.created||[]).forEach(r=>queue.push(channelSignalText_(r)));
  (events&&events.closed||[]).forEach(r=>queue.push(channelResultText_(r)));
  if(queue.length>100){console.log('Telegram channel queue trimmed: '+(queue.length-100)+' oldest posts dropped');queue=queue.slice(-100);}
  const endpoint='https://api.telegram.org/bot'+settings.token+'/sendMessage', stop=Date.now()+20000;
  let sent=0;
  while(sent<queue.length&&sent<20&&Date.now()<stop){
    let ok=false;
    try {
      const response=UrlFetchApp.fetch(endpoint,{method:'post',muteHttpExceptions:true,
        payload:{chat_id:pub.channel,text:queue[sent],disable_web_page_preview:'true'}});
      ok=JSON.parse(response.getContentText()).ok===true;
    } catch (error) { ok=false; }
    if(!ok){console.log('Telegram channel post failed; '+(queue.length-sent)+' kept for the next scan');break;}
    sent++;
  }
  queue=queue.slice(sent);
  if(queue.length)props.setProperty(CHANNEL_QUEUE,JSON.stringify(queue));
  else props.deleteProperty(CHANNEL_QUEUE);
}

// ---- public view (separate key): System (paper) monthly stats and closed trades only ----
function setupPublicKey() { writePublicKey_(false); }
function rotatePublicKey() {
  writePublicKey_(true);
  book_().toast('New public key in Settings. The previous public link stops working.','TradeRiDE Scanner');
}
function writePublicKey_(rotate) {
  const props=PropertiesService.getScriptProperties();
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let key=props.getProperty(TRADERIDE_PUBLIC_KEY);
    if(rotate||!key)key='pub'+Utilities.getUuid().replace(/-/g,'').slice(0,21);
    const settings=book_().getSheetByName('Settings');
    const labels=settings.getRange(1,1,Math.max(1,settings.getLastRow()),1).getDisplayValues();
    const index=labels.findIndex(row=>row[0]==='TradeRiDE Public Key');
    const row=index<0?settings.getLastRow()+1:index+1;
    settings.getRange(row,1,1,2).setNumberFormat('@').setValues([['TradeRiDE Public Key',key]]);
    settings.getRange(row,2).setNote('Public key for ?view=public&key=… Shows only System (paper) monthly stats and closed trades. Safe to share; rotate to revoke.');
    SpreadsheetApp.flush();
    props.setProperty(TRADERIDE_PUBLIC_KEY,key);
  } finally { lock.releaseLock(); }
}

function publicJson_(book) {
  const sheet=book.getSheetByName(JOURNAL_SHEET)||book.getSheetByName(JOURNAL_LEGACY_SHEET);
  const count=sheet?Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW):0;
  const rows=count?sheet.getRange(JOURNAL_HEADER_ROW+1,1,count,JOURNAL_COLUMNS.length).getValues():[];
  const n=v=>tradeRideNumber_(v);
  const round=v=>Math.round(v*1000)/1000;
  const closed=rows.filter(r=>r[19]&&Number.isFinite(r[11])&&(r[J.exitTime] instanceof Date||r[12] instanceof Date)).map(r=>{
    const exit=r[J.exitTime] instanceof Date?r[J.exitTime]:r[12];
    // Fees in R from the plan's own notional (a ratio, so no capital or size is revealed).
    const notional=Number(r[J.notional]), fees=Number(r[J.fees]), risk=Math.abs(r[4]-r[5]);
    const feeR=notional>0&&risk>0&&r[J.fees]!==''&&Number.isFinite(fees)?fees/(notional*risk/r[4]):null;
    return {id:String(r[19]),signal_time:tradeRideDate_(r[0]),symbol:String(r[1]),group:String(r[18]),timeframe:String(r[2]),
      side:r[3]==='SELL NOW'?'sell':'buy',entry:n(r[4]),sl:n(r[5]),tp1:n(r[6]),tp2:n(r[7]),fill_time:tradeRideDate_(r[15]),
      exit_time:tradeRideDate_(exit),exit_price:n(r[J.exitPrice]),status:String(r[10]),result_r:round(r[11]),
      net_r:feeR===null?null:round(r[11]-feeR),exit_model:String(r[J.model]||'legacy'),record_hash:String(r[J.hash]||''),_exit:+exit};
  }).sort((a,b)=>a._exit-b._exit);
  const months=new Map();
  closed.forEach(t=>{
    const key=Utilities.formatDate(new Date(t._exit),IST,'yyyy-MM');
    if(!months.has(key))months.set(key,[]);
    months.get(key).push(t);
  });
  const stats=(list,month)=>{
    const rs=list.map(t=>t.result_r), nets=list.map(t=>t.net_r).filter(v=>v!==null);
    const gain=rs.filter(r=>r>0).reduce((a,b)=>a+b,0), loss=-rs.filter(r=>r<0).reduce((a,b)=>a+b,0);
    const wins=rs.filter(r=>r>REPORT_BE_R).length, losses=rs.filter(r=>r<-REPORT_BE_R).length;
    return {month,trades:list.length,wins,losses,breakevens:list.length-wins-losses,win_rate:list.length?round(wins/list.length):null,
      total_r:round(rs.reduce((a,b)=>a+b,0)),avg_r:list.length?round(rs.reduce((a,b)=>a+b,0)/list.length):null,
      total_net_r:nets.length?round(nets.reduce((a,b)=>a+b,0)):null,profit_factor:loss>0?round(gain/loss):null,
      best_r:rs.length?Math.max(...rs):null,worst_r:rs.length?Math.min(...rs):null};
  };
  return {schema_version:'1.0',generated_at:tradeRideDate_(new Date()),book:BOOK_SYSTEM,
    notes:'Paper trades recorded automatically by the TradeRiDE scanner. R before fees; net_r after the fee in Settings. '+
      'record_hash = SHA-256 of the plan, published at signal time. Months by IST exit date.',
    all_time:stats(closed,'all'),monthly:[...months].map(([m,list])=>stats(list,m)).reverse(),
    closed_trades:closed.slice(-1000).reverse().map(({_exit,...t})=>t)};
}

// ---------- Phase B: Supabase cloud copy (system of record) ----------
// URL and service key live ONLY in Script Properties (set from the menu). They are never written to the Sheet,
// returned by doGet/doPost, logged, or sent anywhere except the Supabase project itself.
// Each tab has a "Synced At (IST)" column: blank = not in Supabase yet. Rows are retried every run; failures go to "Sync Errors".
// The Sheet never depends on Supabase: every cloud call is wrapped so a failure only leaves rows unsynced.
const SUPA_URL_PROP='SUPABASE_URL', SUPA_KEY_PROP='SUPABASE_SERVICE_KEY';
const CLOUD_LAST_SYNC='CLOUD_LAST_SYNC_V1', CLOUD_LAST_ERROR='CLOUD_LAST_ERROR_V1', CLOUD_HEARTBEAT='CLOUD_HEARTBEAT_DAY_V1';
const SYNC_ERRORS_SHEET='Sync Errors';
const SYNC_ERROR_COLUMNS=['Time (IST)','Table','Rows','HTTP','Error'];
const CLOUD_BATCH=200;

// For the dashboard indicator: only times, never the project URL or key.
function cloudStatusJson_() {
  const p=PropertiesService.getScriptProperties();
  const time=v=>{const d=new Date(v||'');return v&&!isNaN(d)?tradeRideDate_(d):null;};
  let errorAt=null;
  try { errorAt=time(JSON.parse(p.getProperty(CLOUD_LAST_ERROR)||'{}').at); } catch (e) {}
  return {connected:Boolean(cloudConfig_()),last_sync:time(p.getProperty(CLOUD_LAST_SYNC)),last_error_at:errorAt};
}

function cloudConfig_() {
  const p=PropertiesService.getScriptProperties();
  const url=p.getProperty(SUPA_URL_PROP), key=p.getProperty(SUPA_KEY_PROP);
  return url&&key?{url,key}:null;
}

// One REST call. Legacy service_role keys are JWTs (also sent as Bearer); new sb_secret_ keys go in apikey only.
function cloudRequest_(cfg,method,path,body,prefer) {
  const headers={apikey:cfg.key};
  if(/^eyJ/.test(cfg.key))headers.Authorization='Bearer '+cfg.key;
  if(prefer)headers.Prefer=prefer;
  const options={method,headers,muteHttpExceptions:true,contentType:'application/json',followRedirects:false};
  if(body!==undefined)options.payload=JSON.stringify(body);
  let last={code:0,text:'',headers:{}};
  for(let attempt=0;attempt<2;attempt++){
    try {
      const res=UrlFetchApp.fetch(cfg.url+'/rest/v1/'+path,options);
      last={code:res.getResponseCode(),text:res.getContentText(),headers:res.getAllHeaders?res.getAllHeaders():{}};
    } catch (error) { last={code:0,text:String(error.message||error),headers:{}}; }
    if(last.code>0&&last.code<500)break;
    if(attempt===0)Utilities.sleep(1500);
  }
  return last;
}

function cloudErrorText_(res) {
  let text=res.text||'';
  try { const j=JSON.parse(text); text=[j.message,j.details,j.hint,j.code].filter(Boolean).join(' · '); } catch(e) {}
  return String(text).replace(/eyJ[\w.-]+|sb_secret_\w+/g,'[key]').slice(0,400)||'no response';
}

function syncErrorsSheet_(book) {
  const sheet=getSheet_(book,SYNC_ERRORS_SHEET);
  if(sheet.getRange(1,1).getValue()!==SYNC_ERROR_COLUMNS[0]){
    header_(sheet.getRange(1,1,1,SYNC_ERROR_COLUMNS.length)).setValues([SYNC_ERROR_COLUMNS]);
    sheet.setFrozenRows(1);sheet.setTabColor('#c62828');
    [140,120,240,60,520].forEach((w,i)=>sheet.setColumnWidth(i+1,w));
  }
  return sheet;
}

function logSyncErrors_(book,errors) {
  if(!errors.length)return;
  try {
    const sheet=syncErrorsSheet_(book), at=sheet.getLastRow()+1, now=new Date();
    sheet.getRange(at,1,errors.length,SYNC_ERROR_COLUMNS.length).setValues(errors.map(e=>[now,e.table,e.rows,e.code,e.message]));
    sheet.getRange(at,1,errors.length,1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  } catch (error) { console.error('Sync Errors tab write failed: '+error.message); }
}

// ---- value helpers ----
const dbNum_=v=>v===''||v===null||v===undefined||!Number.isFinite(Number(v))?null:Number(Number(v).toPrecision(12));
const dbTime_=v=>v instanceof Date&&!isNaN(v)?v.toISOString():null;
const dbText_=v=>v===''||v===null||v===undefined?null:String(v).replace(/^'(?=[=+\-@])/,'');
const rowToJson_=row=>row.map(v=>v instanceof Date?{d:v.toISOString()}:v);
const rowFromJson_=row=>(Array.isArray(row)?row:[]).map(v=>v&&typeof v==='object'&&typeof v.d==='string'?new Date(v.d):v);
function rrText_(entry,sl,tp1,tp2) {
  const risk=Math.abs(entry-sl);
  if(!(risk>0))return null;
  const r=tp=>Number.isFinite(Number(tp))&&tp!==''?'1:'+(Math.abs(tp-entry)/risk).toFixed(2):'—';
  return r(tp1)+' / '+r(tp2);
}

// ---- Sheet row → database row ----
function cloudSignalRow_(r) {
  return {id:String(r[19]),created_at:dbTime_(r[0]),symbol:String(r[1]),grp:dbText_(r[18]),timeframe:dbText_(r[2]),
    side:r[3]==='SELL NOW'?'SELL':'BUY',action:String(r[3]),score:dbNum_(r[8]),entry:dbNum_(r[4]),sl:dbNum_(r[5]),
    tp1:dbNum_(r[6]),tp2:dbNum_(r[7]),rr:rrText_(r[4],r[5],r[6],r[7]),reason:dbText_(r[9]),source:dbText_(r[14]),
    record_hash:dbText_(r[J.hash])};
}
function cloudSystemRow_(r) {
  const final=FINAL_STATUSES.includes(String(r[10]));
  return {trade_id:String(r[19]),signal_id:String(r[19]),opened_at:dbTime_(r[0]),symbol:String(r[1]),grp:dbText_(r[18]),
    timeframe:dbText_(r[2]),side:r[3]==='SELL NOW'?'SELL':'BUY',entry:dbNum_(r[4]),sl:dbNum_(r[5]),tp1:dbNum_(r[6]),tp2:dbNum_(r[7]),
    qty:dbNum_(r[J.qty]),leverage:dbNum_(r[J.leverage]),status:dbText_(r[10]),exit_price:dbNum_(r[J.exitPrice]),
    closed_at:final?dbTime_(r[J.exitTime] instanceof Date?r[J.exitTime]:r[12]):null,result_r:dbNum_(r[11]),
    pnl_usdt:dbNum_(r[J.pnl]),fees_usdt:dbNum_(r[J.fees]),net_pnl_usdt:dbNum_(r[J.net]),record_hash:dbText_(r[J.hash]),
    is_test:false,sheet_row:rowToJson_(r.slice(0,J.synced))};
}
function cloudMyRow_(r) {
  const v=name=>r[MT[name]];
  const followed=v('Followed system?')==='YES'?true:v('Followed system?')==='NO'?false:null;
  return {trade_id:String(v('Trade ID')),linked_signal_id:dbText_(v('Linked Signal ID')),opened_at:dbTime_(v('Open Time (IST)')),
    symbol:String(v('Symbol')),side:String(v('Side')),entry:dbNum_(v('Entry')),sl:dbNum_(v('SL')),tp1:dbNum_(v('TP1')),tp2:dbNum_(v('TP2')),
    qty:dbNum_(v('Qty')),leverage:dbNum_(v('Leverage')),exchange:dbText_(v('Exchange')),status:dbText_(v('Status')),
    exit_price:dbNum_(v('Exit Price')),closed_at:dbTime_(v('Exit Time (IST)')),pnl_usdt:dbNum_(v('P&L USDT')),
    fees_usdt:dbNum_(v('Fees USDT')),net_pnl_usdt:dbNum_(v('Net P&L USDT')),result_r:dbNum_(v('Result R')),followed_system:followed,
    emotion_tag:dbText_(v('Emotion')),notes:dbText_(v('Notes')),is_test:v('Test')==='TEST',
    updated_at:dbTime_(v('Updated (IST)'))||new Date().toISOString(),sheet_row:rowToJson_(r.slice(0,MT['Synced At (IST)']))};
}
function cloudAuditRow_(r,sheetRow) {
  return {id:sheetRow,at:dbTime_(r[0]),table_name:String(r[2]).indexOf('System')===0?'system_trades':'my_trades',
    record_id:String(r[1]),field:String(r[3]),old_value:dbText_(r[4]),new_value:dbText_(r[5]),source:dbText_(r[6])};
}

// Sends rows in batches of 200 and returns the indexes that reached Supabase.
function cloudPushBatches_(cfg,items,send,errors,deadline,table) {
  const done=[];
  for(let a=0;a<items.length;a+=CLOUD_BATCH){
    if(Date.now()>deadline){errors.push({table,rows:(items.length-a)+' rows waiting (time limit)',code:'',message:'Will continue next run'});break;}
    const batch=items.slice(a,a+CLOUD_BATCH), res=send(batch.map(x=>x.body));
    if(res.code>=200&&res.code<300)batch.forEach(x=>done.push(x.index));
    else errors.push({table,rows:batch.length+' rows: '+batch.slice(0,3).map(x=>x.id).join(', ')+(batch.length>3?' …':''),
      code:res.code,message:cloudErrorText_(res)});
  }
  return done;
}

function markSynced_(sheet,firstRow,col,values,indexes,now) {
  if(!indexes.length)return;
  indexes.forEach(i=>{values[i][col]=now;});
  sheet.getRange(firstRow,col+1,values.length,1).setValues(values.map(r=>[r[col]])).setNumberFormat('yyyy-mm-dd hh:mm:ss');
}

function cloudSyncSystem_(book,cfg,errors,deadline,now) {
  const sheet=book.getSheetByName(JOURNAL_SHEET);
  if(!sheet||sheet.getRange(JOURNAL_HEADER_ROW,1).getValue()!==JOURNAL_COLUMNS[0])return 0;
  upgradeJournalHeaders_(sheet);
  const count=Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW), first=JOURNAL_HEADER_ROW+1;
  if(!count)return 0;
  const rows=sheet.getRange(first,1,count,JOURNAL_COLUMNS.length).getValues();
  // A row needs its hash first (filled on the next scan for rows logged before Phase A).
  const items=rows.map((r,index)=>({r,index})).filter(({r})=>r[19]&&!r[J.synced]&&r[J.hash])
    .map(({r,index})=>({index,id:r[19],body:{signal:cloudSignalRow_(r),trade:cloudSystemRow_(r)}}));
  const done=cloudPushBatches_(cfg,items,bodies=>{
    // signals_log is append-only: an existing id is left as it is.
    const s=cloudRequest_(cfg,'post','signals_log?on_conflict=id',bodies.map(b=>b.signal),'resolution=ignore-duplicates,return=minimal');
    if(s.code<200||s.code>=300)return s;
    return cloudRequest_(cfg,'post','system_trades?on_conflict=trade_id',bodies.map(b=>b.trade),'resolution=merge-duplicates,return=minimal');
  },errors,deadline,'system_trades');
  markSynced_(sheet,first,J.synced,rows,done,now);
  return done.length;
}

function cloudSyncMine_(book,cfg,errors,deadline,now) {
  const sheet=book.getSheetByName(MY_TRADES_SHEET);
  if(!sheet||sheet.getRange(1,1).getValue()!==MY_TRADE_COLUMNS[0])return 0;
  myTradesSheet_(book);
  const count=Math.max(0,sheet.getLastRow()-1), col=MT['Synced At (IST)'];
  if(!count)return 0;
  const rows=sheet.getRange(2,1,count,MY_TRADE_COLUMNS.length).getValues();
  const items=rows.map((r,index)=>({r,index})).filter(({r})=>r[0]&&!r[col]).map(({r,index})=>({index,id:r[0],body:cloudMyRow_(r)}));
  const done=cloudPushBatches_(cfg,items,bodies=>cloudRequest_(cfg,'post','my_trades?on_conflict=trade_id',bodies,
    'resolution=merge-duplicates,return=minimal'),errors,deadline,'my_trades');
  markSynced_(sheet,2,col,rows,done,now);
  return done.length;
}

function cloudSyncAudit_(book,cfg,errors,deadline,now) {
  const sheet=book.getSheetByName(AUDIT_SHEET);
  if(!sheet||sheet.getRange(1,1).getValue()!==AUDIT_COLUMNS[0])return 0;
  auditSheet_(book);
  const count=Math.max(0,sheet.getLastRow()-1), col=AUDIT_COLUMNS.length-1;
  if(!count)return 0;
  const rows=sheet.getRange(2,1,count,AUDIT_COLUMNS.length).getValues();
  const items=rows.map((r,index)=>({r,index})).filter(({r})=>r[1]&&!r[col])
    .map(({r,index})=>({index,id:'row '+(index+2),body:cloudAuditRow_(r,index+2)}));
  const done=cloudPushBatches_(cfg,items,bodies=>cloudRequest_(cfg,'post','audit_log?on_conflict=id',bodies,
    'resolution=ignore-duplicates,return=minimal'),errors,deadline,'audit_log');
  markSynced_(sheet,2,col,rows,done,now);
  return done.length;
}

// Sync everything that is not in Supabase yet. Never throws. Returns a short summary.
function cloudSync_(book,budgetMs,parts) {
  const cfg=cloudConfig_();
  if(!cfg)return {configured:false};
  const props=PropertiesService.getScriptProperties();
  const deadline=Date.now()+budgetMs, now=new Date(), errors=[], sent={};
  const steps=parts||['system','mine','audit'];
  const run={system:cloudSyncSystem_,mine:cloudSyncMine_,audit:cloudSyncAudit_};
  steps.forEach(step=>{
    try { sent[step]=run[step](book,cfg,errors,deadline,now); }
    catch (error) { errors.push({table:step,rows:'',code:'',message:String(error.message).slice(0,400)}); }
  });
  try { cloudHeartbeat_(cfg,props,errors); } catch (error) {}
  logSyncErrors_(book,errors);
  if(errors.length)props.setProperty(CLOUD_LAST_ERROR,JSON.stringify({at:now.toISOString(),message:errors[0].table+': '+errors[0].message}));
  else props.setProperty(CLOUD_LAST_SYNC,now.toISOString());
  return {configured:true,sent,errors:errors.length};
}

// One heartbeat row per IST day (keeps the free project active and shows the sync is alive).
function cloudHeartbeat_(cfg,props,errors) {
  const day=Utilities.formatDate(new Date(),IST,'yyyy-MM-dd');
  if(props.getProperty(CLOUD_HEARTBEAT)===day)return;
  const res=cloudRequest_(cfg,'post','heartbeat',{source:'apps-script',note:'daily heartbeat '+day},'return=minimal');
  if(res.code>=200&&res.code<300)props.setProperty(CLOUD_HEARTBEAT,day);
  else errors.push({table:'heartbeat',rows:'1',code:res.code,message:cloudErrorText_(res)});
}

// ---- menu: connect, sync now, health, restore ----
function connectSupabase() {
  const ui=SpreadsheetApp.getUi();
  const a=ui.prompt('☁️ Connect Supabase (1/2)','Project URL, e.g. https://abcd1234.supabase.co (Supabase → Project Settings → Data API).',ui.ButtonSet.OK_CANCEL);
  if(a.getSelectedButton()!==ui.Button.OK)return;
  const url=a.getResponseText().trim().replace(/\/+$/,'');
  if(!/^https:\/\/[a-z0-9]{10,40}\.supabase\.co$/.test(url)){ui.alert('That is not a Supabase project URL. Nothing was saved.');return;}
  const b=ui.prompt('☁️ Connect Supabase (2/2)','Paste the SECRET key (service_role or sb_secret_…). Supabase → Project Settings → API Keys.\n'+
    'It is saved only inside this script (Script Properties), never in the Sheet. Never share it with anyone.',ui.ButtonSet.OK_CANCEL);
  if(b.getSelectedButton()!==ui.Button.OK)return;
  const key=b.getResponseText().trim();
  if(!/^(eyJ[\w-]+\.[\w-]+\.[\w-]+|sb_secret_[\w-]{10,})$/.test(key)){ui.alert('That does not look like a secret key. Nothing was saved.');return;}
  if(/^eyJ/.test(key)){
    try {
      const claims=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(key.split('.')[1].replace(/=+$/,'')+'==='.slice((key.split('.')[1].length+3)%4))).getDataAsString());
      if(claims.role!=='service_role'){ui.alert('This is the "'+claims.role+'" key. Use the service_role (secret) key. Nothing was saved.');return;}
    } catch (error) {}
  }
  const res=cloudRequest_({url,key},'get','system_trades?select=trade_id&limit=1');
  if(res.code!==200){ui.alert('Supabase did not accept it (HTTP '+res.code+'): '+cloudErrorText_(res)+'\nNothing was saved.');return;}
  PropertiesService.getScriptProperties().setProperties({[SUPA_URL_PROP]:url,[SUPA_KEY_PROP]:key});
  ui.alert('✅ Connected. Every scan now copies new and changed rows to Supabase.\nRun "☁️ Sync now" to send everything that is already in the Sheet.');
}

function syncNow() {
  const book=SpreadsheetApp.getActiveSpreadsheet();
  if(!cloudConfig_()){SpreadsheetApp.getUi().alert('Supabase is not connected yet. Use "☁️ Connect Supabase" first.');return;}
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(20000)){book.toast('A scan is running. Try again in a minute.','TradeRiDE Cloud');return;}
  try {
    // Fill missing record hashes first so old System Trades rows can be sent.
    const sheet=book.getSheetByName(JOURNAL_SHEET);
    if(sheet&&sheet.getRange(JOURNAL_HEADER_ROW,1).getValue()===JOURNAL_COLUMNS[0]){
      upgradeJournalHeaders_(sheet);
      const count=Math.max(0,sheet.getLastRow()-JOURNAL_HEADER_ROW);
      if(count)auditAppend_(book,backfillRecordHashes_(sheet,sheet.getRange(JOURNAL_HEADER_ROW+1,1,count,JOURNAL_COLUMNS.length).getValues(),JOURNAL_HEADER_ROW+1));
    }
    const r=cloudSync_(book,240000);
    book.toast('System '+(r.sent.system||0)+' · My Trades '+(r.sent.mine||0)+' · Audit '+(r.sent.audit||0)+
      (r.errors?' · ⚠ '+r.errors+' errors (see Sync Errors)':' · all synced'),'☁️ TradeRiDE Cloud',8);
  } finally { lock.releaseLock(); }
}

function cloudCount_(cfg,table,pk,filter) {
  const res=cloudRequest_(cfg,'get',table+'?select='+pk+'&limit=1'+(filter?'&'+filter:''),undefined,'count=exact');
  const range=String(res.headers['Content-Range']||res.headers['content-range']||'');
  const m=range.match(/\/(\d+)$/);
  return res.code>=200&&res.code<300&&m?Number(m[1]):null;
}

function checkDatabaseHealth() {
  const ui=SpreadsheetApp.getUi(), book=SpreadsheetApp.getActiveSpreadsheet();
  const cfg=cloudConfig_();
  if(!cfg){ui.alert('Supabase is not connected yet. Use "☁️ Connect Supabase" first.');return;}
  const props=PropertiesService.getScriptProperties();
  const sheetCount=(name,headerRow,col)=>{
    const s=book.getSheetByName(name);
    if(!s)return {rows:0,unsynced:0};
    const n=Math.max(0,s.getLastRow()-headerRow);
    if(!n)return {rows:0,unsynced:0};
    const width=Math.max(col+1,1);
    const vals=s.getRange(headerRow+1,1,n,width).getValues().filter(r=>r[0]!==''&&r[0]!==null);
    return {rows:vals.length,unsynced:vals.filter(r=>!r[col]).length};
  };
  const sys=sheetCount(JOURNAL_SHEET,JOURNAL_HEADER_ROW,J.synced), mine=sheetCount(MY_TRADES_SHEET,1,MT['Synced At (IST)']),
    audit=sheetCount(AUDIT_SHEET,1,AUDIT_COLUMNS.length-1);
  const db={signals:cloudCount_(cfg,'signals_log','id'),system:cloudCount_(cfg,'system_trades','trade_id'),
    mine:cloudCount_(cfg,'my_trades','trade_id'),audit:cloudCount_(cfg,'audit_log','id','id=lt.1000000000'),
    heartbeat:cloudCount_(cfg,'heartbeat','id')};
  const fmt=v=>v===null?'❌ no answer':String(v);
  const ok=(a,b)=>b!==null&&a===b?'✅':'⚠';
  const last=props.getProperty(CLOUD_LAST_SYNC), err=props.getProperty(CLOUD_LAST_ERROR);
  let lastErr='none';
  try { if(err){const e=JSON.parse(err);lastErr=Utilities.formatDate(new Date(e.at),IST,'yyyy-MM-dd HH:mm')+' · '+e.message;} } catch (e) {}
  ui.alert('🩺 TradeRiDE database health',
    [ok(sys.rows,db.system)+' System Trades: Sheet '+sys.rows+' · Supabase '+fmt(db.system)+' · unsynced '+sys.unsynced,
     '   signals_log in Supabase: '+fmt(db.signals),
     ok(mine.rows,db.mine)+' My Trades: Sheet '+mine.rows+' · Supabase '+fmt(db.mine)+' · unsynced '+mine.unsynced,
     ok(audit.rows,db.audit)+' Audit Log: Sheet '+audit.rows+' · Supabase '+fmt(db.audit)+' · unsynced '+audit.unsynced,
     '   heartbeat rows: '+fmt(db.heartbeat),'',
     'Last full sync: '+(last?Utilities.formatDate(new Date(last),IST,'yyyy-MM-dd HH:mm:ss')+' IST':'never'),
     'Last error: '+lastErr].join('\n'),ui.ButtonSet.OK);
}

function cloudFetchAll_(cfg,table,order,filter) {
  const out=[];
  for(let offset=0;;offset+=1000){
    const res=cloudRequest_(cfg,'get',table+'?select=*&order='+order+(filter?'&'+filter:'')+'&limit=1000&offset='+offset);
    if(res.code!==200)throw new Error(table+' download failed (HTTP '+res.code+'): '+cloudErrorText_(res));
    const rows=JSON.parse(res.text);
    out.push(...rows);
    if(rows.length<1000)return out;
  }
}

// Rebuilds System Trades rows, My Trades and Audit Log in THIS spreadsheet from Supabase.
// Asks first, and keeps a copy of each tab as it was ("… before restore …").
function restoreFromSupabase() {
  const ui=SpreadsheetApp.getUi(), book=SpreadsheetApp.getActiveSpreadsheet();
  const cfg=cloudConfig_();
  if(!cfg){ui.alert('Supabase is not connected in this spreadsheet. Use "☁️ Connect Supabase" first.');return;}
  const answer=ui.alert('♻️ Restore from Supabase',
    'This REPLACES the rows of System Trades, My Trades and Audit Log in "'+book.getName()+'" with the copy in Supabase.\n\n'+
    'Before that, each tab is copied as "<tab> before restore <date>", so nothing is lost.\n\nContinue?',ui.ButtonSet.YES_NO);
  if(answer!==ui.Button.YES)return;
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(30000)){ui.alert('A scan is running. Try again in a minute.');return;}
  try {
    const system=cloudFetchAll_(cfg,'system_trades','opened_at.asc,trade_id.asc');
    const mine=cloudFetchAll_(cfg,'my_trades','opened_at.asc,trade_id.asc');
    const audit=cloudFetchAll_(cfg,'audit_log','id.asc','id=lt.1000000000');
    const stamp=Utilities.formatDate(new Date(),IST,'yyyy-MM-dd HHmm'), now=new Date();
    const keep=sheet=>{ if(sheet&&sheet.getLastRow()>0)sheet.copyTo(book).setName((sheet.getName()+' before restore '+stamp).slice(0,99)); };
    // System Trades
    const sys=journalSheet_(book);
    keep(sys);
    upgradeJournalHeaders_(sys);
    const sysFirst=JOURNAL_HEADER_ROW+1;
    if(sys.getLastRow()>=sysFirst)sys.getRange(sysFirst,1,sys.getLastRow()-JOURNAL_HEADER_ROW,JOURNAL_COLUMNS.length).clearContent();
    const sysRows=system.map(t=>{
      const r=rowFromJson_(t.sheet_row).slice(0,J.synced);
      while(r.length<J.synced)r.push('');
      return r.concat([now]);
    });
    if(sysRows.length){
      if(sysFirst+sysRows.length-1>sys.getMaxRows())sys.insertRowsAfter(sys.getMaxRows(),sysFirst+sysRows.length-1-sys.getMaxRows());
      sys.getRange(sysFirst,1,sysRows.length,JOURNAL_COLUMNS.length).setValues(sysRows);
      [1,13,16,17,21].forEach(col=>sys.getRange(sysFirst,col,sysRows.length,1).setNumberFormat('yyyy-mm-dd hh:mm'));
      [5,6,7,8,22].forEach(col=>sys.getRange(sysFirst,col,sysRows.length,1).setNumberFormat('[>=1]0.0000;[>=0.0001]0.00000;0.00000000'));
      formatTradeColumns_(sys,sysFirst,sysRows.length);
      sys.getRange(sysFirst,J.synced+1,sysRows.length,1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
    writeJournalSummary_(sys,journalStats_(sysRows));
    // My Trades
    const my=myTradesSheet_(book);
    keep(my);
    if(my.getLastRow()>=2)my.getRange(2,1,my.getLastRow()-1,MY_TRADE_COLUMNS.length).clearContent();
    const myRows=mine.map(t=>{
      const r=rowFromJson_(t.sheet_row).slice(0,MT['Synced At (IST)']);
      while(r.length<MT['Synced At (IST)'])r.push('');
      return r.concat([now]);
    });
    if(myRows.length){
      my.getRange(2,1,myRows.length,MY_TRADE_COLUMNS.length).setValues(myRows);
      [MT['Open Time (IST)'],MT['Exit Time (IST)'],MT['Updated (IST)']].forEach(i=>my.getRange(2,i+1,myRows.length,1).setNumberFormat('yyyy-mm-dd hh:mm'));
      ['Entry','SL','TP1','TP2','Exit Price','Initial SL'].forEach(n=>my.getRange(2,MT[n]+1,myRows.length,1).setNumberFormat('[>=1]0.0000;[>=0.0001]0.00000;0.00000000'));
      ['Result R','P&L USDT','Fees USDT','Net P&L USDT','Duration (h)'].forEach(n=>my.getRange(2,MT[n]+1,myRows.length,1).setNumberFormat('0.00'));
    }
    // Audit Log (row number = id, so the order is the original one)
    const tests=new Set(mine.filter(t=>t.is_test).map(t=>t.trade_id));
    const au=auditSheet_(book);
    keep(au);
    if(au.getLastRow()>=2)au.getRange(2,1,au.getLastRow()-1,AUDIT_COLUMNS.length).clearContent();
    const auRows=audit.map(x=>[new Date(x.at),x.record_id,x.table_name==='system_trades'?BOOK_SYSTEM:(tests.has(x.record_id)?BOOK_MINE+' · TEST':BOOK_MINE),
      x.field,auditValue_(x.old_value===null?'':x.old_value),auditValue_(x.new_value===null?'':x.new_value),x.source||'',now]);
    if(auRows.length){
      au.getRange(2,1,auRows.length,AUDIT_COLUMNS.length).setValues(auRows);
      au.getRange(2,1,auRows.length,1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      au.getRange(2,AUDIT_COLUMNS.length,auRows.length,1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
    SpreadsheetApp.flush();
    ui.alert('✅ Restored from Supabase: System Trades '+sysRows.length+' · My Trades '+myRows.length+' · Audit Log '+auRows.length+
      '.\nThe old tabs were kept as "… before restore '+stamp+'".');
  } catch (error) {
    ui.alert('Restore stopped: '+String(error.message).slice(0,300)+'\nThe Sheet tabs were not all changed; check the "before restore" copies.');
  } finally { lock.releaseLock(); }
}

// ---------- Phase B step 3: extra backups ----------
// Nightly (02:30 IST) CSV copy of the four tables to Drive "TradeRiDE Backups/YYYY-MM-DD/". Source = Supabase;
// if Supabase cannot be read, the Sheet tabs are exported instead (marked in backup_info.txt).
// Owner decision 2026-12-09: keep every daily folder (BACKUP_KEEP_DAYS = 0 = never delete). Each file is a full copy.
const BACKUP_ROOT='TradeRiDE Backups', BACKUP_KEEP_DAYS=0;
const WEEKLY_EMAIL_PROP='WEEKLY_EMAIL_ON_V1';

function csvCell_(v) {
  if(v===null||v===undefined)return '';
  if(v instanceof Date)v=v.toISOString();
  else if(typeof v==='object')v=JSON.stringify(v);
  let s=String(v);
  if(/^[=+\-@\t\r]/.test(s)&&!/^-?\d/.test(s))s="'"+s; // keep spreadsheet apps from running it as a formula
  return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function toCsv_(rows,columns) {
  const cols=columns||[...new Set(rows.flatMap(r=>Object.keys(r)))];
  return '﻿'+[cols.map(csvCell_).join(',')].concat(rows.map(r=>cols.map(c=>csvCell_(r[c])).join(','))).join('\r\n')+'\r\n';
}
function sheetObjects_(book,name,headerRow,columns) {
  const sheet=book.getSheetByName(name);
  const count=sheet?Math.max(0,sheet.getLastRow()-headerRow):0;
  if(!count)return [];
  return sheet.getRange(headerRow+1,1,count,columns.length).getValues().filter(r=>r[0]!==''&&r[0]!==null)
    .map(r=>Object.fromEntries(columns.map((c,i)=>[c,r[i]])));
}

function backupFolder_(parent,name) {
  const it=parent.getFoldersByName(name);
  return it.hasNext()?it.next():parent.createFolder(name);
}

function nightlyBackup() {
  const props=PropertiesService.getScriptProperties();
  const book=book_(), day=Utilities.formatDate(new Date(),IST,'yyyy-MM-dd'), cfg=cloudConfig_();
  const tables=[['signals_log','id.asc'],['system_trades','opened_at.asc,trade_id.asc'],['my_trades','opened_at.asc,trade_id.asc'],['audit_log','id.asc'],['heartbeat','id.asc']];
  let source='Supabase', data={}, note='';
  try {
    if(!cfg)throw new Error('Supabase not connected');
    tables.forEach(([t,order])=>{data[t]=cloudFetchAll_(cfg,t,order);});
  } catch (error) {
    source='Sheet (Supabase unavailable: '+String(error.message).slice(0,160)+')';
    data={system_trades:sheetObjects_(book,JOURNAL_SHEET,JOURNAL_HEADER_ROW,JOURNAL_COLUMNS),
      my_trades:sheetObjects_(book,MY_TRADES_SHEET,1,MY_TRADE_COLUMNS),audit_log:sheetObjects_(book,AUDIT_SHEET,1,AUDIT_COLUMNS)};
  }
  const root=backupFolder_(DriveApp.getRootFolder(),BACKUP_ROOT);
  const folder=backupFolder_(root,day);
  // Re-running the same day replaces that day's files only.
  Object.keys(data).forEach(t=>{const old=folder.getFilesByName(t+'.csv');while(old.hasNext())old.next().setTrashed(true);});
  Object.entries(data).forEach(([t,rows])=>folder.createFile(t+'.csv',toCsv_(rows),MimeType.CSV));
  const info=['TradeRiDE backup '+day,'Made: '+Utilities.formatDate(new Date(),IST,'yyyy-MM-dd HH:mm:ss')+' IST','Source: '+source]
    .concat(Object.entries(data).map(([t,rows])=>t+': '+rows.length+' rows')).join('\r\n')+'\r\n';
  const oldInfo=folder.getFilesByName('backup_info.txt');while(oldInfo.hasNext())oldInfo.next().setTrashed(true);
  folder.createFile('backup_info.txt',info,MimeType.PLAIN_TEXT);
  // Retention: only dated folders inside "TradeRiDE Backups".
  let removed=0;
  const cutoff=BACKUP_KEEP_DAYS>0?Utilities.formatDate(new Date(Date.now()-BACKUP_KEEP_DAYS*86400000),IST,'yyyy-MM-dd'):'';
  const all=cutoff?root.getFolders():{hasNext:()=>false};
  while(all.hasNext()){
    const f=all.next(), name=f.getName();
    if(/^\d{4}-\d{2}-\d{2}$/.test(name)&&name<cutoff){f.setTrashed(true);removed++;}
  }
  props.setProperty('BACKUP_LAST_V1',JSON.stringify({at:new Date().toISOString(),day,source:source.slice(0,40),removed}));
  console.log('BACKUP '+day+' from '+source+'; '+Object.entries(data).map(([t,r])=>t+' '+r.length).join(', ')+'; old folders trashed '+removed);
  // Owner approved the weekly email on 2026-12-09: on unless turned off from the menu.
  if(props.getProperty(WEEKLY_EMAIL_PROP)!=='off'&&Utilities.formatDate(new Date(),IST,'u')==='1'){
    try { weeklySummaryEmail_(data,source); } catch (error) { console.error('Weekly email failed: '+error.message); }
  }
  return {day,source,counts:Object.fromEntries(Object.entries(data).map(([t,r])=>[t,r.length])),removed};
}

// Menu: create (or recreate) the 02:30 IST daily trigger and run one backup now (this also asks for Drive permission).
function turnOnNightlyBackup() {
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='nightlyBackup').forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('nightlyBackup').timeBased().everyDays(1).atHour(2).nearMinute(30).inTimezone(IST).create();
  const r=nightlyBackup();
  SpreadsheetApp.getUi().alert('🗄️ Nightly backup is on (every day around 02:30 IST).\n\nFirst backup made now in Drive › '+BACKUP_ROOT+' › '+r.day+
    '\nSource: '+r.source+'\n'+Object.entries(r.counts).map(([t,n])=>t+': '+n).join(' · '));
}

// ---- weekly email (only after the owner turns it on from the menu) ----
function weeklySummaryEmail_(data,source) {
  const weekAgo=Date.now()-7*86400000;
  const sys=(data.system_trades||[]).filter(t=>{
    const closed=t.closed_at||t['Exit Time (IST)']||t['Result Time (IST)'];
    const test=t.is_test===true;
    return !test&&closed&&new Date(closed).getTime()>=weekAgo&&Number.isFinite(Number(t.result_r??t['Result (R)']))&&(t.result_r??t['Result (R)'])!=='';
  });
  const num=(t,a,b)=>Number(t[a]??t[b])||0;
  const totalR=sys.reduce((s,t)=>s+num(t,'result_r','Result (R)'),0);
  const net=sys.reduce((s,t)=>s+num(t,'net_pnl_usdt','Net P&L USDT'),0);
  const wins=sys.filter(t=>num(t,'result_r','Result (R)')>REPORT_BE_R).length;
  const to=Session.getEffectiveUser().getEmail();
  if(!to)throw new Error('no owner email');
  const lines=['TradeRiDE weekly summary · '+Utilities.formatDate(new Date(),IST,'yyyy-MM-dd'),'',
    'System (paper), last 7 days: '+sys.length+' closed · '+wins+' wins · total '+totalR.toFixed(2)+'R · net '+net.toFixed(2)+' USDT','',
    'Rows in backup ('+source+'):'].concat(Object.entries(data).map(([t,r])=>'  '+t+': '+r.length),['',
    'Backups: Google Drive › '+BACKUP_ROOT+'. This email is sent on Mondays after the nightly backup. Turn it off from the 📈 EMA Scanner menu.']);
  MailApp.sendEmail(to,'TradeRiDE weekly summary',lines.join('\n'));
}
function turnOnWeeklyEmail() {
  PropertiesService.getScriptProperties().deleteProperty(WEEKLY_EMAIL_PROP);
  SpreadsheetApp.getUi().alert('📧 Weekly summary email is ON. It comes every Monday morning to '+Session.getEffectiveUser().getEmail()+'.');
}
function turnOffWeeklyEmail() {
  PropertiesService.getScriptProperties().setProperty(WEEKLY_EMAIL_PROP,'off');
  SpreadsheetApp.getUi().alert('📧 Weekly summary email is OFF.');
}
